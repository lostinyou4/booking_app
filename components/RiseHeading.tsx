'use client';
import { useInView } from '@/components/use-in-view';

/** A heading whose lines rise from below, one after another, when it scrolls into view. */
export default function RiseHeading({
  lines,
  className = '',
  id,
}: {
  lines: string[];
  className?: string;
  id?: string;
}) {
  const [ref, inView] = useInView<HTMLHeadingElement>(0.4);
  return (
    <h2 ref={ref} id={id} className={`rise ${inView ? 'is-shown' : ''} ${className}`}>
      {lines.map((line, i) => (
        <span className="rise-line" key={line}>
          <span style={{ '--i': i } as React.CSSProperties}>
            {line}
            {/* read as one sentence by screen readers */}{' '}
          </span>
        </span>
      ))}
    </h2>
  );
}
