import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { SESSION_COOKIE, sessionCookie, signSession } from '@/lib/auth';
import { fail, readBody, route } from '@/lib/api';
import { blockedFor, clearFailures, loginKeys, recordFailure } from '@/lib/rate-limit';
import { loginSchema } from '@/lib/validation';

// compared against when the email is unknown, so a wrong email takes as long as a wrong password
const decoy = bcrypt.hash('decoy-password-for-timing', 12);

export const POST = route(async (req: Request) => {
  const input = await readBody(req, loginSchema);
  if ('error' in input) return fail(input.error, 400);
  const { email, password } = input.data;

  const keys = loginKeys(req, email);
  const wait = blockedFor(keys);
  if (wait)
    return fail(`로그인 시도가 너무 많습니다. ${Math.ceil(wait / 60)}분 뒤에 다시 시도해 주세요.`, 429);

  const user = await db.user.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.password ?? (await decoy));
  if (!user || !ok) {
    recordFailure(keys);
    return fail('이메일 또는 비밀번호가 올바르지 않습니다.', 401);
  }
  clearFailures(keys);

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await signSession(user.id), sessionCookie);
  return res;
});
