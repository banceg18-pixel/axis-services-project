// One capture pass per (route, width) that produces everything the non-pixel checks need:
// Étape B (reference/text.json), Étape D (reference/geometry/, rendered DOM + computed styles + line breaks)
// and the text / geometry / style / line comparison of Phase 8 (compare/<page>/<width>/dom-diff.json).
// Usage: node scripts/snapshot.mjs [--widths=1440,1200,810,390] [--target=both|original|clone] [--diff-only] [routes...]
import fs from 'node:fs';
import path from 'node:path';
import { openPage, stabilize, launchBrowser, stopClone, WIDTHS_A, ROOT } from './lib/harness.mjs';
import { compareTexts } from './lib/compare.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1];
const has = (n) => args.includes(`--${n}`);
const widths = flag('widths') ? flag('widths').split(',').map(Number) : WIDTHS_A;
const only = flag('target') ?? 'both';
let routes = args.filter((a) => !a.startsWith('--'));
if (!routes.length) routes = fs.readFileSync(path.join(ROOT, 'reference/html/urls.txt'), 'utf8').trim().split(/\r?\n/)
  .map((u) => new URL(u).pathname).filter((r) => r !== '/this-page-does-not-exist');
const slug = (r) => (r === '/' ? 'index' : r.slice(1).replace(/\//g, '_'));
const domFile = (target, r, w) => path.join(ROOT, `reference/dom/${target}/${slug(r)}_${w}.json`);
const write = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o)); };

// Styles of Étape D. The first group is compared strictly; ANIMATED ones move with the animations and are
// checked by the curves (Phase 5) / state-diff, not here.
const ANIMATED = ['transform', 'opacity', 'filter', 'clipPath'];

const COLLECT = () => {
  const STYLES = ['fontFamily', 'fontWeight', 'fontStyle', 'fontSize', 'lineHeight', 'letterSpacing', 'textTransform',
    'fontFeatureSettings', 'fontVariationSettings', 'webkitFontSmoothing', 'textAlign', 'whiteSpace', 'textDecorationLine',
    'color', 'backgroundColor', 'backgroundImage', 'backgroundSize', 'backgroundPosition',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderTopColor', 'borderTopStyle',
    'borderRadius', 'boxShadow', 'filter', 'backdropFilter', 'mixBlendMode', 'clipPath', 'maskImage',
    'padding', 'gap', 'opacity', 'transform', 'objectFit', 'objectPosition', 'position', 'top', 'zIndex', 'overflow'];
  const vis = (el) => el.checkVisibility({ contentVisibilityAuto: true, opacityProperty: false, visibilityProperty: true });
  const SKIP = 'script,style,template,#svg-templates';

  // Same keying as scripts/state-diff.mjs: class + index among the KEPT elements of that class, so keys line up on
  // both sides. A key is only ever minted for an element that is kept — minting one for a skipped element would bump
  // the class counter on one side only. Elements without a framer class hang off their nearest kept ancestor.
  const seen = {}, sub = new Map(), kept = new Map();
  const framerCls = (el) => [...el.classList].find((c) => /^framer-[a-z0-9]+(-container)?$/i.test(c) && c !== 'framer-text' && !c.startsWith('framer-v-'));
  const parentKey = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const k = kept.get(p); if (k) return k; } return 'body'; };
  const keyFor = (el) => {
    const cls = framerCls(el);
    if (cls) return `${cls}#${seen[cls] = (seen[cls] ?? -1) + 1}`;
    const base = parentKey(el), tag = el.tagName.toLowerCase();
    const m = sub.get(base) ?? {}; sub.set(base, m);
    return `${base}>${tag}#${m[tag] = (m[tag] ?? -1) + 1}`;
  };
  const nearestKey = (el) => kept.get(el) ?? parentKey(el);

  const elements = {}, lines = {}, texts = [];
  const nodes = [...document.querySelectorAll('[class*="framer-"],a,button,input,textarea,select,label,img,svg,canvas,video,[data-framer-name]')];
  for (const el of nodes) {
    if (el.closest(SKIP)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;   // paints nothing (see DECISIONS: collapsed variant copies)
    if (!vis(el)) continue;
    const cs = getComputedStyle(el);
    const s = {};
    for (const p of STYLES) s[p] = cs[p];
    const k = keyFor(el), par = parentKey(el);
    kept.set(el, k);
    elements[k] = {
      name: el.dataset.framerName, tag: el.tagName.toLowerCase(), p: par,
      x: +(r.x).toFixed(1), y: +(r.y + scrollY).toFixed(1), w: +(r.width).toFixed(1), h: +(r.height).toFixed(1),
      text: (el.children.length ? '' : (el.textContent ?? '')).replace(/\s+/g, ' ').trim().slice(0, 80) || undefined,
      href: el.getAttribute('href') ?? undefined, target: el.getAttribute('target') ?? undefined,
      src: (el.getAttribute('src') ?? el.getAttribute('xlink:href') ?? undefined)?.slice(0, 120),
      alt: el.getAttribute('alt') ?? undefined, type: el.getAttribute('type') ?? undefined,
      s,
    };
  }

  // Ordered visible texts (Étape B) + first word of every rendered line (Étape D step 3).
  const range = document.createRange();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      if (!p || p.closest(SKIP) || !vis(p)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    texts.push(n.nodeValue.replace(/\s+/g, ' ').trim());
    const byTop = new Map();
    for (const m of n.nodeValue.matchAll(/\S+/g)) {
      range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
      const rr = range.getBoundingClientRect();
      if (!rr.height) continue;
      const top = Math.round(rr.top + scrollY);
      if (!byTop.has(top)) byTop.set(top, m[0]);
    }
    if (byTop.size) {
      const k = nearestKey(n.parentElement) + `:t${texts.length - 1}`;
      lines[k] = [...byTop.entries()].sort((a, b) => a[0] - b[0]).map(([, w]) => w);
    }
  }
  return { elements, lines, texts, height: document.documentElement.scrollHeight };
};

