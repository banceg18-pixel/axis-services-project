// Pure logic of the ported "Break the 404" game (src/code-components/break-404/engine.ts), loaded with Node type stripping.
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// engine.ts imports "./config" without extension (bundler style): retry relative specifiers with ".ts".
registerHooks({
  resolve(spec, ctx, next) {
    try { return next(spec, ctx); } catch (e) { if (spec.startsWith('.')) return next(spec + '.ts', ctx); throw e; }
  },
});
const E = await import('../../src/code-components/break-404/engine.ts');
const C = await import('../../src/code-components/break-404/config.ts');

test('404 wall: 30 tiles, 11 armored, 3 power-ups at the source positions', () => {
  const b = E.createBricks();
  assert.equal(b.length, 30);
  assert.equal(b.filter((x) => x.kind === 'armor').length, 11);
  assert.deepEqual(b.filter((x) => ['wide', 'life', 'slow'].includes(x.kind)).map((x) => [x.kind, x.col, x.row]),
    [['wide', 1, 2], ['life', 5, 0], ['slow', 9, 2]]);
  assert.ok(b.every((x) => x.hp === (x.kind === 'armor' ? 2 : 1)));
});

test('layout at 1000×500 (desktop play area)', () => {
  const s = E.createState();
  E.layout(s, 1000, 500);
  // s = max(14, floor(min(56, (1000-72)/13, 500*.48/5.8))) = 41, gap = round(8.2) = 8
  assert.equal(s.bricks[0].s, 41);
  assert.deepEqual(s.block, { x: Math.round((1000 - (11 * 41 + 80)) / 2), y: 56, w: 531, h: 237 });
  assert.equal(s.paddle.baseW, 150);
  assert.equal(s.paddle.y, 454);
  assert.equal(s.baseSpeed, 475);
  assert.equal(s.compact, false);
});

test('scoring and storage keys', () => {
  assert.equal(E.brickPoints('base', 1), 10);
  assert.equal(E.brickPoints('armor', 3), 60);
  assert.equal(E.winBonus(30, 3), 60 * 10 + 750);
  assert.equal(E.winBonus(120, 1), 250);
  assert.equal(E.pad(42), '00042');
  assert.equal(E.fmtTime(75.9), '01:15');
  assert.equal(C.BEST_KEY, 'saro404.best');
  assert.equal(C.BADGES_KEY, 'saro404.badges');
});

test('ball/brick collision resolves along the smaller overlap', () => {
  const brick = { x: 100, y: 100, s: 40, alive: true };
  const ball = { x: 120, y: 145, vx: 0, vy: -300, r: 7 }; // hits the bottom face
  assert.equal(E.collideBrick(ball, brick), true);
  assert.equal(ball.vy, 300);
  assert.equal(ball.y, 147);
  const miss = { x: 50, y: 50, vx: 1, vy: 1, r: 7 };
  assert.equal(E.collideBrick(miss, brick), false);
});

test('stepBall: paddle bounce speeds up ×1.025 and floor costs a life', () => {
  const s = E.createState();
  E.layout(s, 1000, 500);
  Object.assign(s.ball, { stuck: false, x: 500, y: s.paddle.y - 8, vx: 0, vy: 400, speed: 400 });
  s.paddle.x = 500;
  E.stepBall(s, 0.01, { hit() {}, lost() {}, comboReset() {}, playing: () => true });
  assert.ok(s.ball.vy < 0);
  assert.ok(Math.abs(s.ball.speed - 410) < 1e-9);
  let lost = 0;
  Object.assign(s.ball, { x: 10, y: 495, vx: 0, vy: 400 });
  s.paddle.x = 900;
  E.stepBall(s, 0.033, { hit() {}, lost() { lost++; }, comboReset() {}, playing: () => true });
  assert.equal(lost, 1);
});
