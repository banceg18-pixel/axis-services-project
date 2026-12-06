// Shared measurement harness (MISSION §6). Every capture of the original AND the clone goes through here.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

export const ORIGIN = 'https://sarofinance.framer.website';
export const ROOT = path.resolve(import.meta.dirname, '../..');
export const HAR_DIR = path.join(ROOT, 'reference/har');
export const harFile = (route, width) => path.join(HAR_DIR, `${route.replace(/^\/$/, 'index').replace(/^\//, '').replace(/\//g, '__')}_${width}.har`);
export const WIDTHS_A = [1440, 1200, 810, 390];
export const WIDTHS_B = [1920, 1280, 1024, 768, 430, 375, 360];
export const HEIGHT = 900;
export const FRAME = 1000 / 60;
const FIXED_TIME = new Date('2026-01-01T12:00:00Z');

const LAUNCH_ARGS = [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--force-color-profile=srgb', '--hide-scrollbars', '--font-render-hinting=none',
];

// Seeded Math.random (mulberry32), identical on both targets.
const INIT_SCRIPT = `(() => {
  let s = 0x5a40 >>> 0;
  Math.random = function () { s = (s + 0x6D2B79F5) >>> 0; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
})();`;

// Viyako badge only renders on the vendor's domains (DECISIONS) → masked on both sides.
const MASK_BADGE_CSS = '#__framer-badge-container,.framer-1ajg3za-container{display:none!important}';
// Lanyard badges (home hero): their x is (Math.random()-0.5)*50 at mount, and the original draws a different count of
// random numbers before it (index 46 vs 15 in the seeded sequence) → hidden on both sides for pixel compares only (DECISIONS).
const LANYARD = ['Orbit Badge', 'Logo Knot', 'Logo Lift', 'Logo Peaks', 'Logo Pair', 'Logo Bloom', 'Logo Leaf'].map((n) => `[data-framer-name="${n}"]`).join(',');
const MASK_RANDOM_CSS = `:is(${LANYARD}),svg:has(+ :is(${LANYARD})){visibility:hidden!important}`;

let browser;
export const launchBrowser = () => chromium.launch({ args: LAUNCH_ARGS });
export async function getBrowser() {
  browser ??= await chromium.launch({ args: LAUNCH_ARGS });
  return browser;
}
export async function closeBrowser() { await browser?.close(); browser = undefined; }

/** Static server for the clone's out/ dir (Next static export). */
let server;
export async function serveClone(dir = path.join(ROOT, 'out'), port = 4173) {
  if (server) return `http://127.0.0.1:${port}`;
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
    '.avif': 'image/avif', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon', '.mp4': 'video/mp4' };
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = path.join(dir, p);
    if (!f.startsWith(dir)) { res.writeHead(403).end(); return; }
    const candidates = [f, f + '.html', path.join(f, 'index.html')];
    const hit = candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    if (!hit) { res.writeHead(404, { 'content-type': 'text/html' }).end(fs.existsSync(path.join(dir, '404.html')) ? fs.readFileSync(path.join(dir, '404.html')) : 'Not found'); return; }
    res.writeHead(200, { 'content-type': types[path.extname(hit)] ?? 'application/octet-stream' });
    fs.createReadStream(hit).pipe(res);
  });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  return `http://127.0.0.1:${port}`;
}
export async function stopClone() { await new Promise((r) => (server ? server.close(r) : r())); server = undefined; }

/**
 * Open a page on a target.
 * target: 'original' (replayed from HAR), 'record' (live, appends to HAR), 'live' (live, no HAR), or 'clone'.
 */
