// Sample loader component subtree every ~60ms; output compact lines to reference/framer/loader-timeline.txt
import { chromium } from 'playwright'; import fs from 'node:fs';
const W = +process.argv[2] || 1440, url = process.argv[3] || 'https://sweet-morels.framer.website/';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: 900 } });
const t0 = Date.now(); await p.goto(url, { waitUntil: 'commit' }); const lines = []; let last = '';
while (Date.now() - t0 < 10000) {
  const s = await p.evaluate(() => { const c = [...document.querySelectorAll('[class*="-container"]')].find(e => e.querySelector('[data-framer-name="Loading"]') && getComputedStyle(e).position === 'fixed');
    if (!c) return 'none'; const root = c.firstElementChild?.querySelector('[data-framer-name]') || c;
    return [...c.querySelectorAll('[data-framer-name]')].filter(e => e.getBoundingClientRect().width > 0).map(e => { const r = e.getBoundingClientRect(), st = e.getAttribute('style') || '';
      return `${e.dataset.framerName}{${[r.x, r.y, r.width, r.height].map(Math.round)}|${(st.match(/(opacity|transform|clip-path|inset)[^;]*/g) || []).join(';')}${e.tagName === 'IMG' ? '' : ''}|${(e.innerText || '').replace(/\s+/g, '').slice(0, 12)}}`; }).join(' '); });
  if (s !== last) { lines.push(`${Date.now() - t0}ms ${s}`); last = s; }
  await p.waitForTimeout(30);
}
fs.writeFileSync(`reference/framer/loader-timeline-${W}.txt`, lines.join('\n')); await b.close(); console.log(lines.length);
