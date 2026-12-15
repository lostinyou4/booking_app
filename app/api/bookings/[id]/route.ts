import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { fail, readBody, route } from '@/lib/api';
import { bookingUpdateSchema } from '@/lib/validation';
import { guestCanCancel, todayInKorea } from '@/lib/stay';

type Params = { params: Promise<{ id: string }> };

/** The admin confirms or cancels any booking; a guest cancels their own until the day before check-in. */
export const PATCH = route(async (req: Request, { params }: Params) => {
  const session = await getSession();
  if (!session) return fail('로그인이 필요합니다.', 401);
  const body = await readBody(req, bookingUpdateSchema);
  if ('error' in body) return fail(body.error, 400);
  const { status } = body.data;
  const { id } = await params;

  const admin = session.role === 'ADMIN';
  const booking = await db.booking.findUnique({
    where: { id },
    select: { userId: true, status: true, checkIn: true },
  });
  if (!booking || (!admin && booking.userId !== session.id)) return fail('예약을 찾을 수 없습니다.', 404);
  if (booking.status === 'CANCELLED') return fail('이미 취소된 예약입니다.', 409);
  if (status === 'CONFIRMED') {
    if (!admin) return fail('예약 확정은 관리자만 할 수 있습니다.', 403);
    if (booking.status === 'CONFIRMED') return fail('이미 확정된 예약입니다.', 409);
  }
  if (status === 'CANCELLED' && !admin && !guestCanCancel(booking.checkIn, todayInKorea())) {
    return fail('체크인 당일과 지난 예약은 온라인으로 취소할 수 없습니다. 고객센터로 연락해 주세요.', 409);
  }

  // only if nobody changed it since it was read: a confirm and a cancel at the same moment cannot both win
  const { count } = await db.booking.updateMany({ where: { id, status: booking.status }, data: { status } });
  if (!count) return fail('예약 상태가 방금 바뀌었습니다. 새로고침 후 다시 확인해 주세요.', 409);
  return NextResponse.json({ id, status });
});
