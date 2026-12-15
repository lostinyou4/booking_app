import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { fail, readBody, route } from '@/lib/api';
import { signupSchema } from '@/lib/validation';

export const POST = route(async (req: Request) => {
  const input = await readBody(req, signupSchema);
  if ('error' in input) return fail(input.error, 400);
  const { email, name, phone, password } = input.data;

  if (await db.user.findUnique({ where: { email } })) return fail('이미 가입된 이메일입니다.', 409);
  await db.user.create({ data: { email, name, phone, password: await bcrypt.hash(password, 12) } });
  return NextResponse.json({ ok: true }, { status: 201 });
});
