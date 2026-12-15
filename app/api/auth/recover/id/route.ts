import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { maskEmail, samePerson } from '@/lib/account';
import { fail, readBody, route } from '@/lib/api';
import { blockedFor, recordFailure, recoverKeys } from '@/lib/rate-limit';
import { findIdSchema } from '@/lib/validation';

/** Find my ID: the IDs (emails) signed up with this name and phone, partly hidden. */
export const POST = route(async (req: Request) => {
  const input = await readBody(req, findIdSchema);
  if ('error' in input) return fail(input.error, 400);
  const { name, phone } = input.data;

  const keys = recoverKeys(req);
  const wait = blockedFor(keys);
  if (wait) return fail(`시도가 너무 많습니다. ${Math.ceil(wait / 60)}분 뒤에 다시 시도해 주세요.`, 429);

  const users = await db.user.findMany({
    where: { name, phone: { not: null } },
    select: { email: true, name: true, phone: true },
    orderBy: { createdAt: 'asc' },
    take: 50,
  });
  const emails = users.filter((user) => samePerson(user, name, phone)).map((user) => maskEmail(user.email));
  if (!emails.length) {
    recordFailure(keys);
    return fail('입력하신 이름과 연락처로 가입된 아이디가 없습니다.', 404);
  }
  return NextResponse.json({ emails });
});
