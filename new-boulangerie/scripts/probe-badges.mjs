import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('https://sweet-morels.framer.website/', { waitUntil: 'networkidle' }); await p.waitForTimeout(6000);
console.log(await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e); if (cs.position === 'fixed') { const r = e.getBoundingClientRect(); out.push(`${e.tagName}#${e.id}.${(e.className + '').slice(0, 50)} z=${cs.zIndex} ${[r.x, r.y, r.width, r.height].map(Math.round)} pe=${cs.pointerEvents} txt=${(e.innerText || '').replace(/\s+/g, ' ').slice(0, 40)}`); } } return out.join('\n'); }));
console.log(await p.evaluate(() => [...document.scripts].map(s => s.src).filter(Boolean).join('\n')));
await b.close();
