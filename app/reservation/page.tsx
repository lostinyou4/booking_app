'use client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import CustomSelect from '@/components/CustomSelect';
import StayDatePicker from '@/components/StayDatePicker';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import type { DateRange } from 'react-day-picker';
const rooms = [
  { value: 'forest-suite', label: '포레스트 스위트 · 320,000원', price: 320000 },
  { value: 'pool-villa', label: '풀 빌라 · 480,000원', price: 480000 },
  { value: 'garden-house', label: '가든 하우스 · 390,000원', price: 390000 },
];
const guests = [2, 3, 4].map((x) => ({ value: String(x), label: `성인 ${x}명` }));
export default function Reservation() {
  const router = useRouter();
  const [done, setDone] = useState(false),
    [loading, setLoading] = useState(false),
    [room, setRoom] = useState(rooms[0].value),
    [guest, setGuest] = useState('2'),
    [dates, setDates] = useState<DateRange>();
  const price = rooms.find((x) => x.value === room)?.price ?? 320000;
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!dates?.from || !dates?.to) {
      alert('체크인과 체크아웃 날짜를 모두 선택해 주세요.');
      return;
    }
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(form)),
    });
    setLoading(false);
    if (res.ok) {
      setDone(true);
      return;
    }
    if (res.status === 401) {
      router.push('/login');
      return;
    }
    alert((await res.json()).error);
  }
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="RESERVATION"
          title="Plan your stay"
          copy="당신의 가장 고요한 하루를 선택해 주세요."
        />
        <section className="reserve-layout">
          {done ? (
            <div className="success">
              <span>✓</span>
              <h2>예약 신청이 완료되었습니다.</h2>
              <p>마이페이지에서 예약 상태를 확인하실 수 있습니다.</p>
            </div>
          ) : (
            <form className="reserve-form" onSubmit={submit}>
              <label>
                객실
                <CustomSelect name="roomId" label="객실" value={room} onChange={setRoom} options={rooms} />
              </label>
              <label>
                숙박 일정
                <StayDatePicker onChange={setDates} />
                <input
                  type="hidden"
                  name="checkIn"
                  value={dates?.from ? format(dates.from, 'yyyy-MM-dd') : ''}
                />
                <input
                  type="hidden"
                  name="checkOut"
                  value={dates?.to ? format(dates.to, 'yyyy-MM-dd') : ''}
                />
              </label>
              <label>
                인원
                <CustomSelect name="guests" label="인원" value={guest} onChange={setGuest} options={guests} />
              </label>
              <div className="price-line">
                <span>1박 기준 금액</span>
                <b>{price.toLocaleString()}원~</b>
              </div>
              <button disabled={loading}>{loading ? '확인 중...' : '예약 신청하기'}</button>
              <small>예약 신청 후 관리자의 확인을 거쳐 확정됩니다.</small>
            </form>
          )}
          <aside>
            <div className="aside-photo" />
            <h3>예약 안내</h3>
            <p>체크인 15:00 · 체크아웃 11:00</p>
            <p>기준 인원 초과 시 1인 30,000원이 추가됩니다.</p>
            <p>반려동물은 동반할 수 없습니다.</p>
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}
