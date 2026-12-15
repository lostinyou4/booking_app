import type { Metadata } from 'next';
import Header from '@/components/Header';
import Link from 'next/link';
import RecoverForms from '@/components/RecoverForms';
import { CONTACT } from '@/lib/site';

export const metadata: Metadata = { title: '아이디 · 비밀번호 찾기' };

type Search = { searchParams: Promise<{ tab?: string | string[] }> };

export default async function Recover({ searchParams }: Search) {
  const { tab } = await searchParams;
  return (
    <>
      <Header />
      <main className="simple-auth">
        <p>ACCOUNT RECOVERY</p>
        <h1>계정을 찾고 계신가요?</h1>
        <RecoverForms initialTab={tab === 'password' ? 'password' : 'id'} />
        <p className="recover-help">
          가입할 때 연락처를 넣지 않았거나 정보가 기억나지 않으면 고객센터(
          <a href={CONTACT.tel}>{CONTACT.phone}</a>)로 연락해 주세요.
        </p>
        <div className="auth-links">
          <Link href="/login">로그인으로 돌아가기</Link>
          <Link href="/signup">회원가입</Link>
        </div>
      </main>
    </>
  );
}
