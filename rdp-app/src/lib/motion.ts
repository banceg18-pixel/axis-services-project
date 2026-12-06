import type { Transition } from "framer-motion";

/** Cubic-bezier curves used by the reference site. */
export const ease = {
  /** Framer "expo out" used by every appear / text effect. */
  outExpo: [0.16, 1, 0.3, 1] as [number, number, number, number],
  /** Smooth in-out used by loops and cursor paths. */
  inOut: [0.44, 0, 0.56, 1] as [number, number, number, number],
  /** Cube swap in the "Modular Architecture" card. */
  snappy: [0.67, 0.12, 0.07, 0.98] as [number, number, number, number],
  linear: [0, 0, 1, 1] as [number, number, number, number],
};

/** Springs, named after where they are used. */
export const spring = {
  /** Section reveals (stiffness 400 / damping 80). */
  reveal: { type: "spring", stiffness: 400, damping: 80, mass: 1 } satisfies Transition,
  /** Buttons, accordion (stiffness 500 / damping 60). */
  button: { type: "spring", stiffness: 500, damping: 60, mass: 1 } satisfies Transition,
  /** Pricing tab indicator (stiffness 600 / damping 50). */
  tab: { type: "spring", stiffness: 600, damping: 50, mass: 1 } satisfies Transition,
  /** Announcement bar collapse. */
  bar: { type: "spring", stiffness: 600, damping: 50, mass: 0.1 } satisfies Transition,
  /** Framer default component spring (duration 0.4, bounce 0.2). */
  soft: { type: "spring", duration: 0.4, bounce: 0.2 } satisfies Transition,
  /** Process cards on phone (duration 0.8, bounce 0.1). */
  card: { type: "spring", duration: 0.8, bounce: 0.1 } satisfies Transition,
  /** Illustration reveal inside bento cards. */
  visual: { type: "spring", duration: 1.3, bounce: 0.1, delay: 0.2 } satisfies Transition,
};

export type RevealFrom = { opacity?: number; x?: number; y?: number; scale?: number };

/** Common appear presets. */
export const reveal = {
  fadeUp50: { opacity: 0, y: 50 } satisfies RevealFrom,
  fadeUp80: { opacity: 0, y: 80 } satisfies RevealFrom,
  fadeUp100: { opacity: 0, y: 100 } satisfies RevealFrom,
  fadeScale: { opacity: 0, scale: 0.95 } satisfies RevealFrom,
};