export async function openPage({ target, route = '/', width = 1440, height = HEIGHT, storage, freezeClock = true, maskRandom = false, fastHar = false, browser: own }) {
  const b = own ?? await getBrowser();
  const mobile = width < 1200;
  const ctx = await b.newContext({
    viewport: { width, height }, deviceScaleFactor: 1, locale: 'en-US', timezoneId: 'UTC',
    reducedMotion: 'no-preference', isMobile: mobile, hasTouch: mobile,
    storageState: storage,
  });
  const missing = [];
  if (target === 'original') {
    // Catch-all registered first so it has the lowest precedence: anything not in any HAR is logged and aborted.
    await ctx.route('**/*', (r) => { missing.push(r.request().url()); return r.abort(); });
    // Framer analytics + editor bar: not site content, never archived, always blocked.
    await ctx.route(/^https:\/\/(events\.framer\.com|framer\.com\/edit)/, (r) => r.abort());
    // Registering all 145 archives costs ~80 s per context. fastHar registers only this (route, width)'s own
    // archive, which was recorded with full content; the caller must check `missing` and retry without it.
    const files = fs.readdirSync(HAR_DIR).filter((n) => n.endsWith('.har'));
    const mine = path.basename(harFile(route, width));
    for (const f of (fastHar && files.includes(mine) ? [mine] : files))
      await ctx.routeFromHAR(path.join(HAR_DIR, f), { notFound: 'fallback' });
  } else if (target === 'record') {
    fs.mkdirSync(HAR_DIR, { recursive: true });
    await ctx.routeFromHAR(harFile(route, width), { update: true, updateContent: 'embed', updateMode: 'full' });
  }
  await ctx.addInitScript(INIT_SCRIPT);
  const page = await ctx.newPage();
  page._realClock = !freezeClock;
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (freezeClock) {
    await page.clock.install({ time: FIXED_TIME });
    await page.clock.pauseAt(new Date(FIXED_TIME.getTime() + 1000));
  }
  const base = target === 'clone' ? await serveClone() : ORIGIN;
  await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  // A paused clock can hold back `load`; step frames (cap 10 s of page time) until the document completes.
  for (let i = 0; i < 600 && (await page.evaluate(() => document.readyState)) !== 'complete'; i++) {
    if (freezeClock) await page.clock.runFor(FRAME); else await page.waitForTimeout(FRAME);
  }
  if (target !== 'clone') await page.addStyleTag({ content: MASK_BADGE_CSS });
  if (maskRandom) await page.addStyleTag({ content: MASK_RANDOM_CSS });
  return { ctx, page, missing, errors, base };
}

/** Advance the frozen clock in frame steps (rAF/timers) and sync CSS/WAAPI animations to it. */
export async function advance(page, ms) {
  if (page._realClock) return page.waitForTimeout(ms); // recording mode: real time
  // IntersectionObserver/ResizeObserver notifications are delivered on real frames, not on the paused clock:
  // let pending ones land before stepping fake time, so both sides react at the same fake frame.
  await page.waitForTimeout(50);
  const steps = Math.max(1, Math.round(ms / FRAME));
  for (let i = 0; i < steps; i++) await page.clock.runFor(FRAME);
}

export async function waitMedia(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Only in-viewport images are awaited: off-screen lazy images may never load (and timers are frozen).
    const inView = (r) => r.height > 0 && r.bottom > 0 && r.top < innerHeight;
    await Promise.all([...document.images].map((i) => {
      if (i.complete) return i.naturalWidth ? i.decode().catch(() => {}) : null;
      if (!inView(i.getBoundingClientRect())) return null;
      return new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
    }));
  });
}

/**
 * Single stabilisation routine: let preloader finish, scroll through in steps (triggers in-view reveals),
 * return to top, let appear animations settle.
 */
export async function stabilize(page, { preloaderMs = 6000, settleMs = 3000 } = {}) {
  await advance(page, preloaderMs);
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y <= h; y += Math.round(vh / 2)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await advance(page, 250);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await advance(page, settleMs);
  await waitMedia(page);
  await pauseWebAnimations(page);
}

