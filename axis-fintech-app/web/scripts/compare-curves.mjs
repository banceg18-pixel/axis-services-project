// Phase 5: triggers the same animation on the original and on the clone through the harness, samples both at the
// same instants (load appear) or the same scroll positions (scroll effects), and compares start, end and amplitude.
// Usage: node scripts/compare-curves.mjs [--widths=1440] [--mode=load|scroll|both] [--ms=2500] [routes...]
import fs from 'node:fs';
import path from 'node:path';
import { openPage, advance, launchBrowser, stopClone, stabilize, ROOT, FRAME } from './lib/harness.mjs';

const args = process.argv.slice(2);
const flag = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const widths = flag('widths', '1440').split(',').map(Number);
const mode = flag('mode', 'both');
const MS = +flag('ms', 2500);
let routes = args.filter((a) => !a.startsWith('--'));
if (!routes.length) routes = ['/'];
const slug = (r) => (r === '/' ? 'index' : r.slice(1).replace(/\//g, '_'));
const PROPS = ['opacity', 'x', 'y', 'scale', 'rotate'];
const TOL = { ratio: 0.03, frames: 1 };

/** Decompose a computed transform matrix into the channels Framer animates. */
const DECOMPOSE = (m) => {
  if (!m || m === 'none') return { x: 0, y: 0, scale: 1, rotate: 0 };
  const n = m.match(/matrix(3d)?\(([^)]+)\)/);
  if (!n) return { x: 0, y: 0, scale: 1, rotate: 0 };
  const v = n[2].split(',').map(Number);
  const [a, b, , , e, f] = n[1] ? [v[0], v[1], 0, 0, v[12], v[13]] : v;
  return { x: e, y: f, scale: Math.hypot(a, b), rotate: (Math.atan2(b, a) * 180) / Math.PI };
};

/** Frame-by-frame sample of the given selectors (load appear). */
async function sampleLoad(page, sels, ms) {
  const out = [];
  for (let t = 0; t <= ms; t += FRAME) {
    out.push(await page.evaluate((ss) => ss.map((s) => {
      const el = document.querySelector(s); if (!el) return null;
      const cs = getComputedStyle(el); return { o: +cs.opacity, t: cs.transform };
    }), sels));
    await page.clock.runFor(FRAME);
  }
  return out;
}

/** Step-by-step sample of the given selectors along the page (scroll effects). */
async function sampleScroll(page, sels, step = 300) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const out = [];
  for (let y = 0; y <= h; y += step) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await advance(page, 400);
    out.push(await page.evaluate((ss) => ss.map((s) => {
      const el = document.querySelector(s); if (!el) return null;
      const cs = getComputedStyle(el); return { o: +cs.opacity, t: cs.transform };
    }), sels));
  }
  return out;
}

const series = (frames, i, prop) => frames.map((f) => {
  const v = f[i]; if (!v) return null;
  return prop === 'opacity' ? v.o : DECOMPOSE(v.t)[prop];
}).filter((v) => v !== null);

/** start = first index that moved by >2 % of the amplitude, end = first index within 2 % of the last value. */
function bounds(s) {
  const lo = Math.min(...s), hi = Math.max(...s), amp = hi - lo;
  if (amp < 1e-6) return { amp: 0, start: 0, end: 0 };
  const eps = amp * 0.02;
  let start = 0; while (start < s.length - 1 && Math.abs(s[start] - s[0]) <= eps) start++;
  let end = s.length - 1; while (end > 0 && Math.abs(s[end - 1] - s.at(-1)) <= eps) end--;
  return { amp, start, end };
}

