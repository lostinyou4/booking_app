import type { Metadata } from 'next';
import Header from '@/components/Header';
import AuthForm from '@/components/AuthForm';
import { safeNext } from '@/lib/safe-next';

export const metadata: Metadata = { title: '로그인' };

type Search = { searchParams: Promise<{ next?: string | string[]; joined?: string }> };

export default async function Login({ searchParams }: Search) {
  const { next, joined } = await searchParams;
  return (
    <>
      <Header />
      <main className="auth-page">
        <div className="auth-visual">
          <span>COME BACK TO NATURE</span>
        </div>
        <div className="auth-box">
          <p>WELCOME BACK</p>
          <h1>다시 만나 반가워요.</h1>
          {joined && (
            <p className="auth-notice" role="status">
              가입이 완료되었습니다. 로그인해 주세요.
            </p>
          )}
          <AuthForm mode="login" next={safeNext(next)} />
        </div>
      </main>
    </>
  );
}