/** Pause CSS/WAAPI animations (not driven by Playwright's clock) at a deterministic time. */
export async function pauseWebAnimations(page, t = 0) {
  // Finite animations (load-appear handoffs with fill) are finished, not rewound: rewinding showed their initial keyframe.
  await page.evaluate((tt) => document.getAnimations().forEach((a) => {
    if (a.effect?.getComputedTiming().iterations === Infinity) { a.pause(); a.currentTime = tt; } else a.finish();
  }), t);
}

export async function fullPage(page, file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, fullPage: true, animations: 'allow', timeout: 300000 }); // swiftshader full-page shots of ~20k px take >30 s
}

/**
 * Page as a user sees it: viewport shots every viewport height, stitched with sharp.
 * fullPage:true resizes the viewport to the document height, which re-lays-out 100vh/sticky sections and
 * makes every scroll-appear element leave the viewport, so it is not representative.
 */
export async function stitchedPage(page, file, { settleMs = 1500 } = {}) {
  const sharp = (await import('sharp')).default;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const { width, height: vh } = page.viewportSize();
  const tiles = [];
  // Raw CDP capture: page.screenshot waits on a rAF that the paused clock never delivers.
  const cdp = await page.context().newCDPSession(page);
  for (let y = 0; y < h; y += vh) {
    const target = Math.min(y, h - vh);
    await page.evaluate((yy) => window.scrollTo(0, yy), target);
    await advance(page, settleMs);
    const actual = await page.evaluate(() => Math.round(window.scrollY));
    const buf = Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64');
    const skip = y - actual; // last tile overlaps the previous one
    const keep = Math.min(vh - skip, h - y);
    tiles.push({ input: await sharp(buf).extract({ left: 0, top: skip, width, height: keep }).toBuffer(), top: y, left: 0 });
  }
  await sharp({ create: { width, height: h, channels: 4, background: '#ffffff' } }).composite(tiles).png().toFile(file);
}

/** Viewport captures every 25 %of the viewport height (sticky sections, text reveals). */
export async function scrollSequence(page, dir, { stepMs = 300 } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  const files = [];
  for (let y = 0, i = 0; y <= h - vh; y += vh / 4, i++) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await advance(page, stepMs);
    const f = path.join(dir, `${String(i).padStart(4, '0')}_${Math.round(y)}.png`);
    await page.screenshot({ path: f });
    files.push(f);
  }
  return files;
}

/** Sample computed styles of `selectors` frame by frame while the clock advances. */
export async function sampleAnimation(page, selectors, durationMs, props = ['transform', 'opacity', 'clipPath', 'filter', 'color', 'backgroundColor', 'width', 'height']) {
  const frames = [];
  for (let t = 0; t <= durationMs; t += FRAME) {
    frames.push({ t: Math.round(t), v: await page.evaluate(([sels, ps]) => sels.map((s) => {
      const el = document.querySelector(s); if (!el) return null;
      const cs = getComputedStyle(el); return Object.fromEntries(ps.map((p) => [p, cs[p]]));
    }), [selectors, props]) });
    await page.clock.runFor(FRAME);
  }
  return frames;
}

/** Scripted input sequence: [{at: ms, type: 'key'|'down'|'up'|'click'|'move', key?, x?, y?}] with fixed timing. */
export async function playInputs(page, seq) {
  let now = 0;
  for (const ev of [...seq].sort((a, b) => a.at - b.at)) {
    if (ev.at > now) { await advance(page, ev.at - now); now = ev.at; }
    if (ev.type === 'key') await page.keyboard.press(ev.key);
    else if (ev.type === 'keydown') await page.keyboard.down(ev.key);
    else if (ev.type === 'keyup') await page.keyboard.up(ev.key);
    else if (ev.type === 'click') await page.mouse.click(ev.x, ev.y);
    else if (ev.type === 'move') await page.mouse.move(ev.x, ev.y);
    else if (ev.type === 'down') { await page.mouse.move(ev.x, ev.y); await page.mouse.down(); }
    else if (ev.type === 'up') await page.mouse.up();
    else if (ev.type === 'tap') await page.touchscreen.tap(ev.x, ev.y);
  }
}
