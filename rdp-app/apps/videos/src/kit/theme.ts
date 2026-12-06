import type { CSSProperties } from "react";
import { Easing, interpolate } from "remotion";
import { colors, fonts, motion } from "../../../../src/design/tokens";

// Motion grammar of the site (docs/DESIGN_SYSTEM.md §3, "Personnalité de
// mouvement"): Premium / Corporate — long damped entrances with the expo-out
// signature curve, no visible overshoot, short firm feedback, a slow linear
// ambient layer. Same colours and fonts as the site.

export const C = colors;
export const F = fonts;
export const FPS = 30;

export const easeOut = Easing.bezier(...motion.easeOutExpo);
export const easeInOut = Easing.bezier(...motion.easeInOut);
const easeIn = Easing.bezier(0.7, 0, 0.84, 0);

export const sec = (seconds: number) => Math.round(seconds * FPS);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 → 1 entrance progress (expo out), starting at `from` frames. */
export function enter(frame: number, from: number, duration = sec(motion.durations.standard)) {
  return interpolate(frame, [from, from + duration], [0, 1], { ...clamp, easing: easeOut });
}

/** 1 → 0 exit progress (accelerating), starting at `from` frames. */
export function exit(frame: number, from: number, duration = sec(0.45)) {
  return interpolate(frame, [from, from + duration], [1, 0], { ...clamp, easing: easeIn });
}

/** Smooth in-out move between two values. */
export function move(frame: number, from: number, duration: number, a: number, b: number) {
  return interpolate(frame, [from, from + duration], [a, b], { ...clamp, easing: easeInOut });
}

/** Signature entrance: fade + rise, no overshoot. */
export function fadeUp(progress: number, distance = 48): CSSProperties {
  return { opacity: progress, transform: `translateY(${(1 - progress) * distance}px)` };
}

/** Stagger between items (seconds → frames), within the 0.5 s budget. */
export const stagger = (index: number, step: number = motion.stagger.card) => sec(index * step);

/**
 * Global fade so each video loops cleanly: every scene starts from the empty
 * canvas and returns to it.
 */
export function loopOpacity(frame: number, durationInFrames: number) {
  return Math.min(enter(frame, 0, sec(0.5)), exit(frame, durationInFrames - sec(0.6), sec(0.6)));
}
