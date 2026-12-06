// Pure logic of src/interactions/selectors.tsx: URL serialisation (Framer useQueryParam + history), filter selection on
// the pre-rendered grids, Growth prices, form reducer, submitForm without endpoint. Node >= 22.18 strips TS types.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  readBool, boolParam, readParam, writeParam, historyStep, allActive, sameText, visibleItems, growthPlan, formReducer, submitVariant,
} from '../../src/interactions/selectors/logic.ts';
import { submitForm, SIMULATED_DELAY_MS } from '../../src/lib/submitForm.ts';

const page = (slug) => JSON.parse(fs.readFileSync(new URL(`../../src/generated/pages/${slug}.json`, import.meta.url), 'utf8')).body;
const find = (nodes, pred) => { for (const n of nodes) { if (typeof n === 'string') continue; if (pred(n)) return n; const r = find(n.c ?? [], pred); if (r) return r; } };
const text = (n) => (typeof n === 'string' ? n : (n.c ?? []).map(text).join(''));
const hasClass = (c) => (n) => (n.a?.class ?? '').split(' ').includes(c);
/** Grid items (slug, label) in DOM order, as the clone reads them. */
function grid(slug, gridCls, labelCls) {
  const g = find(page(slug), hasClass(gridCls));
  return g.c.filter((c) => c.a?.['data-framer-name'] === 'Item').map((i) => ({ href: i.a.href, label: text(find(i.c, hasClass(labelCls))).trim() }));
}
const select = (items, value) => { const v = visibleItems(items.map((i) => i.label), value); return items.filter((_, i) => v[i]).map((i) => i.href.split('/').pop()); };

test('pricing: yearly param (Monthly → ?yearly=no, Yearly → removed)', () => {
  assert.equal(readBool('', 'yearly', true), true);
  assert.equal(readBool('?yearly=no', 'yearly', true), false);
  assert.equal(readBool('?yearly=yes', 'yearly', true), true);
  assert.equal(readBool('?yearly=foo', 'yearly', true), true);
  assert.equal(writeParam('', 'yearly', boolParam(false, true)), 'yearly=no');
  assert.equal(writeParam('yearly=no', 'yearly', boolParam(true, true)), '');
  assert.equal(writeParam('a=1&yearly=no&b=2', 'yearly', 'yes'), 'a=1&yearly=yes&b=2');
  assert.deepEqual(growthPlan(true), { price: '$15', note: 'Billed yearly · save $36 per user' });
  assert.deepEqual(growthPlan(false), { price: '$18', note: 'Billed monthly · switch to yearly to save 20%' });
});

test('history: first change pushes with anchor, back to anchor pushes and clears, else replace', () => {
  assert.deepEqual(historyStep('', 'yearly=no', undefined), { method: 'push', anchor: '' });
  assert.deepEqual(historyStep('yearly=no', '', ''), { method: 'push', anchor: undefined });
  assert.deepEqual(historyStep('category=Guides', 'category=Finance+101', ''), { method: 'replace', anchor: '' });
  assert.deepEqual(historyStep('', '', undefined), { method: 'replace', anchor: undefined });
});

test('filters: All removes the param, pills compare case-insensitively', () => {
  assert.equal(writeParam('category=Guides', 'category', undefined), '');
  assert.equal(writeParam('', 'category', 'Product updates'), 'category=Product+updates');
  assert.equal(readParam('?category=Product+updates', 'category'), 'Product updates');
  assert.equal(readParam('', 'category'), undefined);
  assert.equal(allActive(undefined), true);
  assert.equal(allActive(''), true);
  assert.equal(allActive('Guides'), false);
  assert.equal(sameText('guides', 'Guides'), true);
});

test('blog grid: articles per category, DOM order', () => {
  const items = grid('blog', 'framer-wj9v32', 'framer-10xsca');
  assert.equal(items.length, 13);
  assert.equal(select(items, undefined).length, 13);
  assert.deepEqual(select(items, 'Guides'), ['how-to-close-the-month-in-two-days', 'a-finance-stack-for-your-first-50-hires']);
  assert.deepEqual(select(items, 'Product updates'), ['saro-ai-now-answers-questions-in-team-chat', 'introducing-vendor-locked-cards']);
  assert.deepEqual(select(items, 'Finance 101'), ['the-real-cost-of-a-cross-border-wire', 'treasury-101-where-startups-should-keep-idle-cash']);
  assert.deepEqual(select(items, 'Customer stories'), [
    'how-orbit-freight-pays-drivers-in-14-countries', 'how-lumen-studio-closes-the-month-in-two-days', 'how-halcyon-labs-replaced-three-spreadsheets',
    'how-kiln-made-approvals-four-times-faster', 'how-mosaic-ai-answers-board-questions-in-seconds', 'how-tidewater-pays-vendors-at-the-real-exchange-rate',
    'how-parallel-goods-gave-every-buyer-a-card',
  ]);
  assert.deepEqual(select(items, ''), []);
  assert.deepEqual(select(items, 'Nope'), []);
});

test('solutions grid: one case study per industry', () => {
  const items = grid('solutions', 'framer-dtm11g', 'framer-1gtyo84');
  assert.equal(items.length, 6);
  const expect = { Logistics: 'ferro-logistics', SaaS: 'lattice-cloud', 'E-commerce': 'oddly-goods', Agencies: 'studio-halden', Healthcare: 'verde-health', Marketplaces: 'bazaar-lane' };
  for (const [industry, slug] of Object.entries(expect)) {
    const got = select(items, industry);
    assert.equal(got.length, 1, industry);
    assert.match(got[0], new RegExp(slug));
  }
});

test('forms: reducer and Submit Button variant', () => {
  assert.equal(formReducer('incomplete', 'complete'), 'complete');
  assert.equal(formReducer('complete', 'submit'), 'pending');
  assert.equal(formReducer('pending', 'success'), 'success');
  assert.equal(formReducer('error', 'complete'), 'error');
  assert.equal(submitVariant('pending'), 'Pending');
  assert.equal(submitVariant('success'), 'Success');
  assert.equal(submitVariant('error'), 'Default');
});

test('submitForm without endpoint: simulated success, no network', async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('network used'); };
  try {
    const t = Date.now();
    await submitForm({ form: 'Brief Form', fields: { Email: 'a@b.co' } }, undefined);
    assert.ok(Date.now() - t >= SIMULATED_DELAY_MS - 20);
    await assert.rejects(submitForm({ form: 'x', fields: {} }, 'https://api.framer.com/forms/v1/forms/x/submit'));
  } finally {
    globalThis.fetch = realFetch;
  }
});
