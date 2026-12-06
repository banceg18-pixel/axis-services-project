"use client";
// Reproduces Framer's effects on the static markup: load appear (animator script), scroll appear and loops
// (__framer__* props captured from the original by scripts/capture-effects.mjs).
import { useEffect } from "react";
import { inView, type AnimationPlaybackControls } from "motion";
import { animateEl, resetChannel, setBase } from "@/lib/animate-el";

type Values = Record<string, number | string>;
type Transition = Record<string, unknown>;
type AppearVariant = { initial: Values; animate: Values & { transition: Transition } };
export type AppearConfig = Record<string, Record<string, AppearVariant | null>>;
// Framer's captured effect props: an untyped bag, read key by key through the __framer__* names below.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type FxProps = Record<string, any>;
export type EffectEntry = { cls: string; idx: number; props: FxProps };
export type PageEffects = { desktop?: EffectEntry[]; tablet?: EffectEntry[]; phone?: EffectEntry[] };

const IDENTITY: Values = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, rotateX: 0, rotateY: 0, skewX: 0, skewY: 0 };
const PROPS = Object.keys(IDENTITY);

const bp = () => (innerWidth >= 1200 ? "desktop" : innerWidth >= 810 ? "tablet" : "phone");

/** Same keying as scripts/capture-effects.mjs. */
function keyElements() {
  const hidden = (el: Element) => {
    for (let h = el.closest('.ssr-variant,[class*="hidden-"]'); h; h = h.parentElement?.closest('.ssr-variant,[class*="hidden-"]') ?? null)
      if (getComputedStyle(h).display === "none") return true;
    return false;
  };
  const map = new Map<string, HTMLElement>();
  const seen = new Map<string, number>();
  for (const el of document.querySelectorAll<HTMLElement>('[class*="framer-"]')) {
    const cls = [...el.classList].find((c) => /^framer-[a-z0-9]+(-container)?$/i.test(c) && !c.startsWith("framer-v-"));
    if (!cls || hidden(el)) continue;
    const idx = seen.get(cls) ?? 0;
    seen.set(cls, idx + 1);
    map.set(`${cls}#${idx}`, el);
  }
  return map;
}

/** Framer transitions → motion options (seconds, same spring/tween params). */
function opts(t: Transition | undefined) {
  if (!t) return {};
  const { type, ...rest } = t as Record<string, unknown>;
  return type === "spring" ? { type: "spring" as const, ...rest } : { ...rest };
}

/** Keyframes from → to for the transform/opacity props that differ. */
function frames(from: Values, to: Values) {
  const out: Record<string, (number | string)[]> = {};
  for (const p of PROPS) {
    const a = from[p] ?? IDENTITY[p], b = to[p] ?? IDENTITY[p];
    if (a !== b) out[p] = [a, b];
  }
  return out;
}

/** whileHover: animate to the hover values, back to the resting values on leave. */
function hover(el: HTMLElement, hv: Values & { transition?: Transition }, base?: Transition) {
  const { transition, ...to } = hv;
  const cs = getComputedStyle(el);
  const rest: Values = { ...IDENTITY };
  for (const k of Object.keys(to)) if (!(k in IDENTITY)) rest[k] = cs.getPropertyValue(k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()));
  const t = opts(transition ?? base);
  const on = () => void animateEl(el, to, t);
  const off = () => void animateEl(el, Object.fromEntries(Object.keys(to).map((k) => [k, rest[k]])), t);
  el.addEventListener("pointerenter", on);
  el.addEventListener("pointerleave", off);
  return () => { el.removeEventListener("pointerenter", on); el.removeEventListener("pointerleave", off); };
}

const offsetTop = (el: HTMLElement) => { let n = 0; for (let r: HTMLElement | null = el; r && r !== document.documentElement; r = r.offsetParent as HTMLElement | null) n += r.offsetTop; return n; };
const lerp = (x: number, inp: number[], out: number[]) => {
  if (x <= inp[0]) return out[0];
  for (let i = 1; i < inp.length; i++) if (x <= inp[i]) return out[i - 1] + ((out[i] - out[i - 1]) * (x - inp[i - 1])) / (inp[i] - inp[i - 1] || 1);
  return out[out.length - 1];
};

