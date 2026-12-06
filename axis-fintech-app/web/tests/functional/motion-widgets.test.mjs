// Pure logic of the ported Framer ticker effect (src/interactions/motion-widgets/ticker.ts), loaded with Node type stripping.
import test from 'node:test';
import assert from 'node:assert/strict';

const T = await import('../../src/interactions/motion-widgets/ticker.ts');

const items = (w, gap, n) => Array.from({ length: n }, (_, i) => ({ start: i * (w + gap), end: i * (w + gap) + w }));

test('clone count (ag): enough sets to cover the visible length', () => {
  const b = items(200, 8, 4); // total 824
  assert.equal(T.totalLength(b), 824);
  assert.equal(T.cloneCount(1400, b, 8), 1); // 832-200=632 <1400, 1664-200=1464 >=1400 -> a=2 -> 1
  assert.equal(T.cloneCount(600, b, 8), 0);
  assert.equal(T.cloneCount(3000, b, 8), 3);
});

test('wrap matches motion and the initial rendered offset is -(total+gap+inset)', () => {
  assert.equal(T.wrap(-8, 0, 0), -8); // SSR markup has translateX(-8px) for total=0, gap=8
  assert.equal(T.renderedOffset(0, 824, 8, 0), -832);
  assert.equal(T.renderedOffset(-100, 824, 8, 0), -100);
  assert.equal(T.renderedOffset(-900, 824, 8, 0), -68);
  assert.equal(T.renderedOffset(50, 824, 8, 20), -782);
});

test('offset over time: px/s × direction × hover factor', () => {
  const row = { velocity: 22, reverse: false, hover: 0 };
  const rev = { velocity: 18, reverse: true, hover: 0 };
  assert.equal(T.velocityOf(row), 22);
  assert.equal(T.velocityOf(rev), -18);
  let o = 0;
  for (let i = 0; i < 100; i++) o = T.step(o, 10, T.velocityOf(row), 1); // 1 s
  assert.ok(Math.abs(o + 22) < 1e-9);
  assert.equal(T.step(0, 1000, -18, 1), 18); // reverse moves right
  assert.ok(Math.abs(T.step(5, 1000, 34, 0.4) - (5 - 13.6)) < 1e-9);
});

test('hover factor = h/100 (0 stops), 1 when absent; motion default transition', () => {
  assert.equal(T.hoverFactorOf({ velocity: 22, reverse: false, hover: 0 }), 0);
  assert.equal(T.hoverFactorOf({ velocity: 40, reverse: false, hover: 30 }), 0.3);
  assert.equal(T.hoverFactorOf({ velocity: 40, reverse: false }), 1);
  assert.deepEqual(T.HOVER_TRANSITION, { type: 'keyframes', ease: [0.25, 0.1, 0.35, 1], duration: 0.3 });
  assert.equal(T.step(10, 16, 36, 0), 10);
});

test('projection: items past the start edge jump one list length forward', () => {
  const b = { start: 0, end: 200 };
  assert.equal(T.projection(-832, b, 0, 1664), 1664);
  assert.equal(T.projection(-100, b, 0, 1664), 0);
  assert.equal(T.projection(-200, b, 0, 1664), 1664);
});

test('ticker table: 10 tickers with source parameters', () => {
  assert.equal(Object.keys(T.TICKERS).length, 10);
  assert.deepEqual(T.TICKERS['framer-psofc9'], { velocity: 40, reverse: false, hover: 30 });
});
