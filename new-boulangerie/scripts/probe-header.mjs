import { chromium } from 'playwright'; import { prepare, ORIGIN } from './lib.mjs';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const st = () => p.evaluate(() => { const h = document.querySelector('.framer-a95ljr-container'); const r = h.getBoundingClientRect(); const inner = h.firstElementChild; const f = h.querySelector('[data-framer-name]');
  return { y: scrollY, rect: [r.x, r.y, r.width, r.height].map(Math.round), op: getComputedStyle(h).opacity, tf: getComputedStyle(h).transform, inner: inner?.getAttribute('style')?.slice(0, 100), variant: f?.dataset.framerName, fstyle: f?.getAttribute('style')?.slice(0, 160), bg: f && getComputedStyle(f).backgroundColor }; });
await p.goto(ORIGIN + '/', { waitUntil: 'networkidle' }); await p.waitForTimeout(6000); console.log('load', JSON.stringify(await st()));
for (const y of [100, 300, 900, 2000, 1500, 600, 0]) { await p.mouse.wheel(0, y - await p.evaluate(() => scrollY)); await p.waitForTimeout(1200); console.log('wheel->', y, JSON.stringify(await st())); }
await p.evaluate(() => scrollTo(0, 2000)); await p.waitForTimeout(800); console.log('jump2000', JSON.stringify(await st()));
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800); console.log('jump0', JSON.stringify(await st()));
await b.close();
