import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = { title: '페이지를 찾을 수 없습니다' };

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="not-found">
        <span className="kicker">404 · NOT FOUND</span>
        <h1>찾으시는 페이지가 없습니다</h1>
        <p>주소가 바뀌었거나, 지금은 운영하지 않는 객실일 수 있습니다.</p>
        <div>
          <Link href="/info">객실 안내 보기</Link>
          <Link href="/">처음으로</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
