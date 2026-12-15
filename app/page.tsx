import Header from '@/components/Header';
import HomeHero from '@/components/HomeHero';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
export default function Home() {
  return (
    <>
      <Header light />
      <main>
        <HomeHero />
        <section className="intro">
          <Reveal>
            <span className="kicker">A QUIET ESCAPE</span>
            <h2>
              머무는 것만으로
              <br />
              온전히 채워지는 휴식
            </h2>
            <p>
              바쁜 일상의 속도를 잠시 내려놓고, 숲의 온도와 빛의 결을 느껴보세요. SOOP은 오직 한 팀을 위한
              깊고 사적인 쉼을 준비합니다.
            </p>
          </Reveal>
        </section>
        <section className="feature">
          <div className="photo-window">
            <div className="photo main-photo" />
          </div>
          <Reveal className="feature-copy">
            <span className="kicker">ROOM 01 · FOREST SUITE</span>
            <h2>
              Forest
              <br />
              <em>Suite</em>
            </h2>
            <p>
              통창 너머로 계절의 숲이 펼쳐지는 2인 스위트. 따뜻한 우드톤과 낮은 조도가 마음의 긴장을 천천히
              풀어줍니다.
            </p>
            <Link href="/info">
              객실 자세히 보기 <ArrowUpRight />
            </Link>
          </Reveal>
        </section>
        <section className="booking-band">
          <p>YOUR PRIVATE MOMENT</p>
          <h2>
            가장 고요한 하루를
            <br />
            미리 만나보세요.
          </h2>
          <Link href="/reservation">
            예약 가능일 확인 <ArrowUpRight />
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
