'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import MobileMenu, { BurgerIcon, type MenuOrigin } from '@/components/layout/MobileMenu';
import { getContent } from '@/content';
import { site } from '@/data/site';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';
import { cn } from '@/lib/cn';

const EASE_OUT = 'ease-[cubic-bezier(0.22,1,0.36,1)]';

const linkBase =
  'px-[5px] pt-[5px] text-[15px] leading-[18px] tracking-[0.25px] ' +
  'transition-colors duration-200 hover:text-grey-light';

/**
 * Navbar — 10% of the viewport tall (`.nav-fit`): logo on the left, page
 * links on the right (an underline draws in on hover); below 992px a burger
 * opens the full-screen <MobileMenu>, which forms out of the button.
 *
 * On the home page only the logo shows over the full-screen hero (revealed
 * on load like the hero itself); the bar
 * itself waits above the screen and slides down — its items following one
 * after another — once the hero has scrolled away, and leaves again when the
 * hero comes back or the full-screen footer reaches it (on phones and
 * tablets a burger floats over the hero meanwhile). Everywhere else it sits
 * at the top of the page — and stays there while scrolling below 992px,
 * until the footer reaches it: the footer then has the whole screen.
 */
export default function Navbar({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const pathname = usePathname();
  const onHome = pathname === href(lang, '/');
  const barRef = useRef<HTMLElement>(null);
  const [heroGone, setHeroGone] = useState(false);
  const [footerReached, setFooterReached] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuOrigin, setMenuOrigin] = useState<MenuOrigin>({ x: 0, y: 0 });
  const shown = onHome ? heroGone && !footerReached : !footerReached;

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  /* home: the bar comes in once the hero's bottom edge has passed under it;
     everywhere: it leaves when the footer's top edge reaches it */
  useEffect(() => {
    const hero = onHome ? document.querySelector<HTMLElement>('[data-hero]') : null;
    const footer = document.querySelector<HTMLElement>('[data-footer]');
    if (!hero && !footer) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const barHeight = barRef.current?.offsetHeight ?? 0;
      if (hero) setHeroGone(hero.getBoundingClientRect().bottom <= barHeight + 1);
      setFooterReached(!!footer && footer.getBoundingClientRect().top <= barHeight);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [onHome, pathname]);

  /* the menu only exists below 992px */
  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia('(min-width: 992px)');
    const close = () => desktop.matches && setMenuOpen(false);
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, [menuOpen]);

  /** opens the menu from the centre of the burger that was pressed */
  const openMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenuOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    setMenuOpen(true);
  };
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuLabel = lang === 'fr' ? 'Ouvrir le menu' : 'Open menu';

  const isActive = (path: string) => {
    const h = href(lang, path);
    return path === '/' ? pathname === h : pathname.startsWith(h);
  };

  /** fades/slides each item in after the bar, one after another */
  const item = (i: number) => ({
    className: cn(
      'transition-[opacity,transform] duration-700',
      EASE_OUT,
      shown ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0',
    ),
    style: { transitionDelay: shown && onHome ? `${150 + i * 60}ms` : '0ms' },
  });

  const logo = (
    <Image src={site.logo} alt={t.site.name} width={249} height={107} priority className="h-6 w-auto dk:h-7" />
  );
  const homeLabel = `${t.site.name}, ${t.nav[0].label}`;

  return (
    <>
      {/* home: the logo alone, laid over the top of the hero, uncovered on
          load by the same white-and-green band as the hero's copy and photo */}
      {onHome && (
        <div className="nav-fit absolute inset-x-0 top-0 z-40 flex items-center px-[var(--gutter)]">
          <Link href={href(lang, '/')} aria-label={homeLabel} className="shrink-0">
            <span
              className="band-reveal band-reveal--ltr block"
              style={{ '--band': '22px', '--band-duration': '1s', '--band-delay': '0.1s' } as React.CSSProperties}
            >
              <span className="band-reveal-content block">{logo}</span>
              <span aria-hidden className="band-reveal-track">
                <span className="band-reveal-band" />
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label={menuLabel}
            aria-expanded={menuOpen}
            onClick={openMenu}
            className="hero-burger -mr-2 ml-auto grid h-11 w-11 place-items-center dk:hidden"
          >
            <BurgerIcon open={false} />
          </button>
        </div>
      )}

      <header
        ref={barRef}
        className={cn(
          'nav-fit z-50 w-full',
          onHome
            ? cn(
                'fixed inset-x-0 top-0 border-b border-white/[0.06] bg-jet',
                'transition-[transform,opacity] duration-700',
                EASE_OUT,
                shown ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-full opacity-0',
              )
            : cn(
                'sticky top-0 border-b border-white/[0.06] bg-jet dk:relative dk:border-0 dk:bg-transparent',
                'transition-[transform,opacity] duration-500',
                EASE_OUT,
                !shown && 'pointer-events-none -translate-y-full opacity-0',
              ),
        )}
        aria-hidden={!shown || undefined}
      >
        <div className="flex h-full w-full items-center px-[var(--gutter)]">
          <Link
            href={href(lang, '/')}
            aria-label={homeLabel}
            tabIndex={shown ? undefined : -1}
            {...item(0)}
            className={cn('shrink-0', item(0).className)}
          >
            {logo}
          </Link>

          {/* desktop links */}
          <nav className="ml-auto hidden items-center gap-[10px] dk:flex">
            {t.nav.map((link, i) => {
              const { className, style } = item(i + 1);
              return (
                <Link
                  key={link.path}
                  href={href(lang, link.path)}
                  tabIndex={shown ? undefined : -1}
                  style={style}
                  className={cn(linkBase, className, isActive(link.path) ? 'text-grey-light' : 'text-white')}
                >
                  <span className="nav-underline">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* burger */}
          <button
            type="button"
            aria-label={menuLabel}
            aria-expanded={menuOpen}
            tabIndex={shown ? undefined : -1}
            onClick={openMenu}
            style={item(1).style}
            className={cn('-mr-2 ml-auto grid h-11 w-11 place-items-center dk:hidden', item(1).className)}
          >
            <BurgerIcon open={false} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <MobileMenu lang={lang} origin={menuOrigin} logo={logo} isActive={isActive} onClose={closeMenu} />
        )}
      </AnimatePresence>
    </>
  );
}
