import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { fail, readBody, route } from '@/lib/api';
import { publicFaq } from '@/lib/faq';
import { faqUpdateSchema } from '@/lib/validation';

type Params = { params: Promise<{ id: string }> };

/** The FAQ if this user may change it: its author, or an admin. */
async function editable(id: string) {
  const session = await getSession();
  if (!session) return { ok: false as const, res: fail('로그인이 필요합니다.', 401) };
  const faq = await db.faq.findUnique({ where: { id } });
  if (!faq || (faq.userId !== session.id && session.role !== 'ADMIN')) {
    return { ok: false as const, res: fail('권한이 없습니다.', 403) };
  }
  return { ok: true as const, session, faq };
}

export const PATCH = route(async (req: Request, { params }: Params) => {
  const found = await editable((await params).id);
  if (!found.ok) return found.res;
  const input = await readBody(req, faqUpdateSchema);
  if ('error' in input) return fail(input.error, 400);

  // only an admin writes the answer; the author may reword the question
  const { title, content } = input.data;
  const data = found.session.role === 'ADMIN' && content !== undefined ? { title, content } : { title };
  const updated = await db.faq.update({ where: { id: found.faq.id }, data });
  return NextResponse.json(publicFaq(updated, found.session));
});

export const DELETE = route(async (_req: Request, { params }: Params) => {
  const found = await editable((await params).id);
  if (!found.ok) return found.res;
  await db.faq.delete({ where: { id: found.faq.id } });
  return NextResponse.json({ ok: true });
});
