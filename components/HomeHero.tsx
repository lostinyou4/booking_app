'use client';

import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Autoplay } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import './HomeHero.css';

// slides 2 and 3 are room photos cut to the hero photo's size (public/images/hero-2, hero-3)
const slides = [
  { image: '/images/hero.webp', position: 'center center', label: '숲이 머무는 전경' },
  { image: '/images/hero-2.webp', position: 'center center', label: '해 질 녘 산을 마주한 풀 빌라의 온수풀' },
  { image: '/images/hero-3.webp', position: 'center center', label: '꽃이 핀 정원 너머의 가든 하우스' },
];

export default function HomeHero() {
  const ref = useRef<HTMLElement>(null);
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    // people who ask their system for less motion get a still photo until they press play
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    swiperRef.current?.autoplay.stop();
    setPlaying(false);
  }, []);

  function togglePlay() {
    const autoplay = swiperRef.current?.autoplay;
    if (!autoplay) return;
    if (playing) autoplay.stop();
    else autoplay.start();
    setPlaying(!playing);
  }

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
          <SwiperSlide key={slide.image}>
            <div
              className="hero-bg"
              style={{ backgroundImage: `url(${slide.image})`, backgroundPosition: slide.position }}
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
          {/* restarts with the slide and with play, so the bar matches the autoplay timer */}
          <i key={`${activeSlide}-${playing}`} className={playing ? undefined : 'is-paused'} />
        </span>
        <small>{String(slides.length).padStart(2, '0')}</small>
      </button>
      <button
        type="button"
        className="hero-play"
        onClick={togglePlay}
        aria-label={playing ? '슬라이드 자동 넘김 멈추기' : '슬라이드 자동 넘김 다시 시작'}
      >
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>
      <div className="scroll">
        <ArrowDown /> SCROLL TO EXPLORE
      </div>
    </section>
  );
}
