'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { format } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import CustomSelect from '@/components/CustomSelect';
import StayDatePicker from '@/components/StayDatePicker';
import type { RoomSummary } from '@/lib/rooms';
import { loginHref } from '@/lib/safe-next';
import { EXTRA_GUEST_FEE, nightsBetween, quote, stayProblem, todayInKorea, won } from '@/lib/stay';

type Room = Pick<RoomSummary, 'slug' | 'name' | 'price' | 'capacity' | 'baseGuests'>;
type Booked = { room: string; checkIn: string; checkOut: string; guests: number; amount: number };

const day = (date?: Date) => (date ? format(date, 'yyyy-MM-dd') : '');

export default function ReservationForm({ rooms, initialRoom }: { rooms: Room[]; initialRoom: string }) {
  const router = useRouter();
  const [slug, setSlug] = useState(initialRoom);
  const room = rooms.find((r) => r.slug === slug) ?? rooms[0];
  const [guests, setGuests] = useState(String(room.baseGuests));
  const [dates, setDates] = useState<DateRange>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState<Booked>();

  const checkIn = day(dates?.from);
  const checkOut = day(dates?.to);
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const problem = checkIn && checkOut ? stayProblem(checkIn, checkOut, todayInKorea()) : null;
  const price = quote(room, Number(guests), Math.max(nights, 1));

  function pickRoom(next: string) {
    const nextRoom = rooms.find((r) => r.slug === next) ?? rooms[0];
    setSlug(nextRoom.slug);
    if (Number(guests) > nextRoom.capacity) setGuests(String(nextRoom.capacity));
    // keep the choice in the address, so a reload or the way back from login lands on the same room
    window.history.replaceState(null, '', `?room=${nextRoom.slug}`);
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
    if (res?.status === 401) return router.push(loginHref(`/reservation?room=${room.slug}`));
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

  return (
    <form className="reserve-form" onSubmit={submit} noValidate>
      <label>
        객실
        <CustomSelect name="room" label="객실" value={room.slug} onChange={pickRoom} options={roomOptions} />
      </label>
      <label>
        숙박 일정
        <StayDatePicker
          onChange={(range) => {
            setDates(range);
            setError('');
          }}
        />
      </label>
      <label>
        <span className="label-row">
          인원
          <small>
            기준 {room.baseGuests}명 · 최대 {room.capacity}명
          </small>
        </span>
        <CustomSelect name="guests" label="인원" value={guests} onChange={setGuests} options={guestOptions} />
      </label>
      <div className="price-line">
        <span>{nights > 0 ? `${nights}박 합계` : '1박 기준 금액'}</span>
        <b>
          {won(price.total)}
          {nights > 0 ? '' : '~'}
        </b>
      </div>
      {nights > 0 ? (
        <p className="price-note">
          객실 {won(room.price)} × {nights}박
          {price.extraGuests > 0 && ` + 추가 인원 ${price.extraGuests}명 ${won(price.extraTotal)}`}
        </p>
      ) : (
        price.extraGuests > 0 && (
          <p className="price-note">
            추가 인원 {price.extraGuests}명 1박 {won(price.extraTotal)} 포함
          </p>
        )
      )}
      {(error || problem) && (
        <p className="error" role="alert">
          {error || problem}
        </p>
      )}
      <button disabled={loading}>{loading ? '확인 중...' : '예약 신청하기'}</button>
      <small>예약 신청 후 관리자의 확인을 거쳐 확정됩니다.</small>
    </form>
  );
}
