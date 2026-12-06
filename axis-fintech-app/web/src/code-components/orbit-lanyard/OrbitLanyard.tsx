"use client";
// Port of the "Orbit Badge" code override Wc (Viyako) — reference/framer-code/extracted/page-home.pretty.mjs l.9359-9744.
// The override wraps a motion.div in a Fragment: [<svg> rope (only once measured), <motion.div style={{x, y, rotate, …}}>].
// The badges are already server-rendered by FramerTree (with the override's static style: transform-origin, cursor:grab,
// touch-action, user-select, translateY(-4000px)), so this applies the same behaviour imperatively after hydration:
// the <svg> is inserted right before the badge (same sibling position as the Fragment) and motion's x/y/rotate are
// written to style.transform in motion's format. First render = SSR, untouched.
// Framer canvas branch (RenderTarget.canvas, l.9584-9594) is dropped: never true on the published site.
import { useEffect } from "react";
import { ANCHOR_ABOVE, INITIAL_Y, KNOT_COLOR, ROPE_COLOR, TARGET_SELECTOR } from "./config";
import {
  createLanyard,
  dragEnd,
  dragMove,
  dragStart,
  frameDt,
  motionValues,
  resizeLanyard,
  ropePath,
  stepLanyard,
  transformString,
  type Lanyard,
} from "./engine";

const SVG = "http://www.w3.org/2000/svg";

/** The JSX tree of l.9677-9728, built with DOM calls. */
function buildSvg(id: string) {
  const mk = (tag: string, attrs: Record<string, string> = {}) => {
    const n = document.createElementNS(SVG, tag) as SVGElement;
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };
  const svg = mk("svg", { "aria-hidden": "true" });
  Object.assign(svg.style, { position: "absolute", height: "1px", overflow: "visible", pointerEvents: "none", zIndex: "-1" });
  const defs = mk("defs"),
    grad = mk("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1: "0", y1: "-600", x2: "0", y2: "0" });
  for (const [offset, opacity] of [["0%", "0"], ["30%", "0.9"], ["100%", "1"]]) {
    const stop = mk("stop", { offset });
    stop.style.setProperty("stop-color", ROPE_COLOR);
    stop.style.setProperty("stop-opacity", opacity);
    grad.appendChild(stop);
  }
  defs.appendChild(grad);
  const path = mk("path", { fill: "none", stroke: `url(#${id})`, "stroke-width": "1.5", "stroke-linecap": "round" }),
    circle = mk("circle", { r: "2.6" });
  circle.style.setProperty("fill", KNOT_COLOR);
  svg.append(defs, path, circle);
  return { svg, grad, path, circle };
}

/** Wc's effect (l.9372-9675) on one badge. Returns the cleanup. */
export function attachLanyard(el: HTMLElement): () => void {
  const section = (el.closest("section") as HTMLElement | null) || document.body,
    reduced = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    id = `lny` + Math.random().toString(36).slice(2, 8);
  let y: Lanyard | null = null,
    curY = INITIAL_Y,
    parts: ReturnType<typeof buildSvg> | null = null,
    raf = 0,
    last = performance.now(),
    visible = true;

  // u (l.9381-9390): offsetTop distance to the section, else a rect fallback minus the current translateY.
  const offsetInSection = () => {
    let n = 0,
      r: Element | null = el;
    for (; r && r !== section; ) {
      n += (r as HTMLElement).offsetTop;
      r = (r as HTMLElement).offsetParent;
    }
    return r === section ? n : el.getBoundingClientRect().top - curY - section.getBoundingClientRect().top;
  };

  // d (l.9391-9452): measure; create the state on first visible measure, else update geometry. Hidden badge → nothing.
  const measure = () => {
    if (!el.offsetParent || el.offsetWidth === 0) return;
    const w = el.offsetWidth;
    if (!parts) {
      parts = buildSvg(id);
      el.parentNode?.insertBefore(parts.svg, el);
    }
    Object.assign(parts.svg.style, { left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${w}px` });
    const L = offsetInSection() + ANCHOR_ABOVE;
    if (y) return resizeLanyard(y, w, L);
    const s = section.getBoundingClientRect(),
      c = el.getBoundingClientRect(),
      dist = Math.abs(c.left + w / 2 - (s.left + s.width / 2)) / Math.max(1, s.width);
    y = createLanyard(w, L, dist, reduced, performance.now());
  };

  // h (l.9453-9479).
  const render = (e: Lanyard) => {
    const v = motionValues(e);
    curY = v.y;
    el.style.transform = transformString(v.x, v.y, v.rotate);
    if (!parts) return;
    parts.path.setAttribute("d", ropePath(e));
    parts.circle.setAttribute("cx", e.bx.toFixed(1));
    parts.circle.setAttribute("cy", e.by.toFixed(1));
    parts.grad.setAttribute("x1", String(e.ax));
    parts.grad.setAttribute("y1", String(e.ay));
    parts.grad.setAttribute("x2", e.bx.toFixed(1));
    parts.grad.setAttribute("y2", e.by.toFixed(1));
  };

  // _ (l.9578-9583): rAF never stops; the step is skipped while the section is off screen.
  const frame = (now: number) => {
    const t = frameDt(now, last);
    last = now;
    if (y && visible) {
      stepLanyard(y, t, now, reduced);
      render(y);
    }
    raf = requestAnimationFrame(frame);
  };

  measure();
  const ro = new ResizeObserver(() => measure());
  ro.observe(section);
  ro.observe(el);
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(section);
  raf = requestAnimationFrame(frame);

  // x (l.9601-9607): badge layout origin in client coords (offsetParent rect + offsetLeft/Top; transform-free).
  const local = (ev: PointerEvent) => {
    const r = el.offsetParent?.getBoundingClientRect();
    return [ev.clientX - ((r?.left || 0) + el.offsetLeft), ev.clientY - ((r?.top || 0) + el.offsetTop)];
  };
  const onMove = (ev: PointerEvent) => {
    if (!y?.drag.on) return;
    const [px, py] = local(ev);
    dragMove(y, px, py, performance.now());
  };
  const onUp = () => {
    if (y) dragEnd(y);
    el.style.zIndex = ``;
    el.style.cursor = `grab`;
    window.removeEventListener(`pointermove`, onMove);
    window.removeEventListener(`pointerup`, onUp);
    window.removeEventListener(`pointercancel`, onUp);
  };
  const onDown = (ev: PointerEvent) => {
    if (!y || !y.started) return;
    ev.preventDefault();
    const [px, py] = local(ev);
    dragStart(y, px, py, performance.now());
    el.style.zIndex = `20`;
    el.style.cursor = `grabbing`;
    window.addEventListener(`pointermove`, onMove);
    window.addEventListener(`pointerup`, onUp);
    window.addEventListener(`pointercancel`, onUp);
  };
  el.addEventListener(`pointerdown`, onDown);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    el.removeEventListener(`pointerdown`, onDown);
    onUp();
    (parts as ReturnType<typeof buildSvg> | null)?.svg.remove(); // React unmounts the svg with the override.
  };
}

/** Mount once on the home page (after <Page route="/" />): attaches the override to every target badge present. */
export function OrbitLanyardMount() {
  useEffect(() => {
    const cleanups = [...document.querySelectorAll<HTMLElement>(TARGET_SELECTOR)].map(attachLanyard);
    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}
