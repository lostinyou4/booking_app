import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PageHero from '@/components/PageHero';
import BookingActions from '@/components/BookingActions';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { loginHref } from '@/lib/safe-next';
import { formatDay, guestCanCancel, nightsBetween, parseDay, toDay, todayInKorea, won } from '@/lib/stay';
import Link from 'next/link';

export const metadata: Metadata = { title: '마이페이지', robots: { index: false } };

const STATUS = { PENDING: '확인 중', CONFIRMED: '예약 확정', CANCELLED: '취소됨' } as const;

const stay = (b: { checkIn: Date; checkOut: Date; guests: number }) =>
  `${formatDay(b.checkIn)} — ${formatDay(b.checkOut)} · ${nightsBetween(toDay(b.checkIn), toDay(b.checkOut))}박 · ${b.guests}명`;

export default async function MyPage() {
  const s = await getSession();
  const today = todayInKorea();
  const [bookings, queue] = await Promise.all([
    s
      ? db.booking.findMany({
          where: { userId: s.id },
          include: { room: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
        })
      : [],
    // the admin's list: every booking that is not cancelled and not over yet, soonest first
    s?.role === 'ADMIN'
      ? db.booking.findMany({
          where: { status: { not: 'CANCELLED' }, checkOut: { gte: parseDay(today)! } },
          include: {
            room: { select: { name: true } },
            user: { select: { name: true, email: true, phone: true } },
          },
          orderBy: { checkIn: 'asc' },
          take: 100,
        })
      : [],
  ]);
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
              <Link href={loginHref('/mypage')}>로그인하기</Link>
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
              {s.role === 'ADMIN' && (
                <section className="admin-bookings" aria-labelledby="admin-bookings">
                  <h2 id="admin-bookings">
                    예약 관리 <small>{queue.length}</small>
                  </h2>
                  {queue.length ? (
                    queue.map((b) => (
                      <article key={b.id}>
                        <span className={`status status-${b.status.toLowerCase()}`}>{STATUS[b.status]}</span>
                        <div>
                          <h3>
                            {b.room.name} <small>{won(b.amount)}</small>
                          </h3>
                          <p>{stay(b)}</p>
                          <p>
                            {b.user.name} · {b.user.email}
                            {b.user.phone && ` · ${b.user.phone}`}
                          </p>
                        </div>
                        <BookingActions id={b.id} confirm={b.status === 'PENDING'} cancel />
                      </article>
                    ))
                  ) : (
                    <div className="empty compact">
                      <p>처리할 예약이 없습니다.</p>
                    </div>
                  )}
                </section>
              )}
              <h2>
                예약 현황 <small>{bookings.length}</small>
              </h2>
              {bookings.length ? (
                bookings.map((b) => (
                  <article
                    className={`booking-card${b.status === 'CANCELLED' ? ' is-cancelled' : ''}`}
                    key={b.id}
                  >
                    <div className="booking-thumb" />
                    <div>
                      <span className={`status status-${b.status.toLowerCase()}`}>{STATUS[b.status]}</span>
                      <h3>{b.room.name}</h3>
                      <p>{stay(b)}</p>
                      <b>{won(b.amount)}</b>
                      {b.status !== 'CANCELLED' && guestCanCancel(b.checkIn, today) && (
                        <BookingActions id={b.id} cancel />
                      )}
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
