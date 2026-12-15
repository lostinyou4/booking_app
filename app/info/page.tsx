import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import Link from 'next/link';
import { listRooms } from '@/lib/rooms';
import { won } from '@/lib/stay';

export const metadata: Metadata = { title: '객실 안내' };

export const dynamic = 'force-dynamic';

// which part of the photo each room's card shows
const PHOTO_Y: Record<string, string> = { 'forest-suite': '42%', 'pool-villa': '70%', 'garden-house': '88%' };

export default async function Info() {
  const rooms = await listRooms();
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="ROOMS & SPACE"
          title="Stay in nature"
          copy="서로 다른 풍경과 시간을 품은 세 가지 공간을 소개합니다."
        />
        <section className="rooms">
          {rooms.map((r, i) => (
            <article className="room-card" key={r.slug}>
              <div className="room-img" style={{ backgroundPosition: `center ${PHOTO_Y[r.slug] ?? '50%'}` }}>
                <span>{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div>
                <p>{r.subtitle.toUpperCase()}</p>
                <h2>{r.name}</h2>
                <small>
                  기준 {r.baseGuests}인 · 최대 {r.capacity}인
                </small>
                <b>
                  {won(r.price)}~ <i>/ 1박</i>
                </b>
                <Link href={`/reservation?room=${r.slug}`}>이 객실 예약하기 →</Link>
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
