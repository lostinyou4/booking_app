import Header from '@/components/Header';
import AuthForm from '@/components/AuthForm';
export default function Login() {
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
          <AuthForm mode="login" />
        </div>
      </main>
    </>
  );
}
