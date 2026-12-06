import { animateEl } from "@/lib/animate-el";
// Variant engine for the static Framer markup: same framer-v-* / hover / pressed classes as Framer's
// useVariantState, motion values from the bundle variant tables (specs.ts) and layout animations as FLIP
// (measure, change classes, measure, animate the difference) with the transition of the element's MotionConfig.
import { animate, motionValue, type AnimationOptions, type AnimationPlaybackControls } from "motion";
import { SPECS, TRANSITIONS, type Spec, type SpecName, type Transition, type Vals } from "./specs";
import { gestureVariant } from "./logic";

export type Inst = {
  spec: Spec;
  root: HTMLElement;
  base: string;
  hovered: boolean;
  pressed: boolean;
  rest: Map<Element, Vals>;
};

export const instances = new WeakMap<Element, Inst>();
const owned = new WeakSet<Element>(); // elements whose inline transform motion manages
const layoutAnims = new WeakMap<Element, AnimationPlaybackControls[]>();
const varAnims = new WeakMap<Element, Map<string, AnimationPlaybackControls>>();
const origSize =new WeakMap<HTMLElement, { width: string; height: string }>();
const TRANSFORM = new Set(["x", "y", "rotate", "scale", "scaleX", "scaleY"]);

export function motionOpts(t: Transition | undefined, instant = false): AnimationOptions {
  if (instant || !t) return { duration: 0 };
  const { type, ...rest } = t;
  return (type === "spring" ? { type: "spring", ...rest } : rest) as AnimationOptions;
}

/** Resolve var(--x, fallback) against the element (motion cannot interpolate var() strings). */
function resolve(el: Element, v: string | number): string | number {
  if (typeof v !== "string") return v;
  const m = /^var\((--[\w-]+)(?:,\s*(.+))?\)$/.exec(v.trim());
  if (!m) return v;
  return getComputedStyle(el).getPropertyValue(m[1]).trim() || (m[2] ? resolve(el, m[2]) : v);
}
const kebab = (k: string) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

/** Animate motion values, CSS custom properties included (interpolated from their current computed value). */
export function animateVals(el: Element, vals: Vals, t: Transition | undefined, instant = false) {
  const o = motionOpts(t, instant);
  const plain: Record<string, string | number> = {};
  for (const [k, raw] of Object.entries(vals)) {
    const to = resolve(el, raw);
    if (!k.startsWith("--")) { plain[k] = to; continue; }
    const from = getComputedStyle(el).getPropertyValue(k).trim();
    const style = (el as HTMLElement).style;
    if (instant || !from || typeof to === "number") { varAnims.get(el)?.get(k)?.stop(); style.setProperty(k, String(to)); continue; }
    if (from === to) continue;
    const running = varAnims.get(el) ?? new Map<string, AnimationPlaybackControls>();
    varAnims.set(el, running);
    running.get(k)?.stop();
    const mv = motionValue(from);
    mv.on("change", (v) => style.setProperty(k, String(v)));
    running.set(k, animate(mv, String(to), o as never)); // same transition object; typed for elements, valid for values
  }
  if (Object.keys(plain).length) {
    if (Object.keys(plain).some((k) => TRANSFORM.has(k))) owned.add(el);
    animateEl(el as HTMLElement, plain, o);
  }
}

const sel = (cls: string) => "." + cls;

/** Elements of this instance (root included), skipping nested registered component instances and text runs. */
function own(inst: Inst, selector: string) {
  const out: Element[] = inst.root.matches(selector) ? [inst.root] : [];
  for (const el of inst.root.querySelectorAll(selector)) {
    let nested = false;
    for (let p = el.parentElement; p && p !== inst.root; p = p.parentElement) if (instances.has(p)) { nested = true; break; }
    if (!nested && !el.classList.contains("framer-text")) out.push(el);
  }
  return out;
}

