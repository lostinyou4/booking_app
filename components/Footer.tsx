import Link from 'next/link';
export default function Footer() {
  return (
    <footer>
      <div className="brand">
        <span>SOOP</span>
        <small>PRIVATE STAY</small>
      </div>
      <p>
        강원도 평창군 고요길 27 · 033-000-0000
        <br />
        사업자등록번호 000-00-00000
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
