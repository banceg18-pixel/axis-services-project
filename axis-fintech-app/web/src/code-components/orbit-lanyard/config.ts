// "Orbit Badge" lanyard override (Viyako, home page code override Wc). Every value is read from
// reference/framer-code/extracted/page-home.pretty.mjs ($c l.9745-9765, Wc l.9359-9744, usage l.10158-10197).
// No imports: tests/functional/orbit-lanyard.test.mjs loads this file directly with Node type stripping.

/** W: rope segments (Float32Array(34) = 17 points). */
export const SEGMENTS = 16;
/** qc: gravity (px/s²). The rope's Verlet points get qc*0.6. */
export const GRAVITY = 2600;
/** Jc: spring stiffness of the bob tether (1/s²). L0 = L - qc/Jc so the rest stretch lands the bob on its layout spot. */
export const STIFFNESS = 360;
/** Yc: spring damping along the tether (1/s). */
export const SPRING_DAMPING = 9;
/** Xc: linear air drag on the bob velocity (1/s). */
export const AIR_DRAG = 0.7;
/** Zc: the anchor sits 36px above the top of the enclosing <section>. */
export const ANCHOR_ABOVE = 36;
/** Gc: rope stroke colour (gradient stops). */
export const ROPE_COLOR = "var(--token-d3b2eb0a-828d-4d53-bafa-97f01011ac9d, #a3a3a3)";
/** Kc: colour of the 2.6px knot drawn at the bob. */
export const KNOT_COLOR = "var(--token-3f00d7d1-ee6e-4c28-a9e3-8784632eb66b, #8a8a8a)";

/** Initial motion value y before the first frame (te = ee(-4e3), non-canvas). Matches SSR "transform:translateY(-4000px)". */
export const INITIAL_Y = -4000;

/**
 * The 7 elements the override is attached to (nodeIds BaEvXXKk1, gwUEFXlY4, AHeBEWQmF, Z2u06uzQt, Fs310cOOJ,
 * IOvph42UI, jHKsp2aVo), found in src/generated/pages/index.json by their SSR style (cursor:grab + translateY(-4000px)).
 * Home page only: no other src/generated/pages/*.json contains them.
 */
export const TARGET_NAMES = ["Orbit Badge", "Logo Knot", "Logo Lift", "Logo Peaks", "Logo Pair", "Logo Bloom", "Logo Leaf"];
export const TARGET_SELECTOR = TARGET_NAMES.map((n) => `[data-framer-name="${n}"]`).join(",");