/** MotionConfig transition of an element = closest ancestor-or-self listed in spec.t. */
function transitionOf(inst: Inst, el: Element): Transition | undefined {
  for (let p: Element | null = el; p; p = p === inst.root ? null : p.parentElement)
    for (const c of p.classList) if (c in inst.spec.t) return TRANSITIONS[inst.spec.t[c]];
  return TRANSITIONS[inst.spec.t[inst.spec.root]];
}

export function variantOf(spec: Spec, root: Element) {
  for (const [id, cls] of Object.entries(spec.classes)) if (root.classList.contains(cls)) return id;
  return spec.def;
}

function targetOf(inst: Inst, el: Element, part: Spec["parts"][number]) {
  const g = gestureVariant(inst.spec.gestures, inst.base, inst.hovered, inst.pressed);
  const keys = new Set(Object.values(part.v).flatMap(Object.keys));
  const merged: Vals = { ...inst.rest.get(el), ...part.def, ...part.v[inst.base], ...(g ? part.v[g] : undefined) };
  return Object.fromEntries(Object.entries(merged).filter(([k]) => keys.has(k)));
}

export function register(name: SpecName, root: HTMLElement): Inst {
  const spec: Spec = SPECS[name];
  const inst: Inst = { spec, root, base: variantOf(spec, root), hovered: false, pressed: false, rest: new Map() };
  instances.set(root, inst);
  // Values not set by the bundle's style (props such as the Mock Button colour): current SSR value.
  for (const part of spec.parts) for (const el of own(inst, sel(part.cls))) {
    const rest: Vals = {};
    const cs = getComputedStyle(el);
    for (const k of new Set(Object.values(part.v).flatMap(Object.keys))) {
      if (k in part.def) continue;
      if (TRANSFORM.has(k)) rest[k] = k.startsWith("scale") ? 1 : 0;
      else rest[k] = k.startsWith("--") ? cs.getPropertyValue(k).trim() : cs.getPropertyValue(kebab(k));
    }
    inst.rest.set(el, rest);
    // Seed motion with the current transform so later animations keep it (the SSR inline transform).
    const t = targetOf(inst, el, part);
    const tf = Object.fromEntries(Object.entries(t).filter(([k]) => TRANSFORM.has(k)));
    if (Object.keys(tf).length) animateVals(el, tf, undefined, true);
  }
  return inst;
}

/** Box of an element in viewport coordinates without its own scale/rotation (center-based). */
function box(el: Element) {
  const r = el.getBoundingClientRect();
  const w = el instanceof HTMLElement ? el.offsetWidth : r.width;
  const h = el instanceof HTMLElement ? el.offsetHeight : r.height;
  return { x: r.left + r.width / 2 - w / 2, y: r.top + r.height / 2 - h / 2, w, h };
}