/** Framer "transform on scroll target" (runtime fns Jl/nu/tu): interpolate on scrollY, smoothed by a spring. */
function scrollTransform(el: HTMLElement, p: FxProps, els: Map<string, HTMLElement>) {
  type T = { ref?: { current?: { el?: string } }; offset?: number; target: Values };
  const targets: T[] = p.__framer__transformTargets ?? [];
  const spring = p.__framer__spring ? { ...opts(p.__framer__spring), restDelta: 0.001 } : undefined;
  const ranges = () => {
    const input: number[] = [], out: Record<string, number[]> = Object.fromEntries(PROPS.map((k) => [k, []]));
    const shift = (p.__framer__transformViewportThreshold ?? 0) * innerHeight;
    const starts: number[] = [];
    for (let a = targets.length; a >= 0; a--) {
      const key = targets[a]?.ref?.current?.el;
      const ref = key ? els.get(key) : undefined;
      if (!ref) continue;
      const c = offsetTop(ref) - 1 - (targets[a].offset ?? 0) - shift;
      const d = Math.max(c + ref.clientHeight, 0), u = starts[starts.length - 1];
      starts.push(c);
      input.unshift(Math.max(c, 0), u === undefined ? d : Math.min(d, Math.max(u - 1, 0)));
      for (const k of PROPS) out[k].unshift(Number(targets[a - 1]?.target[k] ?? 0), Number(targets[a].target[k] ?? 0));
    }
    return { input, out };
  };
  let r = ranges();
  const update = () => {
    if (!r.input.length) return;
    const to: Record<string, number> = {};
    for (const k of PROPS) if (r.out[k].length === r.input.length) to[k] = lerp(scrollY, r.input, r.out[k]);
    if (spring) animateEl(el, to, spring, "scroll"); else animateEl(el, to, { duration: 0 }, "scroll");
  };
  const resize = () => { r = ranges(); update(); };
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", resize);
  update();
  return () => { removeEventListener("scroll", update); removeEventListener("resize", resize); };
}

/** Framer text effect (runtime h_/c_): tokens animate from `effect` to identity, staggered by transition.delay after startDelay. */
function textEffect(el: HTMLElement, fx: { effect: Values; startDelay?: number; transition?: Transition; trigger?: string; threshold?: number; repeat?: boolean }) {
  const tokens = [...el.querySelectorAll<HTMLElement>('span[style*="inline-block"]')];
  if (!tokens.length) return () => {};
  const to: Values = { ...IDENTITY };
  if ("filter" in fx.effect) to.filter = "blur(0px)";
  const from: Record<string, (number | string)[]> = {};
  for (const [k, v] of Object.entries(fx.effect)) if (k in to && v !== to[k]) from[k] = [v, to[k]];
  // Same timing as motion's stagger(transition.delay, { startDelay }), one JS animation per token.
  const t = (i: number) => ({ ...opts(fx.transition), restDelta: 0.001, delay: (fx.startDelay ?? 0) + i * Number(fx.transition?.delay ?? 0) });
  const play = () => tokens.forEach((tk, i) => animateEl(tk, from, t(i)));
  if (fx.trigger !== "onInView") { play(); return () => {}; }
  return inView(el, () => {
    play();
    if (!fx.repeat) return;
    return () => tokens.forEach((tk, i) => animateEl(tk, Object.fromEntries(Object.entries(from).map(([k, [a]]) => [k, a])), t(i)));
  }, { amount: fx.threshold ?? 0 });
}

/** Framer in-view test (runtime fns _c/yc/vc): visible height / min(element height, viewport) >= threshold. */
function inViewRatio(e: IntersectionObserverEntry, threshold: number) {
  const b = e.boundingClientRect;
  if (b.height === 0) return e.isIntersecting;
  return e.isIntersecting && e.intersectionRect.height / Math.min(b.height, innerHeight) >= threshold;
}
const IO_THRESHOLDS = Array.from({ length: 100 }, (_, i) => i * 0.01);

/**
 * Framer scroll appear (runtime fn eu): values start at `enter`; entering animates to identity, leaving (ratio below
 * threshold, not fully out) animates to `exit`. Each transition waits for the previous one to finish (never interrupted).
 */
function appearEffect(el: HTMLElement, p: FxProps) {
  const enter = p.__framer__enter as Values;
  const { transition: exitT, ...exit } = (p.__framer__exit ?? enter) as Values & { transition?: Transition };
  const animT = p.__framer__animate?.transition as Transition | undefined;
  const threshold = Number(p.__framer__threshold ?? 0);
  const values = (v: Values) => Object.fromEntries(PROPS.map((k) => [k, Number(v[k] ?? IDENTITY[k])]));
  animateEl(el, values(enter), { duration: 0 }, "appear");
  let chain: Promise<unknown> = Promise.resolve(), isIn = false, once = false;
  const go = (to: Values, t: Transition | undefined) => {
    chain = chain.then(() => animateEl(el, values(to), opts(t), "appear"));
  };
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const s = inViewRatio(e, threshold);
      if (s && !isIn) {
        if (p.__framer__animateOnce && once) return;
        once = true; isIn = true; go(IDENTITY, animT);
      } else if (!s && isIn) {
        isIn = false;
        if (!p.__framer__animateOnce) go(exit, exitT ?? animT);
      }
    }
  }, { threshold: IO_THRESHOLDS });
  io.observe(el);
  return () => io.disconnect();
}

