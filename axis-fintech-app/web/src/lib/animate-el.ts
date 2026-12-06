import { animate, type AnimationPlaybackControlsWithThen } from "motion";

/**
 * JS-driven element animation, like Framer's motion values (animate(el, …) would hand transforms to WAAPI, which runs on
 * real time, not the page clock). Framer's FX wrapper (runtime fn iC) keeps one value set per effect source (appear, loop,
 * scroll transform, presence/base style) and renders their combination: x/y/rotate/skew summed, scale/opacity multiplied.
 * Each source here is a channel; `setBase` registers the element's static style values (presence source).
 */
export const ORDER: [string, (v: number) => string, number][] = [
  ["x", (v) => `translateX(${v}px)`, 0], ["y", (v) => `translateY(${v}px)`, 0], ["scale", (v) => `scale(${v})`, 1],
  ["rotate", (v) => `rotate(${v}deg)`, 0], ["rotateX", (v) => `rotateX(${v}deg)`, 0], ["rotateY", (v) => `rotateY(${v}deg)`, 0],
  ["skewX", (v) => `skewX(${v}deg)`, 0], ["skewY", (v) => `skewY(${v}deg)`, 0],
];
const TRANSFORM = new Set(ORDER.map(([k]) => k));
const MULT = new Set(["scale", "opacity"]);
type Vals = Record<string, number | string>;
const channels = new WeakMap<HTMLElement, Map<string, Vals>>();
const bases = new WeakMap<HTMLElement, Vals>();
const touchedOpacity = new WeakSet<HTMLElement>();

const FN: Record<string, string> = { translateX: "x", translateY: "y", scale: "scale", rotate: "rotate", rotateX: "rotateX", rotateY: "rotateY", skewX: "skewX", skewY: "skewY" };
/** Values of an inline transform such as "translateY(16px) scale(0.95)". */
function parseTransform(t: string) {
  const out: Vals = {};
  for (const [, fn, args] of t.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const n = args.split(",").map((a) => parseFloat(a));
    if (fn === "translate") { out.x = n[0] || 0; out.y = n[1] || 0; } else if (FN[fn]) out[FN[fn]] = n[0];
  }
  return out;
}

/** Static style values of the element (Framer passes style into the presence source). Replaces the inline-transform seed. */
export function setBase(el: HTMLElement, style: Record<string, unknown> | undefined) {
  const b: Vals = {};
  for (const k of [...TRANSFORM, "opacity"]) if (typeof style?.[k] === "number") b[k] = style[k] as number;
  bases.set(el, b);
}

function channel(el: HTMLElement, name: string) {
  let m = channels.get(el);
  if (!m) {
    m = new Map();
    channels.set(el, m);
    // No registered base: keep the SSR inline transform (e.g. a static rotate) as the base.
    if (!bases.has(el)) bases.set(el, parseTransform(el.style.transform));
  }
  let c = m.get(name);
  if (!c) m.set(name, (c = {}));
  return c;
}

export function render(el: HTMLElement) {
  // Presence = base style overridden by the "default" channel (variants, hover, load appear: absolute values);
  // the other channels are FX sources combined with it.
  const m = channels.get(el);
  const sources = [{ ...(bases.get(el) ?? {}), ...(m?.get("default") ?? {}) }, ...[...(m?.entries() ?? [])].filter(([n]) => n !== "default").map(([, v]) => v)];
  const total: Record<string, number> = {};
  for (const s of sources) for (const [k, v] of Object.entries(s)) {
    if (!TRANSFORM.has(k) && k !== "opacity") continue;
    const n = Number(v);
    total[k] = k in total ? (MULT.has(k) ? total[k] * n : total[k] + n) : n;
  }
  // Always written: when every source is back to identity the previous value must be cleared.
  el.style.transform = ORDER.filter(([k, , d]) => k in total && total[k] !== d).map(([k, f]) => f(total[k])).join(" ") || "none";
  if ("opacity" in total) touchedOpacity.add(el);
  if (touchedOpacity.has(el)) el.style.opacity = String(total.opacity ?? 1);
  // Non-composable values (colours, sizes, radii): last write wins.
  for (const s of channels.get(el)?.values() ?? []) for (const [k, v] of Object.entries(s)) if (!TRANSFORM.has(k) && k !== "opacity") (el.style as unknown as Record<string, string>)[k] = String(v);
}

/** Reset a channel to identity (e.g. a loop that stops offscreen) and re-render the combination. */
export function resetChannel(el: HTMLElement, name: string) {
  channels.get(el)?.delete(name);
  render(el);
}

export function animateEl(el: HTMLElement, kf: object, o: object = {}, name = "default") {
  const store = channel(el, name);
  for (const [k, f] of Object.entries(kf)) if (!(k in store)) store[k] = Array.isArray(f) ? f[0] : (TRANSFORM.has(k) ? (k === "scale" ? 1 : 0) : k === "opacity" ? 1 : getComputedStyle(el).getPropertyValue(k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())));
  const run = animate as unknown as (o: object, k: object, opt: object) => AnimationPlaybackControlsWithThen;
  const done = (o as { onComplete?: () => void }).onComplete;
  return run(store, kf, {
    ...o,
    onUpdate: () => render(el),
    // Springs stop within restDelta of the target; motion values in the original end exactly on it.
    onComplete: () => { for (const [k, f] of Object.entries(kf)) store[k] = Array.isArray(f) ? f[f.length - 1] : f; render(el); done?.(); },
  });
}
