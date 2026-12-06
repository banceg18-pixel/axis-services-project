'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';
import { SocialLinks } from '@/components/ui/SocialIcon';
import { getContent } from '@/content';
import { site } from '@/data/site';
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';
import { href } from '@/lib/href';

const EASE_IN_OUT: [number, number, number, number] = [0.77, 0, 0.175, 1];
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Three staggered strokes that fold into a cross when `open`. */
export function BurgerIcon({ open }: { open: boolean }) {
  const stroke = 'absolute right-0 block h-[2px] rounded-full bg-white transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)]';
  return (
    <span aria-hidden className="relative block h-5 w-7">
      <span className={cn(stroke, 'top-[3px] w-7', open && 'translate-y-[6px] rotate-45')} />
      <span className={cn(stroke, 'top-[9px] w-[22px]', open && 'translate-x-2 opacity-0')} />
      <span className={cn(stroke, 'top-[15px] w-4', open && 'w-7 -translate-y-[6px] -rotate-45')} />
    </span>
  );
}

export type MenuOrigin = { x: number; y: number };

const circle = (r: number, { x, y }: MenuOrigin) => `circle(${r}px at ${x}px ${y}px)`;

const rise: Variants = {
  hidden: { y: '110%' },
  shown: (i: number) => ({ y: 0, transition: { duration: 0.8, ease: EASE_OUT, delay: 0.3 + i * 0.07 } }),
  exit: { y: '-40%', opacity: 0, transition: { duration: 0.25, ease: EASE_IN_OUT } },
};
const draw: Variants = {
  hidden: { scaleX: 0 },
  shown: (i: number) => ({ scaleX: 1, transition: { duration: 0.9, ease: EASE_IN_OUT, delay: 0.25 + i * 0.07 } }),
  exit: { opacity: 0, transition: { duration: 0.2 } },
};
const fade: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT, delay: 0.75 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

/**
 * Full-screen menu below 992px. It forms out of the burger: a black disc
 * grows from the button until it covers the screen, the burger's strokes
 * fold into the close cross at the same spot, then the page links rise one
 * after another — each over a hairline drawing itself in — and the contact
 * link and social icons fade in at the bottom. Closing plays it backwards
 * into the button. Escape closes it; the page behind doesn't scroll.
 */
export default function MobileMenu({
  lang,
  origin,
  logo,
  isActive,
  onClose,
}: {
  lang: Locale;
  origin: MenuOrigin;
  logo: ReactNode;
  isActive: (path: string) => boolean;
  onClose: () => void;
}) {
  const t = getContent(lang);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [formed, setFormed] = useState(false);
  const [radius] = useState(() =>
    Math.hypot(Math.max(origin.x, window.innerWidth - origin.x), Math.max(origin.y, window.innerHeight - origin.y)) + 24,
  );
  const write = site.email
    ? { label: site.email, href: `mailto:${site.email}` }
    : { label: t.footer.write, href: `${href(lang, '/contact')}#message` };

  useEffect(() => {
    const raf = requestAnimationFrame(() => setFormed(true));
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      initial="hidden"
      animate="shown"
      exit="exit"
      variants={{
        hidden: { clipPath: circle(0, origin) },
        shown: { clipPath: circle(radius, origin), transition: { duration: 0.8, ease: EASE_IN_OUT } },
        exit: { clipPath: circle(0, origin), transition: { duration: 0.6, ease: EASE_IN_OUT, delay: 0.15 } },
      }}
      className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-jet dk:hidden"
    >
      <span aria-hidden className="cta-glow pointer-events-none absolute inset-0 opacity-70" />

      <div className="nav-fit relative flex shrink-0 items-center px-[var(--gutter)]">
        <Link href={href(lang, '/')} aria-label={t.site.name} onClick={onClose} className="shrink-0">
          {logo}
        </Link>
        <button
          ref={closeRef}
          type="button"
          aria-label={lang === 'fr' ? 'Fermer le menu' : 'Close menu'}
          onClick={onClose}
          className="-mr-2 ml-auto grid h-11 w-11 place-items-center"
        >
          <BurgerIcon open={formed} />
        </button>
      </div>

      <nav className="relative flex flex-1 flex-col justify-center px-[var(--gutter)] py-8">
        <ul>
          {t.nav.map((link, i) => {
            const active = isActive(link.path);
            return (
              <li key={link.path} className="relative overflow-hidden">
                <motion.div variants={rise} custom={i}>
                  <Link
                    href={href(lang, link.path)}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className="group flex items-baseline gap-4 py-3 tb:py-4"
                  >
                    <span className={cn('w-6 font-mono text-[12px]', active ? 'text-green' : 'text-white/40')}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={cn(
                        'font-display text-[clamp(34px,9vw,60px)] font-semibold leading-[1.05] tracking-[-0.04em] transition-colors duration-300',
                        active ? 'text-green' : 'text-white group-hover:text-green',
                      )}
                    >
                      {link.label}
                    </span>
                  </Link>
                </motion.div>
                <motion.span
                  aria-hidden
                  variants={draw}
                  custom={i}
                  className="absolute inset-x-0 bottom-0 h-px origin-left bg-white/[0.12]"
                />
              </li>
            );
          })}
        </ul>
      </nav>

      <motion.div variants={fade} className="relative flex shrink-0 flex-wrap items-end justify-between gap-6 px-[var(--gutter)] pb-8">
        <div>
          <p className="text-[14px] text-grey-light">{t.footer.label}</p>
          <Link href={write.href} onClick={onClose} className="mt-1 inline-flex items-center gap-2 text-[20px] font-medium text-white">
            {write.label}
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden className="text-green">
              <path d="M1 6h14M10 1l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <p className="mt-2 text-[14px] text-white/45">
            {t.site.availability.days}, {t.site.availability.time}
          </p>
        </div>
        <SocialLinks />
      </motion.div>
    </motion.div>
  );
}
