// Pure simulation of the ported "Orbit Badge" lanyard (src/code-components/orbit-lanyard/engine.ts), loaded with Node type stripping.
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
  resolve(spec, ctx, next) {
    try { return next(spec, ctx); } catch (e) { if (spec.startsWith('.')) return next(spec + '.ts', ctx); throw e; }
  },
});
const E = await import('../../src/code-components/orbit-lanyard/engine.ts');
const C = await import('../../src/code-components/orbit-lanyard/config.ts');

const W = C.SEGMENTS;
const run = (s, seconds, reduced = false, t0 = 0) => {
  let now = t0;
  for (let i = 0; i < Math.round(seconds * 60); i++) { now += 1000 / 60; E.stepLanyard(s, E.frameDt(now, now - 1000 / 60), now, reduced); }
  return now;
};
const ropeLen = (s) => { let l = 0; for (let k = 0; k < W; k++) l += Math.hypot(s.pts[k * 2 + 2] - s.pts[k * 2], s.pts[k * 2 + 3] - s.pts[k * 2 + 1]); return l; };

test('creation: 17 points, anchor 36px above section, staggered start, constants', () => {
  const s = E.createLanyard(48, 300, 0.5, false, 1000, () => 0.5);
  assert.equal(s.pts.length, 34);
  assert.deepEqual([s.ax, s.ay, s.bx, s.by], [24, -300, 24, -324]); // rand .5 → no jitter; by = -L - 24
  assert.equal(s.L0, 300 - 2600 / 360);
  assert.equal(s.startAt, 1000 + (0.25 + 0.5 * 1.3) * 1000);
  assert.equal(E.restLength(10), 20);
  assert.equal(E.frameDt(1000, 0), 0.033);
  assert.equal(E.frameDt(1000, 1000), 0.001);
});

test('nothing moves before startAt', () => {
  const s = E.createLanyard(48, 300, 1, false, 0, () => 0.3);
  const before = [s.bx, s.by];
  E.stepLanyard(s, 1 / 60, 1000, false); // startAt = 1550
  assert.equal(s.started, false);
  assert.deepEqual([s.bx, s.by], before);
});

test('reduced motion: starts at rest, stays at the layout position', () => {
  const s = E.createLanyard(48, 300, 0.7, true, 0, () => 0.9);
  assert.equal(s.started, true);
  assert.deepEqual([s.bx, s.by], [24, 0]);
  run(s, 5, true);
  assert.ok(Math.abs(s.bx - 24) < 0.5 && Math.abs(s.by) < 1, `bob ${s.bx},${s.by}`);
  assert.ok(Math.abs(s.rot) < 0.5);
});

test('drop settles near rest: anchor→bob ≈ L, rope length conserved', () => {
  const s = E.createLanyard(48, 300, 0, false, 0, () => 0.1);
  run(s, 12);
  const d = Math.hypot(s.bx - s.ax, s.by - s.ay);
  // Spring rest: L0 + qc/Jc = L (sway ±26 px/s² adds < 0.1px of stretch).
  assert.ok(Math.abs(d - s.L) < 1.5, `chord ${d} vs L ${s.L}`);
  // Taut rope: segment target = chord*0.992/W, pulled towards the chord → total within ε of the chord.
  assert.ok(Math.abs(ropeLen(s) - d) / d < 0.01, `rope ${ropeLen(s)} vs chord ${d}`);
  assert.deepEqual([s.pts[0], s.pts[1]], [s.ax, s.ay]);
  assert.ok(Math.abs(s.rot) < 55);
});

test('drag follows the pointer within the soft leash, release throws with clamped velocity', () => {
  const s = E.createLanyard(48, 300, 0, false, 0, () => 0.5);
  let now = run(s, 3);
  assert.equal(E.dragStart(s, s.bx + 5, s.by + 5, now), true);
  for (let i = 0; i < 30; i++) { now += 16; E.dragMove(s, 200 + 5, 5, now); E.stepLanyard(s, 0.016, now, false); }
  const max = s.L0 * 1.06 + 28;
  const o = Math.hypot(200 - s.ax, 0 - s.ay);
  const k = o > max ? max + (o - max) * 0.12 : o;
  assert.ok(Math.abs(Math.hypot(s.bx - s.ax, s.by - s.ay) - k) < 1);
  s.drag.pvx = 1e5; s.drag.pvy = -1e5;
  E.dragEnd(s);
  assert.deepEqual([s.drag.on, s.vx, s.vy], [false, 1500, -900]);
});

test('motion transform string and rope path', () => {
  assert.equal(E.transformString(0, -4000, 0), 'translateY(-4000px)');
  assert.equal(E.transformString(0, 0, 0), 'none');
  assert.equal(E.transformString(1.5, 2, -3), 'translateX(1.5px) translateY(2px) rotate(-3deg)');
  const s = E.createLanyard(48, 300, 0, true, 0);
  const p = E.ropePath(s);
  assert.ok(p.startsWith('M24.0 -300.0 Q'));
  assert.ok(p.endsWith(' L24.0 0.0'));
  assert.equal(p.split(' Q').length - 1, W - 1);
});
