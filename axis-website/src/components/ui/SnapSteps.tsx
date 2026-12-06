'use client';

import { useEffect } from 'react';

const DURATION = 1000;
/** wheel events closer together than this belong to the same gesture (wheel spin, trackpad inertia) */
const GESTURE_GAP = 150;

const easeInOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);

/** document position, from layout offsets so a reveal's transform doesn't skew it */
const docTop = (el: HTMLElement) => {
  let y = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) y += node.offsetTop;
  return y;
};

/**
 * Desktop only (fine pointer, ≥ 992px): one scroll gesture glides from one
 * `[data-snap]` element to the next (or the previous) instead of scrolling a
 * notch — on the home page the hero, each row of the expertise grid, then
 * the industries section. Past the last stop the page scrolls normally.
 *
 * Each stop lands its element just under the fixed navbar (`--nav-h`), or
 * flush with the top of the screen for `data-snap="top"`. Arrow keys,
 * Page Up/Down and Space step the same way. Renders nothing.
 */
export default function SnapSteps() {
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;

    let raf = 0;
    let busyUntil = 0;
    let lastWheel = 0;
    let gestureUsed = false;

    /* stops in page order; `--nav-h` is max(56px, 10svh), and svh equals the viewport on desktop */
    const stops = () => {
      const navH = Math.max(56, window.innerHeight * 0.1);
      return Array.from(document.querySelectorAll<HTMLElement>('[data-snap]'))
        .map((el) => Math.round(docTop(el) - (el.dataset.snap === 'top' ? 0 : navH)))
        .sort((a, b) => a - b);
    };

    /** where one step down/up from here lands, or null to let the page scroll */
    const nextStop = (down: boolean) => {
      const list = stops();
      if (!list.length) return null;
      const y = window.scrollY;
      const last = list[list.length - 1];
      if (down) return y < last - 2 ? (list.find((s) => s > y + 2) ?? null) : null;
      if (y <= list[0] + 2 || y > last + 2) return null;
      return [...list].reverse().find((s) => s < y - 2) ?? null;
    };

    const glideTo = (to: number) => {
      cancelAnimationFrame(raf);
      if (reduceMotion.matches) {
        window.scrollTo({ top: to, behavior: 'instant' });
        return;
      }
      const from = window.scrollY;
      const start = performance.now();
      busyUntil = start + DURATION;
      /* the global `scroll-behavior: smooth` would ease every frame again */
      root.style.scrollBehavior = 'auto';
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / DURATION);
        window.scrollTo(0, from + (to - from) * easeInOutCubic(p));
        if (p < 1) raf = requestAnimationFrame(step);
        else root.style.scrollBehavior = '';
      };
      raf = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (!desktop.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      const now = performance.now();
      const sameGesture = now - lastWheel < GESTURE_GAP;
      lastWheel = now;
      /* swallow the rest of a gesture that already triggered a glide */
      if (now < busyUntil || (sameGesture && gestureUsed)) {
        e.preventDefault();
        return;
      }
      gestureUsed = false;
      const to = nextStop(e.deltaY > 0);
      if (to === null) return;
      e.preventDefault();
      gestureUsed = true;
      glideTo(to);
    };

    const onKey = (e: KeyboardEvent) => {
      if (!desktop.matches || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest('input, textarea, select, [contenteditable="true"], [role="button"]')) return;
      const down = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
      const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
      if (!down && !up) return;
      if (performance.now() < busyUntil) {
        e.preventDefault();
        return;
      }
      const to = nextStop(down);
      if (to === null) return;
      e.preventDefault();
      glideTo(to);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      root.style.scrollBehavior = '';
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return null;
}
