'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * The hero's white-and-green band reveal (see `.band-reveal` in globals.css),
 * held on its first frame — content hidden — until the block scrolls into
 * view, then played once. `ltr` sweeps left to right, `rtl` the other way.
 */
export default function BandReveal({
  children,
  direction = 'ltr',
  delay = 0,
  className,
}: {
  children: ReactNode;
  direction?: 'ltr' | 'rtl';
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setWaiting(false);
        observer.disconnect();
      },
      { threshold: 0.4, rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-wait={waiting || undefined}
      className={cn('band-reveal', direction === 'ltr' && 'band-reveal--ltr', className)}
      style={{ '--band-delay': `${delay}s` } as React.CSSProperties}
    >
      <div className="band-reveal-content">{children}</div>
      <span aria-hidden className="band-reveal-track">
        <span className="band-reveal-band" />
      </span>
    </div>
  );
}
