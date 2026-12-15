import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { fail, readBody, route } from '@/lib/api';
import { bookingSchema } from '@/lib/validation';
import { nightsBetween, parseDay, quote, stayProblem, todayInKorea } from '@/lib/stay';

export const GET = route(async () => {
  const session = await getSession();
  if (!session) return fail('로그인이 필요합니다.', 401);
  const bookings = await db.booking.findMany({
    where: { userId: session.id },
    include: { room: { select: { slug: true, name: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(bookings);
});

export const POST = route(async (req: Request) => {
  const session = await getSession();
  if (!session) return fail('예약하려면 먼저 로그인해 주세요.', 401);
  const body = await readBody(req, bookingSchema);
  if ('error' in body) return fail(body.error, 400);
  const { room: slug, checkIn, checkOut, guests } = body.data;

  const problem = stayProblem(checkIn, checkOut, todayInKorea());
  if (problem) return fail(problem, 400);
  const room = await db.room.findUnique({ where: { slug } });
  if (!room) return fail('객실을 찾을 수 없습니다.', 404);
  if (guests > room.capacity) return fail(`이 객실은 최대 ${room.capacity}명까지 머물 수 있습니다.`, 400);

  const from = parseDay(checkIn)!;
  const to = parseDay(checkOut)!;
  const { total } = quote(room, guests, nightsBetween(checkIn, checkOut));

  // Two requests for the same nights could both pass the overlap check before either is saved. A lock per room,
  // held until the transaction ends, makes them take turns, so the second one sees the first.
  const booking = await db.$transaction(
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${room.id}))`;
      const taken = await tx.booking.findFirst({
        where: { roomId: room.id, status: { not: 'CANCELLED' }, checkIn: { lt: to }, checkOut: { gt: from } },
        select: { id: true },
      });
      if (taken) return null;
      return tx.booking.create({
        data: { userId: session.id, roomId: room.id, checkIn: from, checkOut: to, guests, amount: total },
        select: { id: true, amount: true, status: true },
      });
    },
    { timeout: 10_000 },
  );
  if (!booking) return fail('선택한 날짜는 이미 예약되어 있습니다.', 409);
  return NextResponse.json(booking, { status: 201 });
});
