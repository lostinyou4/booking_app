import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { samePerson } from '@/lib/account';
import { fail, readBody, route } from '@/lib/api';
import { blockedFor, clearFailures, recordFailure, recoverKeys } from '@/lib/rate-limit';
import { resetPasswordSchema } from '@/lib/validation';

/** Set a new password after the ID, name and phone are matched. Sent first without a password to check the three
 *  (the form then asks for the new password), and again with it. The admin account is not reset here: its
 *  password comes from ADMIN_PASSWORD and the seed. */
export const POST = route(async (req: Request) => {
  const input = await readBody(req, resetPasswordSchema);
  if ('error' in input) return fail(input.error, 400);
  const { email, name, phone, password } = input.data;

  const keys = recoverKeys(req, email);
  const wait = blockedFor(keys);
  if (wait) return fail(`시도가 너무 많습니다. ${Math.ceil(wait / 60)}분 뒤에 다시 시도해 주세요.`, 429);

  const user = await db.user.findUnique({
    where: { email },
    select: { id: true, name: true, phone: true, role: true },
  });
  if (!user || !samePerson(user, name, phone)) {
    recordFailure(keys);
    return fail('입력하신 아이디, 이름, 연락처가 일치하는 계정이 없습니다.', 404);
  }
  if (user.role === 'ADMIN') return fail('관리자 계정은 여기서 비밀번호를 바꿀 수 없습니다.', 403);
  if (!password) return NextResponse.json({ ok: true });

  await db.user.update({ where: { id: user.id }, data: { password: await bcrypt.hash(password, 12) } });
  clearFailures(keys);
  return NextResponse.json({ ok: true, changed: true });
});
