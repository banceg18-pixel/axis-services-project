// Fast diagnosis: computed state of every keyed element, original vs clone, at the same scroll/time points.
// No screenshots (a stitched capture costs ~9 min per side); lists elements whose geometry/opacity/transform differ.
// Usage: node scripts/state-diff.mjs <route> [--width=1440] [--ys=0,900,1800|all] [--settle=1500] [--top=40]
import fs from 'node:fs';
import path from 'node:path';
import { openPage, stabilize, advance, launchBrowser, stopClone, ROOT } from './lib/harness.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const route = args.find((a) => !a.startsWith('--')) ?? '/';
const width = +opt('width', 1440), settle = +opt('settle', 1500), top = +opt('top', 40);

const COLLECT = () => {
  const hidden = (el) => { for (let h = el.closest('.ssr-variant,[class*="hidden-"]'); h; h = h.parentElement?.closest('.ssr-variant,[class*="hidden-"]') ?? null) if (getComputedStyle(h).display === 'none') return true; return false; };
  const out = {}, seen = {};
  for (const el of document.querySelectorAll('[class*="framer-"]')) {
    const cls = [...el.classList].find((c) => /^framer-[a-z0-9]+(-container)?$/i.test(c) && !c.startsWith('framer-v-'));
    if (!cls || cls === 'framer-text' || hidden(el)) continue; // framer-text: generic class, indices shift
    const r0 = el.getBoundingClientRect();
    if (r0.width === 0 && r0.height === 0) continue; // paints nothing; the clone keeps collapsed variant copies the original drops, which would shift every later index of the class
    const i = seen[cls] = (seen[cls] ?? -1) + 1;
    const r = r0, cs = getComputedStyle(el);
    out[`${cls}#${i}`] = { name: el.dataset.framerName, x: r.x, y: r.y + scrollY, w: r.width, h: r.height, o: +cs.opacity, t: cs.transform === 'matrix(1, 0, 0, 1, 0, 0)' ? 'none' : cs.transform, bg: cs.backgroundColor, f: cs.filter };
  }
  return out;
};

async function states(target, ys) {
  const browser = await launchBrowser();
  try {
    const { page } = await openPage({ target, route, width, browser });
    await stabilize(page);
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    const pts = ys === 'all' ? Array.from({ length: Math.ceil(H / 900) }, (_, i) => i * 900) : ys.split(',').map(Number);
    const res = {};
    for (const y of pts) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await advance(page, settle);
      res[y] = await page.evaluate(COLLECT);
    }
    return res;
  } finally { await browser.close(); }
}

const ys = opt('ys', '0');
const A = await states('original', ys);
const B = await states('clone', ys);
await stopClone();
const rows = [];
for (const y of Object.keys(A)) for (const [k, a] of Object.entries(A[y])) {
  const b = B[y]?.[k];
  if (!b) { rows.push({ y, k, name: a.name, issue: 'missing in clone' }); continue; }
  const d = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.w - b.w), Math.abs(a.h - b.h));
  const issues = [];
  if (d > 2) issues.push(`geom Δ${d.toFixed(1)} (${[a.x, a.y, a.w, a.h].map(Math.round)} vs ${[b.x, b.y, b.w, b.h].map(Math.round)})`);
  if (Math.abs(a.o - b.o) > 0.02) issues.push(`opacity ${a.o} vs ${b.o}`);
  if (a.t !== b.t) issues.push(`transform ${a.t} vs ${b.t}`);
  if (a.bg !== b.bg) issues.push(`bg ${a.bg} vs ${b.bg}`);
  if (a.f !== b.f) issues.push(`filter ${a.f} vs ${b.f}`);
  if (issues.length) rows.push({ y, k, name: a.name, issue: issues.join(' | '), d });
}
for (const y of Object.keys(B)) for (const k of Object.keys(B[y])) if (!A[y]?.[k]) rows.push({ y, k, name: B[y][k].name, issue: 'extra in clone' });
const s = route === '/' ? 'index' : route.slice(1).replace(/\//g, '_');
const file = path.join(ROOT, `compare/${s}/${width}/state-diff.json`);
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(rows, null, 1));
console.log(`${rows.length} differing (element, y) pairs → ${path.relative(ROOT, file)}`);
for (const r of rows.slice(0, top)) console.log(r.y, r.k, r.name ?? '', '—', r.issue);
