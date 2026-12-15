import './globals.css';
import 'swiper/css';
import type { Metadata } from 'next';
import { DM_Sans, Noto_Sans_KR, Playfair_Display } from 'next/font/google';

// Served from this site at build time instead of a render-blocking @import of fonts.googleapis.com.
const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});
// Korean comes in many small unicode-range files; the browser fetches only the ones a page uses
const notoKr = Noto_Sans_KR({
  weight: ['300', '400', '500', '600'],
  variable: '--font-noto-kr',
  display: 'swap',
  preload: false,
});
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: '500',
  style: 'italic',
  variable: '--font-playfair',
  display: 'swap',
});

const description = '숲의 고요함 속에서 온전히 쉬어가는 프라이빗 스테이, SOOP. 객실 안내와 온라인 예약.';

// Absolute links in the link preview need the public address: SITE_URL when set, else the production domain
// Vercel provides to every deployment, else this computer.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = process.env.SITE_URL || (vercelDomain ? `https://${vercelDomain}` : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'SOOP — Private Stay', template: '%s | SOOP Private Stay' },
  description,
  openGraph: { type: 'website', siteName: 'SOOP Private Stay', locale: 'ko_KR', description },
  twitter: { card: 'summary_large_image' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${dmSans.variable} ${notoKr.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
