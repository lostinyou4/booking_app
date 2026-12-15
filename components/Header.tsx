'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
const links = [
  ['/info', 'STAY'],
  ['/reservation', 'RESERVATION'],
  ['/faq', 'FAQ'],
  ['/mypage', 'MY PAGE'],
];
export default function Header({ light = false }: { light?: boolean }) {
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const path = usePathname();
  const router = useRouter();
  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => setLoggedIn(d.authenticated))
      .catch(() => {});
  }, []);
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setLoggedIn(false);
    setOpen(false);
    router.push('/');
    router.refresh();
  }
  return (
    <header className={`header ${light ? 'on-hero' : ''} ${open ? 'menu-open' : ''}`}>
      <Link href="/" className="brand">
        <span>SOOP</span>
        <small>PRIVATE STAY</small>
      </Link>
      <button className="menu" onClick={() => setOpen(!open)} aria-label="메뉴">
        {open ? <X /> : <Menu />}
      </button>
      <nav className={open ? 'open' : ''}>
        {links.map(([href, label]) => (
          <Link
            className={path === href ? 'active' : ''}
            href={href}
            key={href}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
        {loggedIn ? (
          <button
            className="login-pill"
            style={{ background: 'none', cursor: 'pointer', color: 'inherit' }}
            onClick={logout}
          >
            LOGOUT
          </button>
        ) : (
          <Link href="/login" className="login-pill">
            LOGIN
          </Link>
        )}
      </nav>
    </header>
  );
}
