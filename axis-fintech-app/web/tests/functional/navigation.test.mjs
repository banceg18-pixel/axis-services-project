// Pure logic of the Navigation (src/interactions/navigation/logic.ts), loaded with Node type stripping.
// Source: toplevel-deps.pretty.mjs l.9802-13467 (handlers) and framer.mjs `Xl` / `GS = 4` (scroll direction).
import test from 'node:test';
import assert from 'node:assert/strict';

const { V, nextVariant, view, scrollStep, relHref } = await import('../../src/interactions/navigation/logic.ts');

const cfg = { direction: 'down', target: V.compact };
function run(ys, len = 5000) {
  let s = { anchor: 0 };
  const out = [];
  for (const y of ys) {
    const r = scrollStep(s, y, len, cfg);
    s = r.state;
    if (r.emit) out.push([y, r.value ?? 'base']);
  }
  return out;
}

test('scroll: compact after >= 4 px down past the turning point, base after >= 4 px up', () => {
  assert.deepEqual(run([0, 1, 2, 3]), []); // 3 px from anchor 0
  assert.deepEqual(run([0, 2, 4]), [[4, V.compact]]);
  // The anchor is the first scroll event in the new direction (17), not the turning point (20).
  assert.deepEqual(run([0, 10, 20, 17, 14]), [[10, V.compact]]);
  assert.deepEqual(run([0, 10, 20, 17, 13]), [[10, V.compact], [13, 'base']]);
  assert.deepEqual(run([0, 10, 20, 17, 10, 30]), [[10, V.compact], [10, 'base']]); // 10→30 is a turn: anchor reset, no emit yet
  assert.deepEqual(run([0, 10, 20, 17, 10, 30, 34]), [[10, V.compact], [10, 'base'], [34, V.compact]]);
});

test('scroll: the hook only emits on value change and ignores out-of-bounds positions', () => {
  assert.deepEqual(run([0, 10, 20, 30, 40]), [[10, V.compact]]);
  assert.deepEqual(run([0, 10, -5, -20]), [[10, V.compact]]); // rubber-band above the top
  assert.deepEqual(run([0, 10, 6000, 5000], 5000), [[10, V.compact]]); // beyond scrollLength ignored
  assert.deepEqual(run([100, 96, 90]), []); // first stable direction "up" = undefined = initial value: no emit
});

test('desktop menus: hover/tap rules from the bundle', () => {
  assert.equal(nextVariant(V.desktop, 'productEnter'), V.product);
  assert.equal(nextVariant(V.desktop, 'productTap'), V.product);
  assert.equal(nextVariant(V.product, 'productTap'), V.product); // tap opens, never toggles
  assert.equal(nextVariant(V.product, 'resourcesEnter'), V.resources);
  assert.equal(nextVariant(V.resources, 'closeLinkEnter'), V.desktop); // Solutions / Pricing / Customers
  assert.equal(nextVariant(V.product, 'navLeave'), V.desktop);
  assert.equal(nextVariant(V.product, 'escape'), V.desktop);
  assert.equal(nextVariant(V.compact, 'productEnter'), V.compact); // links not rendered in compact
  assert.equal(nextVariant(V.compact, 'navEnter'), V.desktop); // compact re-expands on hover
  assert.equal(nextVariant(V.desktop, 'navEnter'), V.desktop);
  assert.equal(nextVariant(V.compact, 'navLeave'), V.desktop);
});

test('phone menu: button and drawer rows', () => {
  assert.equal(nextVariant(V.phone, 'menuTap'), V.phoneOpen);
  for (const v of [V.phoneOpen, V.phoneProduct, V.phoneResources]) assert.equal(nextVariant(v, 'menuTap'), V.phone);
  assert.equal(nextVariant(V.phoneOpen, 'productRowTap'), V.phoneProduct);
  assert.equal(nextVariant(V.phoneProduct, 'productRowTap'), V.phoneOpen);
  assert.equal(nextVariant(V.phoneResources, 'productRowTap'), V.phoneProduct);
  assert.equal(nextVariant(V.phoneOpen, 'resourcesRowTap'), V.phoneResources);
  assert.equal(nextVariant(V.phoneResources, 'resourcesRowTap'), V.phoneOpen);
  assert.equal(nextVariant(V.phoneOpen, 'navLeave'), V.phoneOpen); // phone variants re-set themselves on leave
  assert.equal(nextVariant(V.phoneProduct, 'escape'), V.phone);
  assert.equal(nextVariant(V.phone, 'productEnter'), V.phone);
});

test('view: conditional children per variant', () => {
  assert.deepEqual([view(V.desktop).links, view(V.compact).links, view(V.compact).logoFullDark], [true, false, true]);
  assert.deepEqual([view(V.product).productPanel, view(V.product).resourcesPanel, view(V.product).bottomRadius], [true, false, 32]);
  assert.deepEqual([view(V.resources).productPanel, view(V.resources).resourcesPanel, view(V.desktop).mega], [false, true, false]);
  assert.deepEqual([view(V.phoneOpen).productLinks, view(V.phoneOpen).resourceLinks, view(V.phoneOpen).rowArrows], [false, false, false]);
  assert.deepEqual([view(V.phoneProduct).productLinks, view(V.phoneProduct).resourceLinks, view(V.phoneProduct).productChevron], [true, false, 180]);
  assert.deepEqual([view(V.phoneResources).productLinks, view(V.phoneResources).resourceLinks, view(V.phoneResources).resourcesChevron], [false, true, 180]);
  assert.deepEqual([view(V.phone).productLinks, view(V.phone).resourceLinks, view(V.phone).rowArrows, view(V.phone).menuIconX], [true, true, true, false]);
});

test('relHref matches the SSR relative links', () => {
  assert.equal(relHref('/', '/pricing'), './pricing');
  assert.equal(relHref('/', '/blog/how-to-close-the-month-in-two-days'), './blog/how-to-close-the-month-in-two-days');
  assert.equal(relHref('/products/payments', '/pricing'), '../pricing');
  assert.equal(relHref('/products/payments', '/products/payouts'), './payouts');
  assert.equal(relHref('/blog/introducing-vendor-locked-cards', '/products/payouts'), '../products/payouts');
  assert.equal(relHref('/blog/introducing-vendor-locked-cards', '/blog'), '../blog');
});
