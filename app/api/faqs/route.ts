import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { fail, readBody, route } from '@/lib/api';
import { publicFaq } from '@/lib/faq';
import { faqCreateSchema } from '@/lib/validation';

export const GET = route(async () => {
  const session = await getSession();
  const items = await db.faq.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(items.map((item) => publicFaq(item, session)));
});

export const POST = route(async (req: Request) => {
  const session = await getSession();
  if (!session) return fail('로그인이 필요합니다.', 401);
  const input = await readBody(req, faqCreateSchema);
  if ('error' in input) return fail(input.error, 400);

  const item = await db.faq.create({
    data: { ...input.data, content: '답변을 준비 중입니다.', userId: session.id },
  });
  return NextResponse.json(publicFaq(item, session), { status: 201 });
});
