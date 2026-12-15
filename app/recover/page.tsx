'use client';
import Header from '@/components/Header';
import { useState } from 'react';
export default function Recover() {
  const [done, setDone] = useState(false);
  return (
    <>
      <Header />
      <main className="simple-auth">
        <p>ACCOUNT RECOVERY</p>
        <h1>계정을 찾고 계신가요?</h1>
        {done ? (
          <div className="success">
            <span>✓</span>
            <h2>안내 메일을 확인해 주세요.</h2>
          </div>
        ) : (
          <form
            className="auth-form"
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/auth/recover', { method: 'POST' });
              setDone(true);
            }}
          >
            <label>
              가입한 이메일
              <input type="email" placeholder="name@example.com" required />
            </label>
            <button>아이디 · 비밀번호 찾기</button>
            <small>가입 여부와 비밀번호 재설정 방법을 이메일로 안내해 드립니다.</small>
          </form>
        )}
      </main>
    </>
  );
}
