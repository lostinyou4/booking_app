import type { Metadata } from 'next';
import Header from '@/components/Header';
import Link from 'next/link';
import { CONTACT } from '@/lib/site';

export const metadata: Metadata = { title: '계정 찾기' };

// No mail service is connected yet, so this page says how to get help instead of pretending to send a mail.
export default function Recover() {
  return (
    <>
      <Header />
      <main className="simple-auth">
        <p>ACCOUNT RECOVERY</p>
        <h1>계정을 찾고 계신가요?</h1>
        <div className="recover-note">
          <p>온라인 아이디 · 비밀번호 찾기는 아직 준비 중입니다.</p>
          <p>고객센터로 연락 주시면 가입하신 이름과 연락처를 확인한 뒤 도와드립니다.</p>
          <a className="recover-call" href={CONTACT.tel}>
            고객센터 {CONTACT.phone}
          </a>
        </div>
        <div className="auth-links">
          <Link href="/login">로그인으로 돌아가기</Link>
          <Link href="/signup">회원가입</Link>
        </div>
      </main>
    </>
  );
}
