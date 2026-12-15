import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
export async function GET() {
  const s = await getSession();
  const items = await db.faq.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(
    items.map((item) => ({
      ...item,
      canEdit: !!s && (s.role === 'ADMIN' || item.userId === s.id),
      canAnswer: s?.role === 'ADMIN',
    })),
  );
}
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const { title, category } = await req.json();
  const item = await db.faq.create({
    data: { title, content: '답변을 준비 중입니다.', category, userId: s.id },
  });
  return NextResponse.json({ ...item, canEdit: true, canAnswer: s.role === 'ADMIN' }, { status: 201 });
}
