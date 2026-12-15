import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import Link from 'next/link';
export default async function MyPage() {
  const s = await getSession();
  let bookings: any[] = [];
  if (s)
    bookings = await db.booking.findMany({
      where: { userId: s.id },
      include: { room: true },
      orderBy: { createdAt: 'desc' },
    });
  return (
    <>
      <Header />
      <main>
        <PageHero
          eyebrow="MY SOOP"
          title={s ? `${s.name}님의 머무름` : 'My stays'}
          copy="예약한 여행과 회원 정보를 한곳에서 확인하세요."
        />
        <section className="mypage">
          {!s ? (
            <div className="empty">
              <h2>로그인이 필요합니다.</h2>
              <p>로그인하고 예약 현황을 확인해 보세요.</p>
              <Link href="/login">로그인하기</Link>
            </div>
          ) : (
            <>
              <div className="profile">
                <span>{s.name.slice(0, 1)}</span>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.email}</p>
                </div>
              </div>
              <h2>
                예약 현황 <small>{bookings.length}</small>
              </h2>
              {bookings.length ? (
                bookings.map((b) => (
                  <article className="booking-card" key={b.id}>
                    <div className="booking-thumb" />
                    <div>
                      <span>{b.status === 'CONFIRMED' ? '예약 확정' : '확인 중'}</span>
                      <h3>{b.room.name}</h3>
                      <p>
                        {new Date(b.checkIn).toLocaleDateString('ko-KR')} —{' '}
                        {new Date(b.checkOut).toLocaleDateString('ko-KR')}
                      </p>
                      <b>{b.amount.toLocaleString()}원</b>
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty compact">
                  <p>아직 예약 내역이 없습니다.</p>
                  <Link href="/reservation">첫 머무름 예약하기</Link>
                </div>
              )}
            </>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
