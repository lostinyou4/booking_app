'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

type Tab = 'id' | 'password';
type Who = { email: string; name: string; phone: string };

const TABS: { id: Tab; label: string }[] = [
  { id: 'id', label: '아이디 찾기' },
  { id: 'password', label: '비밀번호 재설정' },
];

async function post(path: string, body: object): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null);
  const data = (await res?.json().catch(() => null)) ?? {};
  if (!res?.ok && !data.error) data.error = '잠시 후 다시 시도해 주세요.';
  return { ok: !!res?.ok, data };
}

const fields = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;

/** Find an ID with the name and phone, or set a new password after the ID, name and phone match. */
export default function RecoverForms({ initialTab }: { initialTab: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ id: null, password: null });

  function choose(next: Tab) {
    setTab(next);
    window.history.replaceState(null, '', next === 'id' ? '/recover' : '/recover?tab=password');
  }

  // arrow keys move between the two tabs, as in any tab list
  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = tab === 'id' ? 'password' : 'id';
    choose(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <>
      <div className="recover-tabs" role="tablist" aria-label="계정 찾기" onKeyDown={onKeyDown}>
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            ref={(el) => {
              tabRefs.current[id] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => choose(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="panel-id" aria-labelledby="tab-id" hidden={tab !== 'id'}>
        <FindId onReset={() => choose('password')} />
      </div>
      <div role="tabpanel" id="panel-password" aria-labelledby="tab-password" hidden={tab !== 'password'}>
        <ResetPassword />
      </div>
    </>
  );
}

function FindId({ onReset }: { onReset: () => void }) {
  const [emails, setEmails] = useState<string[]>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { ok, data } = await post('/api/auth/recover/id', fields(e.currentTarget));
    setLoading(false);
    if (ok) setEmails(data.emails as string[]);
    else setError(String(data.error));
  }

  if (emails) {
    return (
      <div className="recover-result" role="status">
        <p>입력하신 정보로 가입된 아이디입니다.</p>
        <ul>
          {emails.map((email) => (
            <li key={email}>{email}</li>
          ))}
        </ul>
        <div className="recover-actions">
          <Link href="/login">로그인하기</Link>
          <button type="button" onClick={onReset}>
            비밀번호 재설정
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <label>
        이름
        <input name="name" placeholder="가입할 때 입력한 이름" autoComplete="name" maxLength={30} required />
      </label>
      <label>
        연락처
        <input name="phone" type="tel" placeholder="010-0000-0000" autoComplete="tel" required />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button disabled={loading}>{loading ? '확인 중...' : '아이디 찾기'}</button>
    </form>
  );
}

function ResetPassword() {
  const router = useRouter();
  const [who, setWho] = useState<Who>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function check(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const typed = fields(e.currentTarget) as Who;
    setLoading(true);
    setError('');
    const { ok, data } = await post('/api/auth/recover/password', typed);
    setLoading(false);
    if (ok) setWho(typed);
    else setError(String(data.error));
  }

  async function change(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { password, confirm } = fields(e.currentTarget);
    if (password !== confirm) return setError('새 비밀번호가 서로 다릅니다. 다시 확인해 주세요.');
    setLoading(true);
    setError('');
    const { ok, data } = await post('/api/auth/recover/password', { ...who, password });
    setLoading(false);
    if (ok) router.push('/login?reset=1');
    else setError(String(data.error));
  }

  if (who) {
    return (
      <form className="auth-form" onSubmit={change} key="new">
        <p className="recover-for">
          <b>{who.email}</b> 계정의 새 비밀번호를 정해 주세요.
        </p>
        <label>
          새 비밀번호
          <input
            type="password"
            name="password"
            placeholder="8자 이상 입력"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        <label>
          새 비밀번호 확인
          <input
            type="password"
            name="confirm"
            placeholder="한 번 더 입력"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button disabled={loading}>{loading ? '변경 중...' : '비밀번호 변경'}</button>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setWho(undefined);
            setError('');
          }}
        >
          정보 다시 입력하기
        </button>
      </form>
    );
  }

  return (
    <form className="auth-form" onSubmit={check} key="check">
      <label>
        아이디 (가입 이메일)
        <input type="email" name="email" placeholder="name@example.com" autoComplete="email" required />
      </label>
      <label>
        이름
        <input name="name" placeholder="가입할 때 입력한 이름" autoComplete="name" maxLength={30} required />
      </label>
      <label>
        연락처
        <input name="phone" type="tel" placeholder="010-0000-0000" autoComplete="tel" required />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button disabled={loading}>{loading ? '확인 중...' : '확인'}</button>
    </form>
  );
}