/**
 * Framer loop effect (runtime fn Bl): legs identity→loop (and back when mirror), repeatDelay between legs.
 * While active the motion values replace the element's static transform; with pauseOffscreen, leaving the viewport
 * lets the current leg finish, then stops, resets to identity and restores the static style.
 */
function loopEffect(el: HTMLElement, p: FxProps) {
  const loop = p.__framer__loop as Values;
  const t = opts(p.__framer__loopTransition);
  const mirror = p.__framer__loopRepeatType === "mirror";
  let odd = false, active = false, inside = false, ctl: AnimationPlaybackControls | null = null, leg: Promise<unknown> | null = null;
  const sleep = (s: number) => new Promise((r) => setTimeout(r, s * 1000));
  const playLeg = () => {
    const back = odd && mirror, from = back ? loop : IDENTITY, to = back ? IDENTITY : loop;
    odd = !odd;
    const kf = Object.fromEntries(PROPS.map((k) => [k, [Number(from[k] ?? IDENTITY[k]), Number(to[k] ?? from[k] ?? IDENTITY[k])]]));
    const c = animateEl(el, kf, t, "loop");
    ctl = c;
    leg = c.then(() => undefined);
    return leg;
  };
  const cycle = async () => { while (active) { await playLeg(); if (!active) break; await sleep(Number(p.__framer__loopRepeatDelay ?? 0)); } };
  const start = () => { if (active) return; active = true; void cycle(); };
  // Loop values are an FX source summed with the base style; stopping resets them to identity.
  const stop = () => { ctl?.stop(); active = false; odd = false; resetChannel(el, "loop"); };
  if (!p.__framer__loopPauseOffscreen) { start(); return stop; }
  const off = inView(el, () => {
    inside = true; start();
    return () => { inside = false; void leg?.then(() => { if (!inside) stop(); }); };
  });
  return () => { off(); stop(); };
}

export default function Effects({ appear, breakpoints, effects }: {
  appear: AppearConfig; breakpoints: { hash: string; mediaQuery: string }[]; effects: PageEffects;
}) {
  useEffect(() => {
    const running: (AnimationPlaybackControls | (() => void))[] = [];

    // 1. Load appear (Framer animator: active hash = first matching breakpoint, else "default").
    const active = breakpoints.find((b) => matchMedia(b.mediaQuery).matches)?.hash;
    for (const [id, variants] of Object.entries(appear)) {
      const v = (active ? variants[active] : undefined) ?? variants.default;
      if (!v) continue;
      const { transition, ...target } = v.animate;
      const sel = `${active ? `:not(.hidden-${active}) ` : ""}[data-framer-appear-id="${id}"]`;
      for (const el of document.querySelectorAll<HTMLElement>(sel)) {
        setBase(el, undefined);
        running.push(animateEl(el, frames(v.initial, target), opts(transition)));
      }
    }

    // 2. Scroll appear + loops (props captured per breakpoint).
    const list = effects[bp()] ?? [];
    const els = keyElements();
    for (const { cls, idx, props: p } of list) {
      const el = els.get(`${cls}#${idx}`);
      if (!el) continue;
      setBase(el, p.style); // inline SSR transform is the effect's initial state, not a base
      // __targetOpacity is its own multiplicative source in Framer's FX wrapper.
      if (typeof p.__targetOpacity === "number" && p.__targetOpacity !== 1) animateEl(el, { opacity: p.__targetOpacity }, { duration: 0 }, "target");
      if (p.__framer__styleAppearEffectEnabled && p.__framer__enter) running.push(appearEffect(el, p));
      if (p.__framer__loopEffectEnabled && p.__framer__loop) running.push(loopEffect(el, p));
      // Mount animations not already driven by the load-appear config.
      if (p.initial && p.animate && !el.hasAttribute("data-framer-appear-id")) {
        const { transition, ...to } = p.animate as Values & { transition?: Transition };
        const f = frames(p.initial, to);
        if (Object.keys(f).length) running.push(animateEl(el, f, opts(transition)));
      }
      if (p.effect?.type === "appear") running.push(textEffect(el, p.effect));
      if (p.whileHover) running.push(hover(el, p.whileHover, p.transition));
      if (p.__framer__styleTransformEffectEnabled && p.__framer__transformTrigger === "onScrollTarget")
        running.push(scrollTransform(el, p, els));
    }
    return () => running.forEach((r) => (typeof r === "function" ? r() : r.stop()));
  }, [appear, breakpoints, effects]);
  return null;
}
