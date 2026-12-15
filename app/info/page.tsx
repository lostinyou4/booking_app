import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import InView from '@/components/InView';
import RoomPhoto from '@/components/RoomPhoto';
import Link from 'next/link';
import { roomContent } from '@/lib/room-content';
import { listRooms, roomNumber } from '@/lib/rooms';
import { won } from '@/lib/stay';

export const metadata: Metadata = { title: '객실 안내' };

export const dynamic = 'force-dynamic';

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
              {/* the photo comes down into place when the card scrolls into view */}
              <InView className="room-img">
                <RoomPhoto photo={roomContent(r).photos[0]} sizes="(max-width: 800px) 100vw, 50vw" />
                <span>{roomNumber(i)}</span>
              </InView>
              <div>
                <p>{r.subtitle.toUpperCase()}</p>
                <h2>{r.name}</h2>
                <small>
                  기준 {r.baseGuests}인 · 최대 {r.capacity}인
                </small>
                <b>
                  {won(r.price)}~ <i>/ 1박</i>
                </b>
                <div className="room-card-links">
                  <Link href={`/rooms/${r.slug}`}>객실 자세히 보기 →</Link>
                  <Link href={`/reservation?room=${r.slug}`}>바로 예약하기 →</Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
