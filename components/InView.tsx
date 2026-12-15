'use client';
import { useInView } from '@/components/use-in-view';

/** A box that gets `is-shown` once it scrolls into view; the CSS of `className` decides the entrance. */
export default function InView({ className, children }: { className: string; children: React.ReactNode }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.15);
  return (
    <div ref={ref} className={`${className} in-view ${inView ? 'is-shown' : ''}`}>
      {children}
    </div>
  );
}