/** Layout animation of every element of the instance across `mutate` (Framer projection, as FLIP). */
function flip(inst: Inst, mutate: () => void, instant: boolean) {
  const els = own(inst, '[class*="framer-"]');
  const flippable = (el: Element) => owned.has(el) || getComputedStyle(el).transform === "none";
  const before = new Map(els.map((el) => [el, box(el)]));
  for (const el of els) {
    layoutAnims.get(el)?.forEach((a) => a.stop());
    layoutAnims.delete(el);
    if (owned.has(el)) animateEl(el as HTMLElement, { x: 0, y: 0 }, { duration: 0 }).complete();
    const o = el instanceof HTMLElement ? origSize.get(el) : undefined;
    if (o && el instanceof HTMLElement) { el.style.width = o.width; el.style.height = o.height; }
  }
  mutate();
  if (instant) return;
  const shift = new Map<Element, { x: number; y: number }>();
  for (const el of els) {
    if (!el.isConnected) continue; // removed by the variant (e.g. Mock Button label)
    const b = before.get(el)!, a = box(el);
    let ax = 0, ay = 0; // shift already applied by animated ancestors
    for (let p = el.parentElement; p; p = p === inst.root ? null : p.parentElement) {
      const s = shift.get(p);
      if (s) { ax += s.x; ay += s.y; }
    }
    const dx = el === inst.root ? 0 : b.x - a.x - ax, dy = el === inst.root ? 0 : b.y - a.y - ay;
    const t = motionOpts(transitionOf(inst, el));
    const anims: AnimationPlaybackControls[] = [];
    if ((Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) && flippable(el)) {
      shift.set(el, { x: dx, y: dy });
      owned.add(el);
      anims.push(animateEl(el as HTMLElement, { x: [dx, 0], y: [dy, 0] }, t));
    }
    if (el instanceof HTMLElement && (Math.abs(b.w - a.w) > 0.5 || Math.abs(b.h - a.h) > 0.5)) {
      if (!origSize.has(el)) origSize.set(el, { width: el.style.width, height: el.style.height });
      const o = origSize.get(el)!;
      const size: Record<string, string[]> = {};
      if (Math.abs(b.w - a.w) > 0.5) size.width = [b.w + "px", a.w + "px"];
      if (Math.abs(b.h - a.h) > 0.5) size.height = [b.h + "px", a.h + "px"];
      const anim = animateEl(el, size, t);
      anim.then(() => { if (layoutAnims.get(el)?.includes(anim)) { el.style.width = o.width; el.style.height = o.height; } });
      anims.push(anim);
    }
    if (anims.length) layoutAnims.set(el, anims);
  }
}

/** Apply inst.base / gesture state: classes and name like Framer, motion values, layout animation. */
export function apply(inst: Inst, instant = false, extra?: () => void) {
  const { spec, root } = inst;
  const g = gestureVariant(spec.gestures, inst.base, inst.hovered, inst.pressed);
  flip(inst, () => {
    for (const cls of Object.values(spec.classes)) root.classList.toggle(cls, cls === spec.classes[inst.base]);
    root.classList.toggle("hover", g?.endsWith("-hover") ?? false);
    root.classList.toggle("pressed", g?.endsWith("-pressed") ?? false);
    const name = spec.names[inst.base];
    if (g) root.removeAttribute("data-framer-name");
    else if (name) root.setAttribute("data-framer-name", name);
    extra?.(); // children that only exist in some variants (rendered synchronously)
  }, instant);
  for (const part of spec.parts) for (const el of own(inst, sel(part.cls)))
    animateVals(el, targetOf(inst, el, part), transitionOf(inst, el), instant);
}

export function setVariant(inst: Inst, v: string, extra?: () => void) {
  if (inst.base === v) return;
  inst.base = v;
  apply(inst, false, extra);
}

/** Hover (mouse/pen only, like motion) and pressed gestures. Returns cleanup. */
export function bindGestures(inst: Inst) {
  const { root } = inst;
  const enter = (e: PointerEvent) => { if (e.pointerType === "touch") return; inst.hovered = true; inst.base = variantOf(inst.spec, root); apply(inst); };
  const leave = (e: PointerEvent) => { if (e.pointerType === "touch") return; inst.hovered = false; apply(inst); };
  const up = () => { removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (inst.pressed) { inst.pressed = false; apply(inst); } };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    inst.base = variantOf(inst.spec, root);
    if (!inst.spec.gestures[inst.base]?.pressed) return;
    inst.pressed = true; apply(inst);
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  root.addEventListener("pointerenter", enter);
  root.addEventListener("pointerleave", leave);
  root.addEventListener("pointerdown", down);
  return () => {
    root.removeEventListener("pointerenter", enter);
    root.removeEventListener("pointerleave", leave);
    root.removeEventListener("pointerdown", down);
    up();
  };
}

/** Tap = click, or Enter / Space on the focused element (Framer tap targets carry tabindex=0). */
export function onTap(el: HTMLElement, fn: (e: Event) => void) {
  const key = (e: KeyboardEvent) => { if (e.target === el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); fn(e); } };
  el.addEventListener("click", fn);
  el.addEventListener("keydown", key);
  return () => { el.removeEventListener("click", fn); el.removeEventListener("keydown", key); };
}
