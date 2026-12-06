// Pure logic of src/interactions/controls (Node type stripping imports the .ts directly).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  gestureVariant, toggleFaq, FAQ_OPEN, FAQ_CLOSED, nextPhone, toggleSaro, scrollTargetIndex, arrowIndex, MOCK_RESET_MS,
} from '../../src/interactions/controls/logic.ts';

test('gesture variant: pressed wins, only when enabled for the base variant', () => {
  const g = { A: { hover: true, pressed: true }, B: { hover: true } };
  assert.equal(gestureVariant(g, 'A', true, true), 'A-pressed');
  assert.equal(gestureVariant(g, 'A', true, false), 'A-hover');
  assert.equal(gestureVariant(g, 'B', true, true), 'B-hover');
  assert.equal(gestureVariant(g, 'C', true, true), undefined);
});

test('FAQ items toggle independently', () => {
  const items = [FAQ_CLOSED, FAQ_CLOSED, FAQ_CLOSED];
  items[1] = toggleFaq(items[1]);
  items[2] = toggleFaq(items[2]);
  assert.deepEqual(items, [FAQ_CLOSED, FAQ_OPEN, FAQ_OPEN]);
  assert.equal(toggleFaq(toggleFaq(FAQ_OPEN)), FAQ_OPEN);
});

test('FAQ initial state in the SSR: home all closed, other pages first open', () => {
  const states = (slug) => [...fs.readFileSync(new URL(`../../src/generated/pages/${slug}.json`, import.meta.url), 'utf8')
    .matchAll(/framer-D7oQa[^"]*framer-v-(mact91|y0i40k)/g)].map((m) => m[1]);
  assert.ok(states('index').every((s) => s === 'y0i40k'));
  const p = states('pricing');
  assert.equal(p[0], 'mact91');
  assert.ok(p.slice(1, 4).every((s) => s === 'y0i40k'));
});

test('Phone Card cycles Lime > Blue > Ink > Coral > Lime, Saro toggles', () => {
  let v = 'udD8h8CuI';
  const seen = [];
  for (let i = 0; i < 4; i++) seen.push((v = nextPhone(v)));
  assert.deepEqual(seen, ['yYnb3XClN', 'nLIdiml0u', 'iHGsUgCNx', 'udD8h8CuI']);
  assert.equal(toggleSaro(toggleSaro('UQl769PHf')), 'UQl769PHf');
  assert.equal(MOCK_RESET_MS, 2400);
});

test('Feature Nav scroll target index (offset 120, threshold 0.5)', () => {
  const tops = [2000, 3000, 4000, 5000, 6000];
  const at = (y) => scrollTargetIndex(y, tops, 120, 0.5, 900);
  assert.equal(at(0), -1);
  assert.equal(at(2000 - 1 - 120 - 450 - 1), -1);
  assert.equal(at(2000 - 1 - 120 - 450), 0);
  assert.equal(at(3000 - 571), 1);
  assert.equal(at(99999), 4);
  assert.equal(scrollTargetIndex(0, [100], 120, 0.5, 900), 0); // start clamped to 0
});

test('arrow keys move focus with wrap, Home/End', () => {
  assert.equal(arrowIndex('ArrowDown', 4, 5), 0);
  assert.equal(arrowIndex('ArrowUp', 0, 5), 4);
  assert.equal(arrowIndex('End', 1, 5), 4);
  assert.equal(arrowIndex('Home', 3, 5), 0);
  assert.equal(arrowIndex('a', 3, 5), undefined);
});
