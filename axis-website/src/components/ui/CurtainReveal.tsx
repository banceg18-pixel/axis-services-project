'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Opens like a curtain once it scrolls into view: two page-coloured halves
 * part from the centre towards the sides, then whatever carries the
 * `.curtain-content` class rises in. Held closed until then (see `.curtain`
 * in globals.css). The element clips its curtains, so give it its shape.
 */
export default function CurtainReveal({ children, className }: { children: ReactNode; className?: string }) {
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
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-wait={waiting || undefined} className={cn('curtain relative overflow-hidden', className)}>
      {children}
      <span aria-hidden className="curtain-half curtain-half--left" />
      <span aria-hidden className="curtain-half curtain-half--right" />
    </div>
  );
}
