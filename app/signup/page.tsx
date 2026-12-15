import Header from '@/components/Header';
import AuthForm from '@/components/AuthForm';
export default function Signup() {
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
          <AuthForm mode="signup" />
        </div>
      </main>
    </>
  );
}
