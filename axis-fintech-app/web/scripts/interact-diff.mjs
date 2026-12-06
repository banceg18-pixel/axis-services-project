// Phase 9 (differential tests): runs the SAME discovery-and-interaction sequence on the original and on the clone
// through the harness, and compares the traces. Because the algorithm is identical on both sides, any divergence in
// the trace is a behaviour difference (tabs, FAQ, pricing toggle, blog filter, mega-menus, hovers).
// Usage: node scripts/interact-diff.mjs [--widths=1440] [--max=40] [routes...]
import fs from 'node:fs';
import path from 'node:path';
import { openPage, stabilize, advance, launchBrowser, stopClone, ROOT } from './lib/harness.mjs';

const args = process.argv.slice(2);
const flag = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const widths = flag('widths', '1440').split(',').map(Number);
const MAX = +flag('max', 40);
let routes = args.filter((a) => !a.startsWith('--'));
if (!routes.length) routes = ['/', '/pricing', '/solutions', '/blog', '/products/cards', '/contact'];
const slug = (r) => (r === '/' ? 'index' : r.slice(1).replace(/\//g, '_'));

/** Candidates, in document order: what a user can click without leaving the page. */
const FIND = (max) => {
  const out = [];
  const sel = 'button,[role="button"],[role="tab"],summary,a:not([href]),[data-framer-name*="Tab" i],[data-framer-name*="Toggle" i],[data-framer-name*="Pill" i],[data-framer-name*="Question" i],[data-framer-name*="FAQ" i],[data-framer-name*="Filter" i]';
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    out.push({ i: out.length, name: el.dataset.framerName ?? null, tag: el.tagName.toLowerCase(),
      label: (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 48),
      role: el.getAttribute('role'), aria: el.getAttribute('aria-expanded') ?? el.getAttribute('aria-selected') ?? null });
    if (out.length >= max) break;
  }
  window.__cands = [...document.querySelectorAll(sel)].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width >= 4 && r.height >= 4 && el.checkVisibility({ visibilityProperty: true });
  }).slice(0, max);
  return out;
};
/** Fingerprint: ordered visible texts + the aria state of the candidates. */
const STATE = () => {
  const txt = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (!n.nodeValue?.trim()) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      return p && !p.closest('script,style,template,#svg-templates') && p.checkVisibility({ visibilityProperty: true })
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    },
  });
  for (let n = w.nextNode(); n; n = w.nextNode()) txt.push(n.nodeValue.replace(/\s+/g, ' ').trim());
  const aria = (window.__cands ?? []).map((el) => `${el.getAttribute('aria-expanded') ?? ''}/${el.getAttribute('aria-selected') ?? ''}/${el.className.match(/framer-v-[a-z0-9]+/)?.[0] ?? ''}`);
  return { n: txt.length, hash: txt.join('\u0001'), aria: aria.join(','), url: location.pathname + location.search + location.hash };
};
const HOVER = (i) => {
  const el = window.__cands?.[i]; if (!el) return null;
  const cs = getComputedStyle(el);
  return ['backgroundColor', 'color', 'borderTopColor', 'opacity', 'transform', 'boxShadow', 'textDecorationLine']
    .reduce((o, p) => (o[p] = cs[p], o), {});
};

async function trace(target, route, width) {
  const browser = await launchBrowser();
  try {
    const { ctx, page } = await openPage({ target, route, width, browser, fastHar: true });
    await stabilize(page);
    const cands = await page.evaluate(FIND, MAX);
    const steps = [{ step: 'initial', state: await page.evaluate(STATE) }];
    // 1. hover each candidate: styles before / after
    for (const c of cands) {
      const before = await page.evaluate(HOVER, c.i);
      await page.evaluate((i) => window.__cands[i].dispatchEvent(new PointerEvent('pointerenter', { bubbles: true })), c.i);
      await page.evaluate((i) => window.__cands[i].dispatchEvent(new MouseEvent('mouseenter', { bubbles: true })), c.i);
      await advance(page, 400);
      const after = await page.evaluate(HOVER, c.i);
      await page.evaluate((i) => { window.__cands[i].dispatchEvent(new PointerEvent('pointerleave', { bubbles: true })); window.__cands[i].dispatchEvent(new MouseEvent('mouseleave', { bubbles: true })); }, c.i);
      await advance(page, 400);
      steps.push({ step: `hover:${c.i}`, name: c.name, label: c.label, before, after });
    }
    // 2. click each candidate in the same order, recording the page state after each
    for (const c of cands) {
      await page.evaluate((i) => window.__cands[i]?.click(), c.i);
      await advance(page, 700);
      steps.push({ step: `click:${c.i}`, name: c.name, label: c.label, state: await page.evaluate(STATE) });
    }
    await ctx.close();
    return { route, width, target, candidates: cands, steps };
  } finally { await browser.close().catch(() => {}); }
}

