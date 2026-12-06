// Damping rate of the ported Smooth Scroll must match the original formula (intensity 40 on the site).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('smooth scroll rate formula', () => {
  const src = fs.readFileSync(new URL('../../src/code-components/smooth-scroll/engine.ts', import.meta.url), 'utf8');
  assert.match(src, /\(t <= 0\.5 \? 0\.22 \+ t \* 2 \* -0\.12 : 0\.1 \+ -0\.07 \* \(\(t - 0\.5\) \* 2\)\) \* 60/);
  const rate = (i) => { const t = Math.min(Math.max(i, 0), 100) / 100; return (t <= 0.5 ? 0.22 + t * 2 * -0.12 : 0.1 + -0.07 * ((t - 0.5) * 2)) * 60; };
  assert.ok(Math.abs(rate(40) - 7.44) < 1e-9);
  assert.match(fs.readFileSync(new URL('../../src/code-components/smooth-scroll/config.ts', import.meta.url), 'utf8'), /intensity: 40/);
});
