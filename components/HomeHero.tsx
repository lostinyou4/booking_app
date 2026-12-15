'use client';

import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import './HomeHero.css';

const slides = [
  { position: 'center center', label: '숲이 머무는 전경' },
  { position: '72% center', label: '숲속 스테이의 휴식 공간' },
  { position: '28% center', label: '고요한 숲의 풍경' },
];

export default function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);

  function move(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const bounds = el.getBoundingClientRect();
    el.style.setProperty('--x', `${((e.clientX - bounds.left) / bounds.width) * 100}%`);
    el.style.setProperty('--y', `${((e.clientY - bounds.top) / bounds.height) * 100}%`);
  }

  return (
    <section ref={ref} onMouseMove={move} className="home-hero">
      <Swiper
        className="hero-swiper"
        modules={[Autoplay]}
        loop
        speed={1000}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        onSlideChange={(swiper) => setActiveSlide(swiper.realIndex)}
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.position}>
            <div
              className="hero-bg"
              style={{ backgroundPosition: slide.position }}
              role="img"
              aria-label={slide.label}
            />
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="hero-grain" />
      <div className="hero-copy">
        <p>REST DEEPLY, LIVE SLOWLY</p>
        <h1>
          숲이 머무는 곳,
          <br />
          <em>당신의 시간도</em>
          <br />
          잠시 쉬어갑니다.
        </h1>
        <Link href="/reservation">
          예약하기 <ArrowUpRight />
        </Link>
      </div>
      <button
        type="button"
        className="hero-index"
        onClick={() => swiperRef.current?.slideNext()}
        aria-label={`현재 ${activeSlide + 1}번 슬라이드. 다음 슬라이드 보기`}
      >
        <b>{String(activeSlide + 1).padStart(2, '0')}</b>
        <span aria-hidden="true">
          <i key={activeSlide} />
        </span>
        <small>{String(slides.length).padStart(2, '0')}</small>
      </button>
      <div className="scroll">
        <ArrowDown /> SCROLL TO EXPLORE
      </div>
    </section>
  );
}
