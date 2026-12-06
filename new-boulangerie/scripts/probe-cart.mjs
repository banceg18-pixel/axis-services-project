// Étape E — cart: add from product page (qty 1 then 3), capture states. NEVER opens checkout.
import { chromium } from 'playwright'; import fs from 'node:fs'; import { ORIGIN, waitLoader, hideBadges } from './lib.mjs';
const W = +process.argv[2] || 1440, O = `reference/interactions/cart-${W}`; fs.mkdirSync(O, { recursive: true });
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: 900 } }); const p = await ctx.newPage();
const reqs = []; p.on('request', r => { const u = r.url(); if (!/framerusercontent|fonts\.g/.test(u)) reqs.push(r.method() + ' ' + u.slice(0, 160)); });
await p.goto(ORIGIN + '/framer-commerce/velvet-sprinkle', { waitUntil: 'networkidle' }); await waitLoader(p); await hideBadges(p);
await p.screenshot({ path: `${O}/01-product.png` });
const btns = await p.evaluate(() => [...document.querySelectorAll('button, [role=button], a')].filter(e => e.getBoundingClientRect().width > 0).map(e => `${e.tagName} ${(e.innerText || e.getAttribute('aria-label') || '').replace(/\s+/g, ' ').slice(0, 30)} ${e.dataset.framerName || ''} ${Math.round(e.getBoundingClientRect().y)}`));
fs.writeFileSync(`${O}/buttons.txt`, btns.join('\n'));
const add = p.getByText(/add to cart/i).first(); await add.click(); await p.waitForTimeout(400); await p.screenshot({ path: `${O}/02-adding.png` });
await p.waitForTimeout(2000); await p.screenshot({ path: `${O}/03-after-add.png` });
fs.writeFileSync(`${O}/after-add.html`, await p.content());
const ls = await p.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage }, cookie: document.cookie }));
fs.writeFileSync(`${O}/storage.json`, ls); fs.writeFileSync(`${O}/requests.txt`, reqs.join('\n'));
console.log(btns.join('\n')); console.log('STORAGE', ls.slice(0, 600));
await b.close();