const rows = [];
for (const route of routes) for (const width of widths) {
  const out = {};
  for (const target of ['original', 'clone']) {
    out[target] = await trace(target, route, width);
    const f = path.join(ROOT, `compare/interactions/${slug(route)}/${width}/${target}.json`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(out[target], null, 1));
  }
  const A = out.original, B = out.clone;
  const diffs = [];
  if (A.candidates.length !== B.candidates.length) diffs.push({ step: 'candidats', original: A.candidates.length, clone: B.candidates.length });
  A.candidates.forEach((c, i) => { const d = B.candidates[i]; if (!d || c.label !== d.label || c.name !== d.name || c.role !== d.role) diffs.push({ step: `candidat ${i}`, original: `${c.name}/${c.label}/${c.role}`, clone: d ? `${d.name}/${d.label}/${d.role}` : '—' }); });
  A.steps.forEach((s, i) => {
    const t = B.steps[i];
    if (!t) return diffs.push({ step: s.step, original: 'présent', clone: 'absent' });
    if (s.state && t.state) {
      if (s.state.hash !== t.state.hash) diffs.push({ step: s.step, name: s.name, what: 'textes', original: `${s.state.n} textes`, clone: `${t.state.n} textes` });
      if (s.state.aria !== t.state.aria) diffs.push({ step: s.step, name: s.name, what: 'état aria/variante', original: s.state.aria.slice(0, 80), clone: t.state.aria.slice(0, 80) });
      if (s.state.url !== t.state.url) diffs.push({ step: s.step, name: s.name, what: 'URL', original: s.state.url, clone: t.state.url });
    }
    if (s.after && t.after) for (const p of Object.keys(s.after)) {
      const changedA = s.before?.[p] !== s.after[p], changedB = t.before?.[p] !== t.after[p];
      if (changedA !== changedB || (changedA && s.after[p] !== t.after[p]))
        diffs.push({ step: s.step, name: s.name, what: `survol ${p}`, original: `${s.before?.[p]} → ${s.after[p]}`, clone: `${t.before?.[p]} → ${t.after[p]}` });
    }
  });
  fs.writeFileSync(path.join(ROOT, `compare/interactions/${slug(route)}/${width}/diff.json`), JSON.stringify(diffs, null, 1));
  rows.push({ route, width, candidates: A.candidates.length, steps: A.steps.length, diffs: diffs.length });
  console.log(`${route} @${width}: ${A.candidates.length} éléments, ${A.steps.length} étapes, ${diffs.length} écart(s)`);
}
await stopClone();
const md = ['# Interactions — tests différentiels', '',
  `Généré par \`scripts/interact-diff.mjs\`. Même algorithme de découverte puis d'interaction des deux côtés : survol de chaque élément cliquable, puis clic sur chacun dans l'ordre du document, avec relevé de l'empreinte de textes, de l'état aria/variante et de l'URL après chaque étape.`, '',
  '| Page | Largeur | Éléments | Étapes | Écarts | Détail |', '|---|---|---|---|---|---|'];
for (const r of rows) md.push(`| \`${r.route}\` | ${r.width} | ${r.candidates} | ${r.steps} | ${r.diffs} | [diff.json](../compare/interactions/${slug(r.route)}/${r.width}/diff.json) |`);
fs.writeFileSync(path.join(ROOT, 'compare/interactions.md'), md.join('\n') + '\n');
console.log(`→ compare/interactions.md (${rows.reduce((n, r) => n + r.diffs, 0)} écarts au total)`);
