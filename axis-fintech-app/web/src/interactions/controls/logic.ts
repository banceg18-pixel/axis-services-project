// Pure state logic of the Framer controls (no DOM), unit-tested in tests/functional/controls.test.mjs.

export type Gestures = Record<string, { hover?: boolean; pressed?: boolean }>;

/** Framer useVariantState: pressed wins over hover, each only if enabled for the base variant. */
export function gestureVariant(gestures: Gestures, base: string, hovered: boolean, pressed: boolean) {
  const g = gestures[base];
  if (pressed && g?.pressed) return `${base}-pressed`;
  if (hovered && g?.hover) return `${base}-hover`;
  return undefined;
}

/** FAQ Item (XPKeZDViS) onTap on the Header: Open <-> Closed, every item independent. */
export const FAQ_OPEN = "ggySKBPCC";
export const FAQ_CLOSED = "mFs_prdD_";
export const toggleFaq = (v: string) => (v === FAQ_OPEN ? FAQ_CLOSED : FAQ_OPEN);

/** Phone Card tap cycle Lime -> Blue -> Ink -> Coral -> Lime. */
export const PHONE_CYCLE = ["udD8h8CuI", "yYnb3XClN", "nLIdiml0u", "iHGsUgCNx"];
export const nextPhone = (v: string) => PHONE_CYCLE[(PHONE_CYCLE.indexOf(v) + 1) % PHONE_CYCLE.length];

/** Saro Card tap: Active <-> Frozen. */
export const toggleSaro = (v: string) => (v === "gDQZgwJws" ? "UQl769PHf" : "gDQZgwJws");

/** Segmented: Option n -> First / Second / Third. */
export const SEGMENTS = ["rBT3rUKc6", "dQRaunYk2", "VVB3_RNNU"];

/** Mock Button: tap -> Done, back to Default after 2.4 s (delay restarted on each entry into Done). */
export const MOCK_DEFAULT = "EOwVil6Jb";
export const MOCK_DONE = "UdoPcam49";
export const MOCK_RESET_MS = 2400;

/**
 * Framer variant-on-scroll targets (runtime Jl + Dg + floor(interpolate)): section i starts at
 * max(top_i - 1 - offset - threshold * viewport, 0). Returns the active target index, -1 before the first
 * (base variant). Past the end of a section the index stays on it until the next one starts.
 */
export function scrollTargetIndex(scrollY: number, tops: number[], offset: number, threshold: number, viewport: number) {
  let idx = -1;
  tops.forEach((top, i) => {
    if (scrollY >= Math.max(top - 1 - offset - threshold * viewport, 0)) idx = i;
  });
  return idx;
}

/** Arrow-key focus move inside a list of n items (wraps, Home/End). Returns undefined for other keys. */
export function arrowIndex(key: string, current: number, n: number) {
  switch (key) {
    case "ArrowDown": case "ArrowRight": return (current + 1) % n;
    case "ArrowUp": case "ArrowLeft": return (current - 1 + n) % n;
    case "Home": return 0;
    case "End": return n - 1;
  }
  return undefined;
}
