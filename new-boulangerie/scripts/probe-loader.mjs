import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const t0 = Date.now(); await p.goto('https://sweet-morels.framer.website/', { waitUntil: 'domcontentloaded' });
for (let i = 0; i < 14; i++) {
  const s = await p.evaluate(() => { const els = [...document.querySelectorAll('[data-framer-name="Loading"]')];
    return els.map(e => { const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return { vis: cs.visibility, disp: cs.display, op: cs.opacity, w: r.width, h: r.height, txt: e.innerText.replace(/\s+/g, ' ').slice(0, 40), cls: e.className.slice(0, 60) }; }); });
  console.log(Date.now() - t0, JSON.stringify(s));
  await p.screenshot({ path: `reference/screenshots/_probe/loader-${String(Date.now() - t0).padStart(5, '0')}.png` });
  await p.waitForTimeout(400);
}
await b.close();
