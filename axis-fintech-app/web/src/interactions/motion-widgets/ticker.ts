// Pure logic of Framer's native ticker effect (tickerEffect* → pD/lD → og in reference/framer/js/framer.CqLCzPVE.mjs).
// Names mirror the minified source: ag (clone count), ig (total length), wrap (motion `De`), Qh projection.

export type Bounds = { start: number; end: number };

/** Per-ticker props from the page modules (tickerEffect*), keyed by the container's node class. */
export type TickerProps = { velocity: number; reverse: boolean; hover?: number };

// Source: page-home.pretty.mjs l.14478/14713/22206/22467, page-payments l.2376/2632/2894,
// page-payouts l.4536/4770, page-accounts l.3990. Gap and overflow are read from the SSR markup.
export const TICKERS: Record<string, TickerProps> = {
  "framer-105osdh": { velocity: 22, reverse: false, hover: 0 }, // / Row A
  "framer-ce86fe": { velocity: 18, reverse: true, hover: 0 }, // / Row B
  "framer-1fv2hw5": { velocity: 36, reverse: false, hover: 0 }, // / Row 1 (testimonials)
  "framer-13edgd2": { velocity: 30, reverse: true, hover: 0 }, // / Row 2 (testimonials)
  "framer-4hf9dv": { velocity: 34, reverse: false, hover: 40 }, // /products/payments Ticker 1
  "framer-1uc1xgo": { velocity: 30, reverse: true, hover: 40 }, // /products/payments Ticker 2
  "framer-1kvtb69": { velocity: 38, reverse: false, hover: 40 }, // /products/payments Ticker 3
  "framer-psofc9": { velocity: 40, reverse: false, hover: 30 }, // /products/accounts Currency Marquee
  "framer-1j43l2i": { velocity: 34, reverse: false, hover: 40 }, // /products/payouts Rail Row 1
  "framer-19mefhl": { velocity: 26, reverse: true, hover: 40 }, // /products/payouts Rail Row 2
};

/** pD: signed velocity (px/s) and hover factor (h/100, 1 when absent). */
export const velocityOf = (p: TickerProps) => (p.velocity ?? 100) * (p.reverse ? -1 : 1);
export const hoverFactorOf = (p: TickerProps) => (typeof p.hover === "number" ? p.hover / 100 : 1);

/** motion's default transition for animate(motionValue, n) on a non-transform value (Ll → Il). */
export const HOVER_TRANSITION = { type: "keyframes", ease: [0.25, 0.1, 0.35, 1], duration: 0.3 } as const;

/** ig */
export const totalLength = (b: Bounds[]) => b[b.length - 1].end - b[0].start;

/** ag: number of cloned item sets needed to fill visibleLength. */
export function cloneCount(visibleLength: number, b: Bounds[], gap: number) {
  const total = totalLength(b);
  const maxItem = Math.max(...b.map((x) => x.end - x.start));
  let a = 0;
  let o = 0;
  while (o < visibleLength) {
    o = (total + gap) * (a + 1) - maxItem;
    a++;
  }
  return Math.max(a - 1, 0);
}

/** motion `wrap(min, max, v)` */
export function wrap(min: number, max: number, v: number) {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
}

/** og `re`: offset rendered on the list (ltr / vertical, sign 1). */
export const renderedOffset = (offset: number, total: number, gap: number, inset: number) =>
  wrap(-total - gap - inset, -inset, offset);

/** og frame step: offset -= dt/1000 × velocity × hoverFactor (dt = motion frame delta, clamped 1..40 ms). */
export const step = (offset: number, deltaMs: number, velocity: number, factor: number) =>
  offset - (deltaMs / 1000) * (velocity * factor);

/** Qh `y`: an item that left the start edge is pushed one list length forward (safeMargin 0). */
export const projection = (rendered: number, b: Bounds, inset: number, listSize: number) =>
  rendered + b.end <= -inset ? listSize : 0;
