"use client";
// Framer native ticker effect (tickerEffect*), ported from og/lD/pD in reference/framer/js/framer.CqLCzPVE.mjs onto
// the SSR markup (container > ul > li.ticker-item). The Ticker Window column and the Footer orbit are
// __framer__loop effects already replayed by src/components/Effects.tsx. Framer runs with reducedMotion "never"
// (script_main: isReducedMotion undefined), so prefers-reduced-motion is ignored, like the original.
import { useEffect } from "react";
import { animate, cancelFrame, frame, frameData, inView, motionValue, resize } from "motion";
import {
  TICKERS, HOVER_TRANSITION, type Bounds, type TickerProps,
  cloneCount, hoverFactorOf, projection, renderedOffset, step, totalLength, velocityOf,
} from "./motion-widgets/ticker";

function mountTicker(container: HTMLElement, p: TickerProps) {
  const ul = container.querySelector<HTMLElement>(":scope > ul");
  if (!ul) return () => {};
  const originals = Array.from(ul.querySelectorAll<HTMLElement>(":scope > li.ticker-item"));
  if (!originals.length) return () => {};
  const x = ul.style.flexDirection !== "column";
  const [pos, len, vp] = x ? (["offsetLeft", "offsetWidth", "innerWidth"] as const) : (["offsetTop", "offsetHeight", "innerHeight"] as const);
  const visibleOverflow = (x ? container.style.overflowX : container.style.overflowY) !== "clip";
  const velocity = velocityOf(p);
  const factor = motionValue(1);
  let offset = 0;
  let clones: HTMLElement[] = [];
  let items: { el: HTMLElement; b: Bounds }[] = [];
  let st = { total: 0, gap: 0, inset: 0, listSize: 0 };

  const render = () => {
    const r = renderedOffset(offset, st.total, st.gap, st.inset);
    const t = (v: number) => (v ? (x ? `translateX(${v}px)` : `translateY(${v}px)`) : "none");
    ul.style.transform = t(r);
    for (const { el, b } of items) el.style.transform = t(projection(r, b, st.inset, st.listSize));
  };

  // og `pe` (measure) + clone sets rendered after the originals.
  const measure = () => {
    const bounds = originals.map((el) => ({ start: el[pos], end: el[pos] + el[len] }));
    const gap = parseFloat(getComputedStyle(ul).gap) || 0;
    const cs = getComputedStyle(container);
    const containerLength = Math.min(container[len], window[vp]);
    let visible = visibleOverflow ? window[vp] : containerLength;
    let inset = parseInt(x ? cs.paddingLeft : cs.paddingTop) || 0;
    if (visibleOverflow) {
      inset = 0;
      for (let n: HTMLElement | null = originals[0]; n; n = n.offsetParent as HTMLElement | null) inset += n[pos];
      if (inset > window[vp]) { inset = window[vp]; visible += window[vp] + containerLength; }
    }
    const total = totalLength(bounds);
    const count = total > 0 && visible ? cloneCount(visible, bounds, gap) : 0;
    st = { total, gap, inset, listSize: total === 0 ? 0 : (total + gap) * (count + 1) };
    clones.forEach((c) => c.remove());
    clones = [];
    items = originals.map((el, i) => ({ el, b: bounds[i] }));
    for (let s = 0; s < count; s++) {
      const shift = (total + gap) * (s + 1);
      originals.forEach((o, i) => {
        const c = o.cloneNode(true) as HTMLElement;
        c.className = "clone-item";
        c.setAttribute("aria-hidden", "true");
        ["aria-posinset", "aria-setsize", "data-item-index"].forEach((a) => c.removeAttribute(a));
        ul.appendChild(c);
        clones.push(c);
        items.push({ el: c, b: { start: bounds[i].start + shift, end: bounds[i].end + shift } });
      });
    }
    ul.style.opacity = "1";
    render();
  };

  const tick = () => {
    if (st.total <= 0) return;
    offset = step(offset, frameData.delta, velocity, factor.get());
    render();
  };

  // Runs only while in view (margin 100px) and while the document is visible (te + Qo).
  let inside = false;
  let stopResize: (() => void) | undefined;
  const sync = () => {
    cancelFrame(tick);
    if (inside && !document.hidden) frame.update(tick, true);
  };
  const stopView = inView(container, () => {
    inside = true;
    measure();
    stopResize?.();
    const a = resize(container, measure);
    const b = visibleOverflow ? resize(measure) : undefined;
    stopResize = () => { a(); b?.(); };
    ul.style.willChange = "transform";
    sync();
    return () => {
      inside = false;
      stopResize?.();
      stopResize = undefined;
      ul.style.willChange = "";
      sync();
    };
  }, { margin: "100px" });
  document.addEventListener("visibilitychange", sync);

  const hf = hoverFactorOf(p);
  const enter = () => void animate(factor, hf, HOVER_TRANSITION);
  const leave = () => void animate(factor, 1, HOVER_TRANSITION);
  container.addEventListener("pointerenter", enter);
  container.addEventListener("pointerleave", leave);

  return () => {
    stopView();
    stopResize?.();
    cancelFrame(tick);
    factor.destroy();
    document.removeEventListener("visibilitychange", sync);
    container.removeEventListener("pointerenter", enter);
    container.removeEventListener("pointerleave", leave);
    clones.forEach((c) => c.remove());
    ul.style.transform = "";
    ul.style.willChange = "";
    originals.forEach((el) => (el.style.transform = "none"));
  };
}

export function MotionMount({ route }: { route: string }) {
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    for (const [cls, p] of Object.entries(TICKERS))
      for (const el of document.querySelectorAll<HTMLElement>(`.${cls}`)) cleanups.push(mountTicker(el, p));
    return () => cleanups.forEach((c) => c());
  }, [route]);
  return null;
}
