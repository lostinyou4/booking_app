import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import ReservationForm from '@/components/ReservationForm';
import { listRooms } from '@/lib/rooms';
import { CHECK_IN, CHECK_OUT } from '@/lib/site';
import { EXTRA_GUEST_FEE, MAX_NIGHTS, readChoice, todayInKorea, won } from '@/lib/stay';

export const metadata: Metadata = { title: '예약하기' };

export const dynamic = 'force-dynamic';

type Search = Record<string, string | string[] | undefined>;

export default async function Reservation({ searchParams }: { searchParams: Promise<Search> }) {
  const [params, rooms] = await Promise.all([searchParams, listRooms()]);
  const room = rooms.find((r) => r.slug === params.room) ?? rooms[0];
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
          {room ? (
            <ReservationForm
              rooms={rooms.map(({ slug, name, price, capacity, baseGuests }) => ({
                slug,
                name,
                price,
                capacity,
                baseGuests,
              }))}
              initialRoom={room.slug}
              initial={readChoice(params, room.capacity, todayInKorea())}
            />
          ) : (
            <div className="empty compact">
              <p>지금은 예약할 수 있는 객실이 없습니다.</p>
            </div>
          )}
          <aside>
            <div className="aside-photo" />
            <h3>예약 안내</h3>
            <p>
              체크인 {CHECK_IN} · 체크아웃 {CHECK_OUT}
            </p>
            <p>기준 인원을 넘으면 1인 1박 {won(EXTRA_GUEST_FEE)}이 추가됩니다.</p>
            <p>한 번에 최대 {MAX_NIGHTS}박까지 예약할 수 있습니다.</p>
            <p>체크인 전날까지 마이페이지에서 직접 취소할 수 있습니다.</p>
            <p>반려동물은 동반할 수 없습니다.</p>
          </aside>
        </section>
      </main>
      <Footer />
    </>
  );
}
