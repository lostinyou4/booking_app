'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
export default function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter(),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch(`/api/auth/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setLoading(false);
    if (r.ok) router.push(mode === 'login' ? '/mypage' : '/login');
    else setError((await r.json()).error);
  }
  return (
    <form className="auth-form" onSubmit={submit}>
      {mode === 'signup' && (
        <label>
          이름
          <input name="name" placeholder="이름" required />
        </label>
      )}
      <label>
        이메일
        <input type="email" name="email" placeholder="name@example.com" required />
      </label>
      {mode === 'signup' && (
        <label>
          연락처
          <input name="phone" placeholder="010-0000-0000" />
        </label>
      )}
      <label>
        비밀번호
        <input type="password" name="password" placeholder="8자 이상 입력" minLength={8} required />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={loading}>{loading ? '처리 중...' : mode === 'login' ? '로그인' : '회원가입'}</button>
      {mode === 'login' ? (
        <div className="auth-links">
          <Link href="/recover">아이디 · 비밀번호 찾기</Link>
          <Link href="/signup">회원가입</Link>
        </div>
      ) : (
        <p>
          이미 계정이 있으신가요? <Link href="/login">로그인</Link>
        </p>
      )}
    </form>
  );
}
