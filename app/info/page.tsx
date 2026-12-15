import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import Link from 'next/link';
const rooms = [
  {
    name: 'FOREST SUITE',
    ko: '포레스트 스위트',
    cap: '기준 2인 · 최대 3인',
    price: '320,000원~',
    pos: '42%',
  },
  { name: 'POOL VILLA', ko: '풀 빌라', cap: '기준 4인 · 최대 6인', price: '480,000원~', pos: '70%' },
  { name: 'GARDEN HOUSE', ko: '가든 하우스', cap: '기준 2인 · 최대 4인', price: '390,000원~', pos: '88%' },
];
export default function Info() {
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
            <article className="room-card" key={r.name}>
              <div className="room-img" style={{ backgroundPosition: `center ${r.pos}` }}>
                <span>0{i + 1}</span>
              </div>
              <div>
                <p>{r.name}</p>
                <h2>{r.ko}</h2>
                <small>{r.cap}</small>
                <b>
                  {r.price} <i>/ 1박</i>
                </b>
                <Link href={`/reservation?room=${i + 1}`}>이 객실 예약하기 →</Link>
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
