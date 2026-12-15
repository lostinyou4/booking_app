'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { loginHref } from '@/lib/safe-next';

/** `next` is where to go after logging in; the pages pass it through safeNext. */
export default function AuthForm({ mode, next }: { mode: 'login' | 'signup'; next: string }) {
  const router = useRouter(),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false);
  const carry = next === '/mypage' ? '' : `?next=${encodeURIComponent(next)}`;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch(`/api/auth/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => null);
    setLoading(false);
    if (r?.ok) {
      router.push(mode === 'login' ? next : `${loginHref(next)}&joined=1`);
      router.refresh();
    } else setError((await r?.json().catch(() => null))?.error ?? '잠시 후 다시 시도해 주세요.');
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {mode === 'signup' && (
        <label>
          이름
          <input name="name" placeholder="이름" autoComplete="name" maxLength={30} required />
        </label>
      )}
      <label>
        이메일
        <input type="email" name="email" placeholder="name@example.com" autoComplete="email" required />
      </label>
      {mode === 'signup' && (
        <label>
          <span className="label-row">
            연락처
            <small>아이디 · 비밀번호 찾기에 쓰입니다</small>
          </span>
          <input name="phone" type="tel" placeholder="010-0000-0000" autoComplete="tel" required />
        </label>
      )}
      <label>
        비밀번호
        <input
          type="password"
          name="password"
          placeholder="8자 이상 입력"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          minLength={8}
          required
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button disabled={loading}>{loading ? '처리 중...' : mode === 'login' ? '로그인' : '회원가입'}</button>
      {mode === 'login' ? (
        <div className="auth-links">
          <Link href="/recover">아이디 · 비밀번호 찾기</Link>
          <Link href={`/signup${carry}`}>회원가입</Link>
        </div>
      ) : (
        <p>
          이미 계정이 있으신가요? <Link href={`/login${carry}`}>로그인</Link>
        </p>
      )}
    </form>
  );
}
