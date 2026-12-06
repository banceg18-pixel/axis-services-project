// Étape F (source 2): read Framer effect props (__framer__*) from the React fibers of the running original.
// Each effect is keyed by (first framer-* class, occurrence index among *rendered* elements with that class),
// which the clone reproduces by counting only elements outside hidden SSR variants.
// Usage: node scripts/capture-effects.mjs [--target=original|live] [routes...]   (default: all routes)
import fs from 'node:fs';
import path from 'node:path';
import { openPage, advance, launchBrowser, ROOT } from './lib/harness.mjs';

const args = process.argv.slice(2);
const target = args.find((a) => a.startsWith('--target='))?.split('=')[1] ?? 'original';
let routes = args.filter((a) => !a.startsWith('--'));
if (!routes.length) routes = fs.readFileSync(path.join(ROOT, 'reference/html/urls.txt'), 'utf8').trim().split(/\r?\n/)
  .map((u) => new URL(u).pathname).filter((r) => r !== '/this-page-does-not-exist');
const WIDTHS = { desktop: 1440, tablet: 810, phone: 390 };
const OUT = path.join(ROOT, 'reference/framer/effects');
fs.mkdirSync(OUT, { recursive: true });

const COLLECT = () => {
  // Same keying as src/components/Effects.tsx: first framer-* class + index among elements not hidden by a breakpoint wrapper.
  const hiddenByBreakpoint = (el) => {
    for (let h = el.closest('.ssr-variant,[class*="hidden-"]'); h; h = h.parentElement?.closest('.ssr-variant,[class*="hidden-"]'))
      if (getComputedStyle(h).display === 'none') return true;
    return false;
  };
  const keys = new Map(), seen = new Map();
  for (const el of document.querySelectorAll('[class*="framer-"]')) {
    const cls = [...el.classList].find((c) => /^framer-[a-z0-9]+(-container)?$/i.test(c) && !c.startsWith('framer-v-'));
    if (!cls || hiddenByBreakpoint(el)) continue;
    const idx = seen.get(cls) ?? 0; seen.set(cls, idx + 1);
    keys.set(el, { cls, idx });
  }
  const out = [];
  const clean = (v, d = 0) => {
    if (d > 6 || v == null) return v;
    if (typeof v === 'function') return '[fn]';
    if (Array.isArray(v)) return v.map((x) => clean(x, d + 1));
    if (typeof v === 'object') {
      if (v.nodeType === 1) { const k = keys.get(v); return k ? { el: `${k.cls}#${k.idx}` } : '[el]'; }
      if (v.nodeType || v.$$typeof) return '[ref]';
      if (typeof v.get === 'function' && typeof v.set === 'function') return { motionValue: v.get() };
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x, d + 1)]));
    }
    return v;
  };
  for (const [el, { cls, idx }] of keys) {
    const fk = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
    if (!fk) continue;
    // Walk up from the host fiber to the component that rendered it; stop at the next host element.
    let f = el[fk].return, props = null;
    for (let i = 0; f && i < 8; i++, f = f.return) {
      if (typeof f.type === 'string') break;
      const p = f.memoizedProps;
      if (p && Object.keys(p).some((k) => k.startsWith('__framer__') || k === '__perspectiveFX' || k === 'effect')) { props = p; break; }
    }
    if (!props) continue;
    const fx = Object.fromEntries(Object.entries(props).filter(([k]) => k.startsWith('__') || ['initial', 'animate', 'exit', 'transition', 'whileHover', 'whileTap', 'whileInView', 'variants', 'style', 'effect'].includes(k)));
    out.push({ cls, idx, name: el.dataset.framerName ?? null, props: clean(fx) });
  }
  return out;
};

for (const route of routes) {
  const slug = route === '/' ? 'index' : route.slice(1).replace(/\//g, '_');
  const result = {};
  for (const [bp, width] of Object.entries(WIDTHS)) {
    const browser = await launchBrowser();
    try {
      const { ctx, page } = await openPage({ target, route, width, browser });
      await advance(page, 3000);
      result[bp] = await page.evaluate(COLLECT);
      await ctx.close();
    } catch (e) { console.log('FAIL', route, bp, e.message.split('\n')[0]); }
    finally { await browser.close(); }
  }
  fs.writeFileSync(path.join(OUT, slug + '.json'), JSON.stringify(result, null, 1));
  console.log(slug, Object.fromEntries(Object.entries(result).map(([k, v]) => [k, v.length])));
}
