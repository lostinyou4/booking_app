import Header from '@/components/Header';
import HomeHero from '@/components/HomeHero';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import RiseHeading from '@/components/RiseHeading';
import RoomPhoto from '@/components/RoomPhoto';
import RoomTile from '@/components/RoomTile';
import Link from 'next/link';
import { ArrowUpRight, Flame, MapPin, Moon, Phone, Trees, Waves } from 'lucide-react';
import { roomContent } from '@/lib/room-content';
import { listRooms } from '@/lib/rooms';
import { CHECK_IN, CHECK_OUT, CONTACT } from '@/lib/site';
import { EXTRA_GUEST_FEE, won } from '@/lib/stay';

// the room list and prices come from the database on every visit
export const dynamic = 'force-dynamic';

// a fine dark check over the moments photo; false takes it away
const MOMENTS_CHECK = true;

const MOMENTS = [
  {
    icon: Trees,
    title: '아침 숲길 산책',
    copy: '객실 앞에서 소나무 숲길이 시작됩니다. 안개가 걷히는 이른 아침에 천천히 걸어 보세요.',
  },
  {
    icon: Waves,
    title: '사계절 온수풀',
    copy: '풀 빌라의 온수풀은 겨울에도 따뜻하게 데워 둡니다. 김이 오르는 물에서 산을 바라보세요.',
  },
  {
    icon: Flame,
    title: '바비큐와 벽난로',
    copy: '그릴과 숯, 벽난로 장작을 미리 준비해 둡니다. 식재료만 챙겨 오시면 됩니다.',
  },
  {
    icon: Moon,
    title: '별이 보이는 밤',
    copy: '불빛이 적은 산자락이라, 맑은 밤에는 마당에서도 별이 가득 보입니다.',
  },
];

export default async function Home() {
  const rooms = await listRooms();
  const signature = rooms.find((r) => r.slug === 'forest-suite') ?? rooms[0];
  return (
    <>
      <Header light />
      <main>
        <HomeHero />
        <section className="intro">
          <Reveal>
            <span className="kicker">A QUIET ESCAPE</span>
          </Reveal>
          <RiseHeading lines={['머무는 것만으로', '온전히 채워지는 휴식']} />
          <Reveal>
            <p>
              바쁜 일상의 속도를 잠시 내려놓고, 숲의 온도와 빛의 결을 느껴보세요. SOOP은 오직 한 팀을 위한
              깊고 사적인 쉼을 준비합니다.
            </p>
          </Reveal>
        </section>

        {rooms.length > 0 && (
          <section className="home-rooms" aria-labelledby="home-rooms-title">
            <Reveal className="section-head">
              <div>
                <span className="kicker">ROOMS & SPACE</span>
                <h2 id="home-rooms-title">숲을 담는 서로 다른 방식</h2>
              </div>
              <Link href="/info">
                전체 객실 보기 <ArrowUpRight aria-hidden="true" />
              </Link>
            </Reveal>
            <div className="room-tiles">
              {rooms.map((room, i) => (
                <RoomTile key={room.slug} room={room} index={i} sizes="(max-width: 800px) 88vw, 30vw" />
              ))}
            </div>
          </section>
        )}

        {signature && (
          <section className="feature">
            <div className="photo-window">
              <RoomPhoto
                className="main-photo"
                photo={roomContent(signature).photos[1] ?? roomContent(signature).photos[0]}
                sizes="(max-width: 800px) 100vw, 58vw"
              />
            </div>
            <Reveal className="feature-copy">
              <span className="kicker">SIGNATURE · {signature.subtitle.toUpperCase()}</span>
              <h2>
                {signature.subtitle.split(' ')[0]}
                <br />
                <em>{signature.subtitle.split(' ').slice(1).join(' ')}</em>
              </h2>
              <p>
                통창 너머로 계절의 숲이 펼쳐지는 2인 스위트. 따뜻한 우드톤과 낮은 조도가 마음의 긴장을 천천히
                풀어줍니다.
              </p>
              <Link href={`/rooms/${signature.slug}`}>
                객실 자세히 보기 <ArrowUpRight aria-hidden="true" />
              </Link>
            </Reveal>
          </section>
        )}

        <section
          className={`home-moments ${MOMENTS_CHECK ? 'has-check' : ''}`}
          aria-labelledby="home-moments-title"
        >
          <Reveal className="section-head">
            <div>
              <span className="kicker">SLOW MOMENTS</span>
              <h2 id="home-moments-title">머무는 동안 누리는 것들</h2>
            </div>
          </Reveal>
          <ul>
            {MOMENTS.map(({ icon: Icon, title, copy }) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="home-guide" aria-labelledby="home-guide-title">
          <div>
            <span className="kicker">STAY GUIDE</span>
            <h2 id="home-guide-title">
              머무르기 전에
              <br />
              알아 두세요
            </h2>
            <dl>
              <div>
                <dt>체크인</dt>
                <dd>{CHECK_IN} 이후</dd>
              </div>
              <div>
                <dt>체크아웃</dt>
                <dd>{CHECK_OUT}까지</dd>
              </div>
              <div>
                <dt>추가 인원</dt>
                <dd>기준 인원을 넘으면 1인 1박 {won(EXTRA_GUEST_FEE)}</dd>
              </div>
              <div>
                <dt>취소</dt>
                <dd>체크인 전날까지 마이페이지에서 직접</dd>
              </div>
              <div>
                <dt>반려동물</dt>
                <dd>동반할 수 없습니다</dd>
              </div>
            </dl>
          </div>
          <div className="home-location">
            <span className="kicker">LOCATION</span>
            <p>
              <MapPin aria-hidden="true" />
              {CONTACT.address}
            </p>
            <p>
              <Phone aria-hidden="true" />
              <a href={CONTACT.tel}>{CONTACT.phone}</a>
            </p>
            <small>산자락 깊이 자리해 대중교통이 닿지 않습니다. 자가용으로 오시길 권해 드립니다.</small>
            <Link href="/faq">
              자주 묻는 질문 보기 <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="booking-band">
          <p>YOUR PRIVATE MOMENT</p>
          <RiseHeading lines={['가장 고요한 하루를', '미리 만나보세요.']} />
          <Link href="/reservation">
            예약 가능일 확인 <ArrowUpRight aria-hidden="true" />
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
