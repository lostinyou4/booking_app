import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
export async function POST(req: Request) {
  try {
    const { email, name, password, phone } = await req.json();
    if (!email || !name || !password || password.length < 8)
      return NextResponse.json({ error: '입력 정보를 확인해 주세요.' }, { status: 400 });
    if (await db.user.findUnique({ where: { email } }))
      return NextResponse.json({ error: '이미 가입된 이메일입니다.' }, { status: 409 });
    await db.user.create({ data: { email, name, phone, password: await bcrypt.hash(password, 12) } });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: '회원가입을 완료하지 못했습니다.' }, { status: 500 });
  }
}
