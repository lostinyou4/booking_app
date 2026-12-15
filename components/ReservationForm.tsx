'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import type { DateRange } from 'react-day-picker';
import CustomSelect from '@/components/CustomSelect';
import StayDatePicker from '@/components/StayDatePicker';
import type { RoomSummary } from '@/lib/rooms';
import { loginHref } from '@/lib/safe-next';
import {
  EXTRA_GUEST_FEE,
  nightsBetween,
  quote,
  stayProblem,
  todayInKorea,
  won,
  type StayChoice,
} from '@/lib/stay';

type Room = Pick<RoomSummary, 'slug' | 'name' | 'price' | 'capacity' | 'baseGuests'>;
type Booked = { room: string; checkIn: string; checkOut: string; guests: number; amount: number };
type Choice = { slug?: string; guests?: string; dates?: DateRange };

const day = (date?: Date) => (date ? format(date, 'yyyy-MM-dd') : '');
// a 'yyyy-MM-dd' day as local midnight, the way the calendar hands days out
const localDay = (value: string) => {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const shortDay = (date: Date) => format(date, 'M. d.(EEE)', { locale: ko });

export default function ReservationForm({
  rooms,
  initialRoom,
  initial = {},
  path = '/reservation',
  pickRoom = true,
}: {
  rooms: Room[];
  initialRoom: string;
  /** dates and guests read from the address */
  initial?: StayChoice;
  /** the page the form is on: the choice is kept in this address */
  path?: string;
  /** false on a room's own page, where the room is already chosen */
  pickRoom?: boolean;
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(initialRoom);
  const room = rooms.find((r) => r.slug === slug) ?? rooms[0];
  const [guests, setGuests] = useState(String(initial.guests ?? room.baseGuests));
  const [dates, setDates] = useState<DateRange | undefined>(
    initial.checkIn && initial.checkOut
      ? { from: localDay(initial.checkIn), to: localDay(initial.checkOut) }
      : undefined,
  );
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState<Booked>();

  const checkIn = day(dates?.from);
  const checkOut = day(dates?.to);
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const problem = checkIn && checkOut ? stayProblem(checkIn, checkOut, todayInKorea()) : null;
  const price = quote(room, Number(guests), Math.max(nights, 1));

  /** This page's address with the current choice, or with `next` changed in it. */
  function choiceHref(next: Choice = {}) {
    const range = 'dates' in next ? next.dates : dates;
    const query = new URLSearchParams();
    if (pickRoom) query.set('room', next.slug ?? slug);
    if (range?.from && range.to) {
      query.set('checkIn', day(range.from));
      query.set('checkOut', day(range.to));
    }
    query.set('guests', next.guests ?? guests);
    return `${path}?${query}`;
  }

  // keep the choice in the address, so a reload or the way back from login shows the same room, dates and guests
  const remember = (next: Choice) => window.history.replaceState(null, '', choiceHref(next));

  function chooseRoom(next: string) {
    const nextRoom = rooms.find((r) => r.slug === next) ?? rooms[0];
    const nextGuests = Number(guests) > nextRoom.capacity ? String(nextRoom.capacity) : guests;
    setSlug(nextRoom.slug);
    setGuests(nextGuests);
    remember({ slug: nextRoom.slug, guests: nextGuests });
    setError('');
  }

  function chooseGuests(next: string) {
    setGuests(next);
    remember({ guests: next });
  }

  function chooseDates(range: DateRange | undefined) {
    setDates(range);
    remember({ dates: range });
    setError('');
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!checkIn || !checkOut) return setError('체크인과 체크아웃 날짜를 모두 선택해 주세요.');
    if (problem) return setError(problem);
    setLoading(true);
    setError('');
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: room.slug, checkIn, checkOut, guests: Number(guests) }),
    }).catch(() => null);
    setLoading(false);
    if (res?.status === 401) return router.push(loginHref(choiceHref()));
    const data = await res?.json().catch(() => null);
    if (!res?.ok) return setError(data?.error ?? '예약을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    setBooked({ room: room.name, checkIn, checkOut, guests: Number(guests), amount: data.amount });
  }

  if (booked) {
    return (
      <div className="success" role="status">
        <span>✓</span>
        <h2>예약 신청이 완료되었습니다.</h2>
        <p>
          {booked.room} · {booked.checkIn} — {booked.checkOut} · {booked.guests}명 · {won(booked.amount)}
        </p>
        <p>관리자가 확인하면 예약이 확정됩니다.</p>
        <Link className="text-link" href="/mypage">
          마이페이지에서 확인하기
        </Link>
      </div>
    );
  }

  const roomOptions = rooms.map((r) => ({ value: r.slug, label: `${r.name} · ${won(r.price)}` }));
  const guestOptions = Array.from({ length: room.capacity }, (_, i) => i + 1).map((n) => ({
    value: String(n),
    label:
      n > room.baseGuests
        ? `성인 ${n}명 · 1박 +${won((n - room.baseGuests) * EXTRA_GUEST_FEE)}`
        : `성인 ${n}명`,
  }));
  const shownNights = Math.max(nights, 1);

  return (
    <form className="reserve-form" onSubmit={submit} noValidate>
      {pickRoom && (
        <label>
          객실
          <CustomSelect
            name="room"
            label="객실"
            value={room.slug}
            onChange={chooseRoom}
            options={roomOptions}
          />
        </label>
      )}
      <label>
        숙박 일정
        <StayDatePicker value={dates} onChange={chooseDates} />
      </label>
      <label>
        <span className="label-row">
          인원
          <small>
            기준 {room.baseGuests}명 · 최대 {room.capacity}명
          </small>
        </span>
        <CustomSelect
          name="guests"
          label="인원"
          value={guests}
          onChange={chooseGuests}
          options={guestOptions}
        />
      </label>

      <section className="price-summary" aria-label="예상 결제 금액">
        <header>
          <span>예상 결제 금액</span>
          <small>
            {nights > 0 && dates?.from && dates.to
              ? `${shortDay(dates.from)} — ${shortDay(dates.to)} · ${nights}박`
              : '날짜를 고르면 총 금액이 계산됩니다'}
          </small>
        </header>
        <dl>
          <div>
            <dt>객실 요금</dt>
            <dd>
              {won(room.price)} × {shownNights}박
            </dd>
            <dd>{won(price.roomTotal)}</dd>
          </div>
          {price.extraGuests > 0 && (
            <div>
              <dt>추가 인원 {price.extraGuests}명</dt>
              <dd>
                {won(EXTRA_GUEST_FEE)} × {price.extraGuests}명 × {shownNights}박
              </dd>
              <dd>{won(price.extraTotal)}</dd>
            </div>
          )}
        </dl>
        <p className="price-total" aria-live="polite">
          <span>{nights > 0 ? '총 금액' : '1박 기준'}</span>
          <b>
            {won(price.total)}
            {nights > 0 ? '' : '~'}
          </b>
        </p>
      </section>

      {(error || problem) && (
        <p className="error" role="alert">
          {error || problem}
        </p>
      )}
      <button disabled={loading}>
        {loading ? '확인 중...' : nights > 0 ? `${won(price.total)} 예약 신청하기` : '예약 신청하기'}
      </button>
      <small>예약 신청 후 관리자의 확인을 거쳐 확정됩니다.</small>
    </form>
  );
}