const rows = [];
for (const route of routes) for (const width of widths) {
  const page = JSON.parse(fs.readFileSync(path.join(ROOT, `src/generated/pages/${slug(route)}.json`), 'utf8'));
  const ids = Object.keys(page.appear ?? {});
  const loadSels = ids.map((id) => `[data-framer-appear-id="${id}"]`);
  const fxFile = path.join(ROOT, `reference/framer/effects/${slug(route)}.json`);
  const fx = fs.existsSync(fxFile) ? JSON.parse(fs.readFileSync(fxFile, 'utf8')) : {};
  const scrollSels = [...new Set((fx.desktop ?? []).filter((e) => e.props?.__framer__styleAppearEffectEnabled || e.props?.__framer__loopEffectEnabled)
    .map((e) => `.${e.cls}`))].slice(0, 60);

  const data = {};
  for (const target of ['original', 'clone']) {
    const browser = await launchBrowser();
    try {
      if (mode !== 'scroll') {
        const { ctx, page: p } = await openPage({ target, route, width, browser, fastHar: true });
        data[`${target}:load`] = await sampleLoad(p, loadSels, MS);
        await ctx.close();
      }
      if (mode !== 'load' && scrollSels.length) {
        const { ctx, page: p } = await openPage({ target, route, width, browser, fastHar: true });
        await stabilize(p);
        data[`${target}:scroll`] = await sampleScroll(p, scrollSels);
        await ctx.close();
      }
    } finally { await browser.close().catch(() => {}); }
  }

  for (const [kind, sels] of [['load', loadSels], ['scroll', scrollSels]]) {
    const A = data[`original:${kind}`], B = data[`clone:${kind}`];
    if (!A || !B) continue;
    const curves = {};
    sels.forEach((sel, i) => {
      curves[sel] = {};
      for (const prop of PROPS) {
        const a = series(A, i, prop), b = series(B, i, prop);
        if (!a.length || !b.length) continue;
        curves[sel][prop] = a;
        const ba = bounds(a), bb = bounds(b);
        if (ba.amp < 1e-6 && bb.amp < 1e-6) continue;             // nothing animates this channel
        const n = Math.min(a.length, b.length);
        let maxDelta = 0;
        for (let k = 0; k < n; k++) maxDelta = Math.max(maxDelta, Math.abs(a[k] - b[k]));
        const amp = Math.max(ba.amp, bb.amp);
        const ratio = maxDelta / amp;
        const dStart = Math.abs(ba.start - bb.start), dEnd = Math.abs(ba.end - bb.end);
        const ok = ratio <= TOL.ratio && dStart <= TOL.frames && dEnd <= TOL.frames;
        rows.push({ route, width, kind, sel, prop, amp: +amp.toFixed(3), maxDelta: +maxDelta.toFixed(3),
          ratio: +(ratio * 100).toFixed(1), dStart, dEnd, ok });
      }
    });
    const f = path.join(ROOT, `reference/curves/${slug(route)}/${width}_${kind}.json`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify({ route, width, kind, step: kind === 'load' ? `${FRAME.toFixed(2)} ms` : '300 px', curves }));
  }
  const mine = rows.filter((r) => r.route === route && r.width === width);
  console.log(`${route} @${width}: ${mine.length} canaux, ${mine.filter((r) => r.ok).length} OK, ${mine.filter((r) => !r.ok).length} KO`);
}
await stopClone();

const file = path.join(ROOT, 'compare/animations.md');
const ko = rows.filter((r) => !r.ok);
const md = ['# Animations — comparaison des courbes', '',
  `Généré par \`scripts/compare-curves.mjs\`. ${rows.length} canaux comparés, ${rows.length - ko.length} OK, ${ko.length} KO.`,
  'Seuils MISSION §Phase 5 : écart max ≤ 3 % de l\'amplitude, début et fin à ± 1 image (load) ou ± 1 pas de 300 px (défilement).', '',
  '| Page | Largeur | Déclencheur | Élément | Canal | Amplitude | Écart max | % amplitude | Δdébut | Δfin | Statut |', '|---|---|---|---|---|---|---|---|---|---|---|'];
for (const r of rows.sort((a, b) => b.ratio - a.ratio)) md.push(`| ${r.route} | ${r.width} | ${r.kind} | \`${r.sel}\` | ${r.prop} | ${r.amp} | ${r.maxDelta} | ${r.ratio} % | ${r.dStart} | ${r.dEnd} | ${r.ok ? 'OK' : 'KO'} |`);
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, md.join('\n') + '\n');
console.log(`→ compare/animations.md (${rows.length} canaux, ${ko.length} KO), reference/curves/`);