async function capture(target, list) {
  // One browser for the whole target, a fresh context per page (openPage); relaunched once if a page fails.
  let browser = await launchBrowser();
  try {
    for (const [route, width] of list) {
      const t0 = Date.now();
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          // fastHar on the first attempt: only this page's own archive. If anything was missing, the retry
          // registers the whole archive (openPage default) and the capture is redone.
          const { ctx, page, missing, errors } = await openPage({ target, route, width, browser, fastHar: attempt === 0 });
          await stabilize(page);
          const data = await page.evaluate(COLLECT);
          await ctx.close();
          if (missing.length && attempt === 0) throw new Error(`${missing.length} missing requests with fastHar`);
          write(domFile(target, route, width), { route, width, target, capturedAt: 'scroll 0, after stabilize', missing, errors, ...data });
          console.log(`${target} ${route} @${width}: ${Object.keys(data.elements).length} el, ${data.texts.length} texts, ${Object.keys(data.lines).length} blocs, h=${data.height}, ${((Date.now() - t0) / 1000).toFixed(1)}s, missing:${missing.length} errors:${errors.length}`);
          break;
        } catch (e) {
          console.error(`${target} ${route} @${width} attempt ${attempt + 1}: ${e.message.split('\n')[0]}`);
          await browser.close().catch(() => {});
          browser = await launchBrowser();
        }
      }
    }
  } finally { await browser.close().catch(() => {}); }
}

