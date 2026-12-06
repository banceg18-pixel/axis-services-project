import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const t0 = Date.now(); await p.goto('https://sweet-morels.framer.website/', { waitUntil: 'domcontentloaded' });
const snap = () => p.evaluate(() => {
  const L = document.querySelector('[data-framer-name="Loading"]'); const chain = [];
  for (let e = L; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    chain.push({ tag: e.tagName, name: e.dataset.framerName, cls: (e.className + '').slice(0, 40), pos: cs.position, z: cs.zIndex, op: cs.opacity, vis: cs.visibility, tf: cs.transform, clip: cs.clipPath, bg: cs.backgroundColor, r: [r.x, r.y, r.width, r.height].map(Math.round), style: (e.getAttribute('style') || '').slice(0, 120) }); }
  return chain; });
for (const t of [1500, 4000, 6300, 6500, 6700, 6900, 7100, 7400, 8000]) { while (Date.now() - t0 < t) await p.waitForTimeout(20); console.log('t', Date.now() - t0); console.log(JSON.stringify(await snap())); }
await b.close();
