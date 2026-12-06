// Pure simulation of the "Orbit Badge" lanyard, ported 1:1 from Wc (reference/framer-code/extracted/page-home.pretty.mjs
// l.9359-9744). Coordinates are local to the badge's layout box (origin = its untransformed top-left, y down):
// anchor (ax, ay) = (w/2, -L) sits 36px above the section top; the bob (bx, by) is the badge's top-centre
// (transform-origin 50% 0%), so the badge transform is translate(bx - w/2, by) rotate(rot).
// No DOM here. Imports "./config" without extension: the test registers a ".ts" resolve hook.
import { AIR_DRAG, GRAVITY, SEGMENTS as W, SPRING_DAMPING, STIFFNESS } from "./config";

export type Drag = { on: boolean; tx: number; ty: number; gx: number; gy: number; pvx: number; pvy: number; lx: number; ly: number; lt: number };
export type Lanyard = {
  w: number; L: number; L0: number; ax: number; ay: number;
  bx: number; by: number; vx: number; vy: number; rot: number; av: number;
  pts: Float32Array; prev: Float32Array;
  startAt: number; started: boolean; phase: number; drag: Drag;
};

/** Qc. */
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** L0 from d() (l.9395-9396). */
export const restLength = (L: number) => Math.max(20, L - GRAVITY / STIFFNESS);

/**
 * d() first call (l.9401-9452). L = offsetTop distance to the section + 36; centerDist = |badge centre - section centre| / section width.
 * Math.random is used twice here (bob x jitter, sway phase); `rand` is injectable for tests.
 */
export function createLanyard(w: number, L: number, centerDist: number, reduced: boolean, now: number, rand: () => number = Math.random): Lanyard {
  const d = w / 2,
    f = -L,
    p = reduced ? d : d + (rand() - 0.5) * 50,
    m = reduced ? 0 : f - 24,
    pts = new Float32Array((W + 1) * 2);
  for (let e = 0; e <= W; e++) {
    pts[e * 2] = d + ((p - d) * e) / W;
    pts[e * 2 + 1] = f + ((m - f) * e) / W;
  }
  const s: Lanyard = {
    w, L, L0: restLength(L), ax: d, ay: f, bx: p, by: m, vx: 0, vy: 0, rot: 0, av: 0,
    pts, prev: pts.slice(),
    startAt: now + (reduced ? 0 : (0.25 + centerDist * 1.3) * 1e3),
    started: reduced,
    phase: rand() * Math.PI * 2,
    drag: { on: false, tx: 0, ty: 0, gx: 0, gy: 0, pvx: 0, pvy: 0, lx: 0, ly: 0, lt: 0 },
  };
  // Reduced motion: rope hangs straight down to the bob, already at rest. prev keeps the pre-overwrite copy (as in the source).
  if (reduced) for (let e = 0; e <= W; e++) pts[e * 2 + 1] = f + (L * e) / W;
  return s;
}

/** d() on later calls (ResizeObserver, l.9397-9400): geometry only, the motion state is kept. */
export function resizeLanyard(s: Lanyard, w: number, L: number) {
  s.w = w; s.L = L; s.L0 = restLength(L); s.ax = w / 2; s.ay = -L;
}

/** _ (l.9578-9583): frame dt in seconds, clamped to [1ms, 33ms]. */
export const frameDt = (now: number, last: number) => Math.min(0.033, Math.max(0.001, (now - last) / 1e3));

