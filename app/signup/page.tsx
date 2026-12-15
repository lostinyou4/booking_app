import type { Metadata } from 'next';
import Header from '@/components/Header';
import AuthForm from '@/components/AuthForm';
import { safeNext } from '@/lib/safe-next';

export const metadata: Metadata = { title: '회원가입' };

export default async function Signup({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  return (
    <>
      <Header />
      <main className="auth-page">
        <div className="auth-visual signup">
          <span>YOUR JOURNEY BEGINS</span>
        </div>
        <div className="auth-box">
          <p>JOIN SOOP</p>
          <h1>당신의 쉼을 시작하세요.</h1>
          <AuthForm mode="signup" next={safeNext(next)} />
        </div>
      </main>
    </>
  );
}
