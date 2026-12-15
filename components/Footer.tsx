import Link from 'next/link';
import { CONTACT } from '@/lib/site';

export default function Footer() {
  return (
    <footer>
      <div className="brand">
        <span>SOOP</span>
        <small>PRIVATE STAY</small>
      </div>
      <p>
        {CONTACT.address} · <a href={CONTACT.tel}>{CONTACT.phone}</a>
        <br />
        사업자등록번호 {CONTACT.businessNumber}
      </p>
      <div>
        <Link href="/info">Stay</Link>
        <Link href="/reservation">Reservation</Link>
        <Link href="/faq">FAQ</Link>
      </div>
      <small>© 2026 SOOP PRIVATE STAY</small>
    </footer>
  );
}
