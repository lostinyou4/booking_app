import './globals.css';
import 'swiper/css';
import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'SOOP — Private Stay', description: '숲속 프라이빗 스테이, SOOP' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