/** ee (l.9480-9577), minus the final render h(e). `now` in ms (performance.now / rAF time). */
export function stepLanyard(e: Lanyard, t: number, now: number, reduced: boolean) {
  if (!e.started) {
    if (now < e.startAt) return;
    e.started = true;
  }
  const time = now / 1e3;
  if (e.drag.on) {
    let n = e.drag.tx, r = e.drag.ty;
    const i = n - e.ax, a = r - e.ay, o = Math.hypot(i, a) || 1, s = e.L0 * 1.06 + 28;
    if (o > s) {
      const k = s + (o - s) * 0.12;
      n = e.ax + (i / o) * k;
      r = e.ay + (a / o) * k;
    }
    const c = e.bx + (n - e.bx) * 0.45, l = e.by + (r - e.by) * 0.45;
    e.vx = (c - e.bx) / t; e.vy = (l - e.by) / t; e.bx = c; e.by = l;
  } else {
    const r = t / 4;
    for (let step = 0; step < 4; step++) {
      let fx = reduced ? 0 : Math.sin(time * 0.8 + e.phase) * 26, fy = GRAVITY;
      const o = e.bx - e.ax, s = e.by - e.ay, c = Math.hypot(o, s) || 1, l = o / c, u = s / c;
      if (c > e.L0) {
        const n = c - e.L0, vr = e.vx * l + e.vy * u;
        fx -= STIFFNESS * n * l + SPRING_DAMPING * vr * l;
        fy -= STIFFNESS * n * u + SPRING_DAMPING * vr * u;
      }
      e.vx = (e.vx + fx * r) * (1 - AIR_DRAG * r);
      e.vy = (e.vy + fy * r) * (1 - AIR_DRAG * r);
      e.bx += e.vx * r;
      e.by += e.vy * r;
      const d = e.bx - e.ax, f = e.by - e.ay, p = Math.hypot(d, f) || 1, m = e.L0 * 1.2 + 40;
      if (p > m) {
        e.bx = e.ax + (d / p) * m;
        e.by = e.ay + (f / p) * m;
        const vo = (e.vx * d + e.vy * f) / p;
        if (vo > 0) { e.vx -= (1.4 * vo * d) / p; e.vy -= (1.4 * vo * f) / p; }
      }
    }
  }
  // Rope: Verlet on the inner points (0.96 velocity retention, gravity qc*0.6), ends pinned to anchor and bob.
  const a = e.pts, o = e.prev;
  a[0] = e.ax; a[1] = e.ay; a[W * 2] = e.bx; a[W * 2 + 1] = e.by;
  for (let k = 1; k < W; k++) {
    const n = k * 2, r = (a[n] - o[n]) * 0.96, i = (a[n + 1] - o[n + 1]) * 0.96;
    o[n] = a[n]; o[n + 1] = a[n + 1];
    a[n] += r;
    a[n + 1] += i + GRAVITY * 0.6 * t * t;
  }
  const s = Math.hypot(e.bx - e.ax, e.by - e.ay),
    c = (s >= e.L0 ? s * 0.992 : e.L0) / W,
    l = (k: number) => {
      const i0 = k * 2, i1 = i0 + 2, r = a[i1] - a[i0], i = a[i1 + 1] - a[i0 + 1], len = Math.hypot(r, i) || 1, q = (len - c) / len,
        w0 = k === 0 ? 0 : k + 1 === W ? 1 : 0.5,
        w1 = k + 1 === W ? 0 : k === 0 ? 1 : 0.5;
      a[i0] += r * q * w0; a[i0 + 1] += i * q * w0;
      a[i1] -= r * q * w1; a[i1 + 1] -= i * q * w1;
    };
  for (let it = 0; it < 12; it++) {
    for (let k = 0; k < W; k++) l(k);
    for (let k = W - 1; k >= 0; k--) l(k);
  }
  // Taut rope: pull the inner points towards the straight anchor→bob line.
  if (s >= e.L0) {
    const tt = Math.min(1, (s - e.L0) / 8) * 0.3;
    for (let n = 1; n < W; n++) {
      const r = n / W;
      a[n * 2] += (e.ax + (e.bx - e.ax) * r - a[n * 2]) * tt;
      a[n * 2 + 1] += (e.ay + (e.by - e.ay) * r - a[n * 2 + 1]) * tt;
    }
  }
  // Badge angle: blend of last rope segment (point 14 → bob) and the anchor→bob chord, plus a velocity lean; spring-damped.
  const ux = a[(W - 2) * 2], uy = a[(W - 2) * 2 + 1],
    f = -Math.atan2(e.bx - ux, Math.max(4, e.by - uy)),
    p = -Math.atan2(e.bx - e.ax, Math.max(4, e.by - e.ay));
  let m = ((f * 0.45 + p * 0.55) * 180) / Math.PI;
  m += clamp(-e.vx * 0.004, -10, 10);
  m = clamp(m, -55, 55);
  e.av += ((m - e.rot) * 110 - e.av * 13) * t;
  e.rot = clamp(e.rot + e.av * t, -70, 70);
}

/** h (l.9453-9479): the SVG path, quadratic curves through rope midpoints, ending with a line to the bob. */
export function ropePath(e: Lanyard) {
  const t = e.pts;
  let n = `M${t[0].toFixed(1)} ${t[1].toFixed(1)}`;
  for (let k = 1; k < W; k++) {
    const r = (t[k * 2] + t[k * 2 + 2]) / 2, i = (t[k * 2 + 1] + t[k * 2 + 3]) / 2;
    n += ` Q${t[k * 2].toFixed(1)} ${t[k * 2 + 1].toFixed(1)} ${r.toFixed(1)} ${i.toFixed(1)}`;
  }
  return n + ` L${e.bx.toFixed(1)} ${e.by.toFixed(1)}`;
}

/** Motion values set by h: x = bx - w/2, y = by, rotate = rot. */
export const motionValues = (e: Lanyard) => ({ x: e.bx - e.w / 2, y: e.by, rotate: e.rot });

/** motion's transform string for {x, y, rotate}: default (0) components are dropped, all-default gives "none". */
export function transformString(x: number, y: number, rotate: number) {
  let s = "";
  if (x !== 0) s += `translateX(${x}px) `;
  if (y !== 0) s += `translateY(${y}px) `;
  if (rotate !== 0) s += `rotate(${rotate}deg) `;
  return s.trim() || "none";
}

/** re (l.9609-9633): pointer (px, py) in badge-local coords. Returns false when the drop has not started (ignored). */
export function dragStart(e: Lanyard, px: number, py: number, now: number) {
  if (!e.started) return false;
  e.drag = { on: true, gx: px - e.bx, gy: py - e.by, tx: e.bx, ty: e.by, pvx: 0, pvy: 0, lx: px, ly: py, lt: now };
  return true;
}

/** S (l.9634-9650): exponential smoothing of the pointer velocity, dt floored at 8ms. */
export function dragMove(e: Lanyard, px: number, py: number, now: number) {
  const d = e.drag;
  if (!d.on) return;
  const s = Math.max(8, now - d.lt) / 1e3;
  d.pvx = d.pvx * 0.4 + ((px - d.lx) / s) * 0.6;
  d.pvy = d.pvy * 0.4 + ((py - d.ly) / s) * 0.6;
  d.lx = px; d.ly = py; d.lt = now;
  d.tx = px - d.gx; d.ty = py - d.gy;
}

/** C (l.9651-9665): throw with 60% of the pointer velocity, clamped. */
export function dragEnd(e: Lanyard) {
  e.drag.on = false;
  e.vx = clamp(e.drag.pvx * 0.6, -1500, 1500);
  e.vy = clamp(e.drag.pvy * 0.6, -900, 1500);
}
