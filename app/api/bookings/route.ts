import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
const prices: Record<string, number> = {
  'forest-suite': 320000,
  'pool-villa': 480000,
  'garden-house': 390000,
};
export async function GET() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  return NextResponse.json(await db.booking.findMany({ where: { userId: s.id }, include: { room: true } }));
}
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: '예약하려면 먼저 로그인해 주세요.' }, { status: 401 });
  const { roomId, checkIn, checkOut, guests } = await req.json();
  if (new Date(checkOut) <= new Date(checkIn))
    return NextResponse.json({ error: '체크아웃 날짜를 확인해 주세요.' }, { status: 400 });
  const room = await db.room.findUnique({ where: { slug: roomId } });
  if (!room) return NextResponse.json({ error: '객실을 찾을 수 없습니다.' }, { status: 404 });
  const overlap = await db.booking.findFirst({
    where: {
      roomId: room.id,
      status: { not: 'CANCELLED' },
      checkIn: { lt: new Date(checkOut) },
      checkOut: { gt: new Date(checkIn) },
    },
  });
  if (overlap) return NextResponse.json({ error: '선택한 날짜는 이미 예약되어 있습니다.' }, { status: 409 });
  const nights = Math.ceil((+new Date(checkOut) - +new Date(checkIn)) / 86400000);
  return NextResponse.json(
    await db.booking.create({
      data: {
        userId: s.id,
        roomId: room.id,
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
        guests: +guests,
        amount: (prices[room.slug] || room.price) * nights,
      },
    }),
    { status: 201 },
  );
}