function diff(route, width) {
  const fa = domFile('original', route, width), fb = domFile('clone', route, width);
  if (!fs.existsSync(fa) || !fs.existsSync(fb)) return null;
  const A = JSON.parse(fs.readFileSync(fa, 'utf8')), B = JSON.parse(fs.readFileSync(fb, 'utf8'));
  const out = { route, width, texts: [], geom: [], animatedGeom: [], styles: [], lines: [], missing: [], extra: [], animated: [] };
  out.texts = compareTexts(A.texts, B.texts);
  // The clone self-hosts every asset, so an url() only has to match on its file name (MISSION: no Framer domain).
  const base = (u) => String(u).split('/').pop().split('?')[0];
  const asset = (v) => (/url\(/.test(String(v))
    ? String(v).replace(/url\(["']?([^"')]+)["']?\)/g, (_, u) => `url(${base(u)})`)
    : base(v));
  // An element whose own transform differs, or any of whose ancestors' does, is moved by an animation: its rect is
  // checked by the curves (Phase 5), not here (MISSION §8.4: continuously moving zones are masked in static checks).
  const moved = new Set();
  for (const [k, a] of Object.entries(A.elements)) if (B.elements[k] && B.elements[k].s.transform !== a.s.transform) moved.add(k);
  const isMoved = (k) => { for (let c = k, i = 0; c && i < 64; c = A.elements[c]?.p, i++) if (moved.has(c)) return true; return false; };
  for (const [k, a] of Object.entries(A.elements)) {
    const b = B.elements[k];
    if (!b) { out.missing.push({ k, name: a.name, text: a.text }); continue; }
    const d = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.w - b.w), Math.abs(a.h - b.h));
    if (d > 2) (isMoved(k) ? out.animatedGeom : out.geom).push({ k, name: a.name, d: +d.toFixed(1), original: [a.x, a.y, a.w, a.h], clone: [b.x, b.y, b.w, b.h] });
    for (const [p, v] of Object.entries(a.s)) {
      if (b.s[p] === v || (v.includes?.('url(') && asset(v) === asset(b.s[p]))) continue;
      (ANIMATED.includes(p) ? out.animated : out.styles).push({ k, name: a.name, prop: p, original: v, clone: b.s[p] });
    }
    for (const p of ['href', 'target', 'alt', 'type']) if ((a[p] ?? null) !== (b[p] ?? null)) out.styles.push({ k, name: a.name, prop: p, original: a[p], clone: b[p] });
    if ((a.src ?? null) !== (b.src ?? null) && asset(a.src ?? '') !== asset(b.src ?? '')) out.styles.push({ k, name: a.name, prop: 'src', original: a.src, clone: b.src });
  }
  for (const k of Object.keys(B.elements)) if (!A.elements[k]) out.extra.push({ k, name: B.elements[k].name, text: B.elements[k].text });
  for (const [k, a] of Object.entries(A.lines)) {
    const b = B.lines[k];
    if (!b || a.length !== b.length || a.some((w, i) => w !== b[i])) out.lines.push({ k, original: a, clone: b ?? null });
  }
  const f = path.join(ROOT, `compare/${slug(route)}/${width}/dom-diff.json`);
  write(f, out);
  const heightDelta = B.height - A.height;
  return { texts: out.texts.length, geom: out.geom.length, animatedGeom: out.animatedGeom.length, styles: out.styles.length, lines: out.lines.length,
    missing: out.missing.length, extra: out.extra.length, animated: out.animated.length,
    heightDelta, heightPct: +((heightDelta / A.height) * 100).toFixed(2), elements: Object.keys(A.elements).length };
}

const list = [];
for (const route of routes) for (const width of widths) list.push([route, width]);
if (!has('diff-only')) {
  if (only !== 'clone') await capture('original', list);
  if (only !== 'original') await capture('clone', list);
  await stopClone();
}

// reference/text.json (Étape B) merged, so partial runs keep earlier routes.
const textFile = path.join(ROOT, 'reference/text.json');
const text = fs.existsSync(textFile) ? JSON.parse(fs.readFileSync(textFile, 'utf8')) : {};
const geoDir = path.join(ROOT, 'reference/geometry');
const repFile = path.join(ROOT, 'compare/dom-report.json');
const report = fs.existsSync(repFile) ? JSON.parse(fs.readFileSync(repFile, 'utf8')) : {};
for (const [route, width] of list) {
  const fa = domFile('original', route, width);
  if (fs.existsSync(fa)) {
    const A = JSON.parse(fs.readFileSync(fa, 'utf8'));
    (text[route] ??= {})[width] = A.texts;
    write(path.join(geoDir, `${slug(route)}_${width}.json`),
      Object.fromEntries(Object.entries(A.elements).map(([k, e]) => [k, { name: e.name, x: e.x, y: e.y, w: e.w, h: e.h }])));
  }
  const r = diff(route, width);
  if (r) { report[`${route} @${width}`] = r; console.log(`diff ${route} @${width}`, JSON.stringify(r)); }
}
write(textFile, text);
write(repFile, report);
console.log(`→ reference/text.json (${Object.keys(text).length} routes), reference/geometry/, compare/dom-report.json`);
