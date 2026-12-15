'use client';
import { useEffect, useState } from 'react';

/** On phones the booking form sits below the room's story: this bar keeps the price and a way to it in reach,
 *  and steps aside while the form itself is on screen. */
export default function MobileBookBar({ price, target }: { price: string; target: string }) {
  const [formInView, setFormInView] = useState(false);

  useEffect(() => {
    const form = document.getElementById(target);
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormInView(entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div className={`mobile-book-bar ${formInView ? 'is-hidden' : ''}`} aria-hidden={formInView}>
      <p>
        <small>1박</small> {price}~
      </p>
      <a href={`#${target}`} tabIndex={formInView ? -1 : undefined}>
        날짜 고르기
      </a>
    </div>
  );
}
