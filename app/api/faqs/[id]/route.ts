import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession(),
    { id } = await params;
  if (!s) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const faq = await db.faq.findUnique({ where: { id } });
  if (!faq || (faq.userId !== s.id && s.role !== 'ADMIN'))
    return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 });
  const { title, content } = await req.json();
  const data = s.role === 'ADMIN' ? { title, content } : { title };
  return NextResponse.json(await db.faq.update({ where: { id }, data }));
}
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession(),
    { id } = await params;
  if (!s) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
  const faq = await db.faq.findUnique({ where: { id } });
  if (!faq || (faq.userId !== s.id && s.role !== 'ADMIN'))
    return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 });
  await db.faq.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
