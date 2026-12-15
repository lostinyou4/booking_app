'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const links = [
  ['/info', 'STAY'],
  ['/reservation', 'RESERVATION'],
  ['/faq', 'FAQ'],
  ['/mypage', 'MY PAGE'],
];

/** The header's interactive part. Whether someone is logged in comes from the server (Header.tsx), so the first
 *  paint already shows LOGIN or LOGOUT instead of switching after a request. The header stays fixed at the top;
 *  once the page scrolls it gets a solid background and a lower height. */
export default function HeaderBar({ light = false, loggedIn }: { light?: boolean; loggedIn: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  // a room's own page belongs under STAY
  const isActive = (href: string) => path === href || (href === '/info' && path.startsWith('/rooms/'));
  const router = useRouter();

  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 8);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  // the open menu covers the screen: Escape closes it, and the page behind it stays put
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', close);
    document.documentElement.classList.add('menu-lock');
    return () => {
      document.removeEventListener('keydown', close);
      document.documentElement.classList.remove('menu-lock');
    };
  }, [open]);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null);
    setOpen(false);
    router.push('/');
    router.refresh();
  }

  return (
    <>
      {/* holds the header's place on pages that do not start with a full-screen photo */}
      {!light && <div className="header-space" aria-hidden="true" />}
      <header
        className={`header ${light ? 'on-hero' : ''} ${scrolled ? 'is-scrolled' : ''} ${open ? 'menu-open' : ''}`}
      >
        <Link href="/" className="brand">
          <span>SOOP</span>
          <small>PRIVATE STAY</small>
        </Link>
        <button
          type="button"
          className="menu"
          onClick={() => setOpen(!open)}
          aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={open}
          aria-controls="site-nav"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="site-nav" className={open ? 'open' : ''}>
          {links.map(([href, label], i) => (
            <Link
              className={isActive(href) ? 'active' : ''}
              style={{ '--i': i } as React.CSSProperties}
              aria-current={path === href ? 'page' : isActive(href) ? 'true' : undefined}
              href={href}
              key={href}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          {loggedIn ? (
            <button
              type="button"
              className="login-pill"
              style={
                {
                  background: 'none',
                  cursor: 'pointer',
                  color: 'inherit',
                  '--i': links.length,
                } as React.CSSProperties
              }
              onClick={logout}
            >
              LOGOUT
            </button>
          ) : (
            <Link href="/login" className="login-pill" style={{ '--i': links.length } as React.CSSProperties}>
              LOGIN
            </Link>
          )}
        </nav>
      </header>
    </>
  );
}
