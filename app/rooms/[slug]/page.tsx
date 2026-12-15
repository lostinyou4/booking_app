import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BedDouble, CalendarX, Clock, Maximize2, Mountain, PawPrint, UserPlus, Users } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBookBar from '@/components/MobileBookBar';
import ReservationForm from '@/components/ReservationForm';
import RoomPhoto from '@/components/RoomPhoto';
import RoomTile from '@/components/RoomTile';
import { roomContent } from '@/lib/room-content';
import { listRooms, roomNumber } from '@/lib/rooms';
import { CHECK_IN, CHECK_OUT } from '@/lib/site';
import { EXTRA_GUEST_FEE, readChoice, todayInKorea, won } from '@/lib/stay';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function findRoom(slug: string) {
  const rooms = await listRooms();
  const index = rooms.findIndex((r) => r.slug === slug);
  return index < 0 ? null : { rooms, index, room: rooms[index] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findRoom((await params).slug);
  if (!found) return { title: '객실을 찾을 수 없습니다' };
  const { room } = found;
  const { photos, share } = roomContent(room);
  return {
    title: room.name,
    description: `${room.description}. 기준 ${room.baseGuests}인 · 최대 ${room.capacity}인, 1박 ${won(room.price)}부터.`,
    // without a JPG cover the site's own preview image is used
    ...(share && { openGraph: { images: [{ url: share, width: 1200, height: 800, alt: photos[0].alt }] } }),
  };
}

export default async function RoomPage({ params, searchParams }: Props) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const found = await findRoom(slug);
  if (!found) notFound();
  const { rooms, index, room } = found;
  const content = roomContent(room);
  const others = rooms.filter((r) => r.slug !== room.slug);
  const facts = [
    { icon: Users, label: `기준 ${room.baseGuests}인 · 최대 ${room.capacity}인` },
    content.size && { icon: Maximize2, label: content.size },
    content.beds && { icon: BedDouble, label: content.beds },
    content.view && { icon: Mountain, label: content.view },
  ].filter(Boolean) as { icon: typeof Users; label: string }[];

  return (
    <>
      <Header />
      <main className="room-detail">
        <nav className="crumbs" aria-label="현재 위치">
          <Link href="/info">객실 안내</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{room.name}</span>
        </nav>

        <section
          className={`room-gallery count-${Math.min(content.photos.length, 3)}`}
          aria-label="객실 사진"
        >
          {content.photos.slice(0, 3).map((photo, i) => (
            <RoomPhoto
              key={photo.src}
              photo={photo}
              priority={i === 0}
              sizes={i === 0 ? '(max-width: 800px) 88vw, 60vw' : '(max-width: 800px) 88vw, 30vw'}
            />
          ))}
        </section>

        <div className="room-body">
          <article>
            <header className="room-title">
              <span className="kicker">
                ROOM {roomNumber(index)} · {room.subtitle.toUpperCase()}
              </span>
              <h1>{room.name}</h1>
              <p>{room.description}</p>
              <ul className="room-facts">
                {facts.map(({ icon: Icon, label }) => (
                  <li key={label}>
                    <Icon aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            </header>

            <section className="room-section">
              <h2>공간 소개</h2>
              <div className="room-story">
                {content.story.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </section>

            {room.features.length > 0 && (
              <section className="room-section">
                <h2>이 객실만의 것</h2>
                <ul className="room-features">
                  {room.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </section>
            )}

            {content.amenities.length > 0 && (
              <section className="room-section">
                <h2>편의시설</h2>
                <ul className="room-amenities">
                  {content.amenities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            )}

            <section className="room-section">
              <h2>이용 안내</h2>
              <dl className="room-rules">
                <div>
                  <dt>
                    <Clock aria-hidden="true" /> 체크인 · 체크아웃
                  </dt>
                  <dd>
                    {CHECK_IN} 이후 · {CHECK_OUT}까지
                  </dd>
                </div>
                <div>
                  <dt>
                    <UserPlus aria-hidden="true" /> 추가 인원
                  </dt>
                  <dd>
                    기준 {room.baseGuests}인을 넘으면 1인 1박 {won(EXTRA_GUEST_FEE)} (최대 {room.capacity}인)
                  </dd>
                </div>
                <div>
                  <dt>
                    <CalendarX aria-hidden="true" /> 취소
                  </dt>
                  <dd>체크인 전날까지 마이페이지에서 직접 취소할 수 있습니다.</dd>
                </div>
                <div>
                  <dt>
                    <PawPrint aria-hidden="true" /> 반려동물
                  </dt>
                  <dd>동반할 수 없습니다.</dd>
                </div>
              </dl>
            </section>
          </article>

          <aside className="room-book" id="book" aria-label={`${room.name} 예약`}>
            <p className="room-book-price">
              <b>{won(room.price)}</b> / 1박
            </p>
            <ReservationForm
              rooms={[
                {
                  slug: room.slug,
                  name: room.name,
                  price: room.price,
                  capacity: room.capacity,
                  baseGuests: room.baseGuests,
                },
              ]}
              initialRoom={room.slug}
              initial={readChoice(query, room.capacity, todayInKorea())}
              path={`/rooms/${room.slug}`}
              pickRoom={false}
            />
          </aside>
        </div>

        {others.length > 0 && (
          <section className="other-rooms">
            <h2>
              <span className="kicker">OTHER ROOMS</span>
              다른 객실도 둘러보세요
            </h2>
            <div className="room-tiles">
              {others.map((other) => (
                <RoomTile
                  key={other.slug}
                  room={other}
                  index={rooms.indexOf(other)}
                  sizes="(max-width: 800px) 88vw, 30vw"
                />
              ))}
            </div>
          </section>
        )}
      </main>
      <MobileBookBar price={won(room.price)} target="book" />
      <Footer />
    </>
  );
}
