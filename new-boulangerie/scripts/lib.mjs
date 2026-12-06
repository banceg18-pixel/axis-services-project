// Shared capture helpers used for both the original (ref) and the clone.
export const ORIGIN = 'https://sweet-morels.framer.website';
export const CLONE = process.env.CLONE_URL || 'http://localhost:3000';
export const WIDTHS_A = [1440, 1200, 810, 390];
export const WIDTHS_B = [1920, 1280, 1024, 768, 430, 375, 360];
export const PAGES = {
  home: '/', about: '/about', contact: '/contact', shop: '/framer-commerce',
  'style-soft-baked': '/style/soft-baked', 'style-cream-filled': '/style/cream-filled', 'style-extra-glazed': '/style/extra-glazed',
  'product-creamy-blossom': '/framer-commerce/creamy-blossom', 'product-cocoa-dreamer': '/framer-commerce/cocoa-dreamer',
  'product-velvet-sprinkle': '/framer-commerce/velvet-sprinkle', 'product-caramel-drizzle': '/framer-commerce/caramel-drizzle',
  'product-sugared-delight': '/framer-commerce/sugared-delight', 'product-sugar-cloud': '/framer-commerce/sugar-cloud',
  'legal-term': '/legal/term', '404': '/this-page-does-not-exist-xyz',
};
// Hide platform badges (not part of the design)
export const HIDE_BADGES = `#__framer-badge-container,#__framer-editorbar{display:none!important}`;
export async function hideBadges(page) {
  await page.addStyleTag({ content: HIDE_BADGES }).catch(() => {});
  await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e); if (cs.position === 'fixed' && +cs.zIndex >= 999999) e.style.display = 'none'; } });
}
// Loader end: original = loader "Background" layer scaled to 0 / gone; clone = no [data-loader] element.
export async function waitLoader(page, timeout = 20000) {
  await page.waitForFunction(() => {
    if (document.querySelector('[data-loader]')) return false;
    if (document.querySelector('[data-clone]')) return true;
    const L = document.querySelector('[data-framer-name="Loading"]'); if (!L) return true;
    const c = L.closest('[class*="-container"]'); const bg = c && c.querySelector('[data-framer-name="Background"]');
    return !bg || bg.getBoundingClientRect().width < 1;
  }, null, { timeout, polling: 100 }).catch(() => console.warn('loader wait timeout', page.url()));
}
export async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 400) { await page.evaluate(y => window.scrollTo(0, y), y); await page.waitForTimeout(150); }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(2500);
}
export async function prepare(page, url) {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await waitLoader(page); await hideBadges(page); await scrollThrough(page);
}
// Geometry of every visible meaningful element, page coordinates.
export function geometry(page) {
  return page.evaluate(() => {
    const P = ['font-family','font-size','font-weight','line-height','letter-spacing','text-transform','color','background-color','background-image','border','border-radius','box-shadow','padding','gap','opacity','transform','object-fit','object-position','position','z-index'];
    const sel = e => { const p = []; for (let x = e; x && x !== document.body && p.length < 5; x = x.parentElement) p.unshift(x.tagName.toLowerCase() + (x.dataset.framerName ? `[data-framer-name="${x.dataset.framerName}"]` : x.dataset.section ? `[data-section="${x.dataset.section}"]` : '')); return p.join('>'); };
    const out = [];
    for (const e of document.querySelectorAll('body *')) {
      const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (!(own || e.tagName === 'IMG' || e.dataset.framerName || e.dataset.section || e.dataset.mask || e.tagName === 'A' || e.tagName === 'BUTTON')) continue;
      const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      const st = {}; for (const k of P) st[k] = cs.getPropertyValue(k);
      out.push({ sel: sel(e), name: e.dataset.framerName || null, section: e.dataset.section || null, mask: e.dataset.mask || null, tag: e.tagName, text: own ? e.textContent.trim().replace(/\s+/g, ' ').slice(0, 80) : null, src: e.currentSrc || e.src || null, href: e.getAttribute('href'), rect: [r.x + scrollX, r.y + scrollY, r.width, r.height].map(v => Math.round(v * 10) / 10), style: st });
    }
    return out;
  });
}
export const pool = async (items, n, fn) => { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
// Stitched screenshot: scroll one viewport at a time (scroll-linked/sticky effects show their real state), composite with sharp.
export async function stitched(page, path, settle = 700) {
  const sharp = (await import('sharp')).default;
  const [H, W, VH] = await page.evaluate(() => [document.documentElement.scrollHeight, window.innerWidth, window.innerHeight]);
  // fixed top bars (header) are hidden during stitching; the header is compared on its own
  await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (cs.position === 'fixed' && r.top <= 1 && r.height > 0 && r.height < 150 && r.width >= innerWidth - 1) e.setAttribute('data-cap-hidden', e.style.visibility || 'v'), e.style.visibility = 'hidden'; } });
  const parts = [];
  for (let y = 0; y < H; y += VH) {
    const top = Math.min(y, H - VH); await page.evaluate(t => window.scrollTo(0, t), top); await page.waitForTimeout(settle);
    const real = await page.evaluate(() => window.scrollY); const buf = await page.screenshot();
    const skip = y - real; parts.push({ input: await sharp(buf).extract({ left: 0, top: skip, width: W, height: VH - skip }).toBuffer(), top: y, left: 0 });
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: '#fff' } }).composite(parts).png().toFile(path);
  await page.evaluate(() => { window.scrollTo(0, 0); for (const e of document.querySelectorAll('[data-cap-hidden]')) { e.style.visibility = ''; e.removeAttribute('data-cap-hidden'); } });
}
