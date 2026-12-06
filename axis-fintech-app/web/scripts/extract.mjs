// Étapes B/C/I (static part): turn each page's pre-rendered Framer HTML into data the clone renders.
// Outputs:
//   src/generated/pages/<slug>.json   { route, meta, appear, body }   (body = node tree of #main)
//   src/styles/framer.css             merged + deduped Framer CSS, asset URLs rewritten
//   src/styles/tokens.css             :root color tokens
//   reference/framer/tokens.json, reference/framer/asset-urls.json, reference/framer/appear/<slug>.json
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';

const ROOT = path.resolve(import.meta.dirname, '..');
const HTML = path.join(ROOT, 'reference/html');
const OUT_PAGES = path.join(ROOT, 'src/generated/pages');
fs.mkdirSync(OUT_PAGES, { recursive: true });
fs.mkdirSync(path.join(ROOT, 'src/styles'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'reference/framer/appear'), { recursive: true });

const assetUrls = new Map(); // original url (query stripped) -> local path

/** framerusercontent / gstatic URL -> local /assets path (query stripped = full-resolution original). */
export function localAsset(url) {
  let u;
  try { u = new URL(url.replace(/&amp;/g, '&')); } catch { return url; }
  let local;
  if (u.hostname === 'framerusercontent.com') {
    const p = u.pathname;
    if (p.startsWith('/images/')) local = '/assets/images/' + p.slice(8);
    else if (p.startsWith('/assets/')) local = '/assets/media/' + p.slice(8);
    else if (p.startsWith('/third-party-assets/')) local = '/assets/fonts/' + p.split('/').slice(2).join('_');
    else if (p.startsWith('/sites/')) return url; // js modules / search index: never shipped
    else local = '/assets/misc/' + p.split('/').filter(Boolean).join('_');
  } else if (u.hostname === 'fonts.gstatic.com') {
    local = '/assets/fonts/' + u.pathname.split('/').filter(Boolean).slice(1).join('_');
  } else return url;
  assetUrls.set(u.origin + u.pathname, local);
  return local;
}
const rewriteCssUrls = (css) => css.replace(/url\((["']?)(https:\/\/(?:framerusercontent\.com|fonts\.gstatic\.com)[^"')]+)\1\)/g,
  (_, q, url) => `url(${q}${localAsset(url)}${q})`);
const rewriteSrcset = (v) => {
  // shortcut: every srcset candidate maps to the same full-res original, so srcset collapses to src (variants via sharp in Phase 11).
  const first = v.split(',')[0].trim().split(/\s+/)[0];
  return localAsset(first);
};

const decodeCss = (t) => t.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const SKIP_TAGS = new Set(['script', 'noscript']);
const DROP_ATTRS = /^(data-framer-hydrate-v2|data-framer-ssr-released-at|data-framer-page-optimized-at|data-framer-generated-page|data-framer-form-hydrated)$/;
const TABLE_TAGS = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'colgroup']);

function convert(node, parentTag) {
  if (node.nodeType === 3) {
    const t = node.text;
    if (TABLE_TAGS.has(parentTag) && !t.trim()) return null;
    return t === '' ? null : t;
  }
  if (node.nodeType !== 1) return null;
  const tag = node.rawTagName?.toLowerCase();
  if (!tag || SKIP_TAGS.has(tag)) return null;
  if (node.getAttribute('id') === '__framer-badge-container') return null; // out of scope (MISSION §1.2)
  const attrs = {};
  for (const [k, v] of Object.entries(node.attributes)) {
    if (DROP_ATTRS.test(k)) continue;
    if (k === 'srcset') { attrs.src ??= rewriteSrcset(v); continue; }
    if (k === 'sizes') continue;
    if ((k === 'src' || k === 'href' || k === 'poster' || k === 'xlink:href') && /^https:\/\/(framerusercontent|fonts\.gstatic)/.test(v)) { attrs[k] = localAsset(v); continue; }
    if (k === 'href' && v.startsWith('https://sarofinance.framer.website')) { attrs[k] = v.replace('https://sarofinance.framer.website', '') || '/'; continue; }
    if (k === 'style') { attrs[k] = rewriteCssUrls(v); continue; }
    attrs[k] = v;
  }
  // Body <style> are React-rendered: SSR escapes quotes, hydration rewrites them with real quotes (measured on /404 .s404-btn).
  if (tag === 'style') return { t: tag, a: attrs, css: rewriteCssUrls(decodeCss(node.textContent)) };
  const kids = node.childNodes.map((c) => convert(c, tag)).filter((c) => c !== null);
  const out = { t: tag };
  if (Object.keys(attrs).length) out.a = attrs;
  if (kids.length) out.c = kids;
  return out;
}

/** Split CSS into top-level statements (handles nested @media blocks). */
function splitCss(css) {
  const out = []; let depth = 0, start = 0, inStr = null;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (inStr) { if (ch === inStr && css[i - 1] !== '\\') inStr = null; continue; }
    if (ch === '"' || ch === "'") inStr = ch;
    else if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) { out.push(css.slice(start, i + 1).trim()); start = i + 1; } }
    else if (ch === ';' && depth === 0) { out.push(css.slice(start, i + 1).trim()); start = i + 1; }
  }
  return out.filter(Boolean);
}

const slugOf = (file) => file.replace(/\.html$/, '');
const routeOf = (slug) => (slug === 'index' ? '/' : slug === '404' ? '/404' : '/' + slug.replace(/__?/g, (m) => (m === '_' ? '/' : '/')));

const cssRules = new Map(); // rule -> first page
const tokens = {};
const files = fs.readdirSync(HTML).filter((f) => f.endsWith('.html') && f !== 'this-page-does-not-exist.html');
for (const file of files) {
  const slug = slugOf(file);
  const html = fs.readFileSync(path.join(HTML, file), 'utf8');
  const doc = parse(html, { comment: false, blockTextElements: { script: true, style: true, pre: true, noscript: true } });

  // meta
  const head = doc.querySelector('head');
  const meta = { title: head.querySelector('title')?.text ?? '', metas: [], links: [] };
  for (const m of head.querySelectorAll('meta')) {
    const k = m.getAttribute('name') ?? m.getAttribute('property');
    if (k && !/^(generator|framer-search-index.*|viewport)$/.test(k)) meta.metas.push({ key: k, attr: m.getAttribute('name') ? 'name' : 'property', content: m.getAttribute('content')?.replace(/https:\/\/framerusercontent\.com\/images\/[^"?]+/g, (u) => localAsset(u)) });
  }
  for (const l of head.querySelectorAll('link')) {
    const rel = l.getAttribute('rel');
    if (/icon/.test(rel)) meta.links.push({ rel, href: localAsset(l.getAttribute('href')), media: l.getAttribute('media') ?? undefined });
  }

  // CSS (head + body <style>)
  for (const st of doc.querySelectorAll('style')) {
    const css = rewriteCssUrls(decodeCss(st.textContent));
    for (const r of splitCss(css)) if (!cssRules.has(r)) cssRules.set(r, slug);
    for (const m of css.matchAll(/(--token-[0-9a-f-]+)\s*:\s*([^;}]+)/g)) tokens[m[1]] ??= m[2].trim();
  }

  // appear animations
  const appearEl = doc.querySelector('#__framer__appearAnimationsContent');
  const appear = appearEl ? JSON.parse(appearEl.textContent) : {};
  const bpEl = doc.querySelector('#__framer__breakpoints');
  const breakpoints = bpEl ? JSON.parse(bpEl.textContent) : [];
  fs.writeFileSync(path.join(ROOT, 'reference/framer/appear', slug + '.json'), JSON.stringify(appear, null, 1));

  // body tree: children of #main
  const main = doc.querySelector('#main');
  const body = main.childNodes.map((c) => convert(c, 'div')).filter((c) => c !== null)
    .filter((n) => !(typeof n === 'object' && n.t === 'style')); // page-level <style> moved to framer.css
  // inline <style> inside body also go to the global sheet
  const pullStyles = (n) => { if (typeof n !== 'object') return n; if (n.c) n.c = n.c.filter((k) => { if (typeof k === 'object' && k.t === 'style') { for (const r of splitCss(k.css)) if (!cssRules.has(r)) cssRules.set(r, slug); return false; } return true; }).map(pullStyles); return n; };
  body.forEach(pullStyles);

  // <use href="#id"> icons resolve against #svg-templates, a sibling of #main in <body>.
  const tpl = doc.querySelector('#svg-templates');
  const svgTemplates = tpl ? convert(tpl, 'div') : null;

  const route = routeOf(slug);
  fs.writeFileSync(path.join(OUT_PAGES, slug + '.json'), JSON.stringify({ route, meta, appear, breakpoints, body, svgTemplates }));
  console.log(slug.padEnd(80), route);
}

// Drop Framer-runtime-only rules (badge, editor bar, noscript form helper).
const keep = [...cssRules.keys()].filter((r) => !/__framer-badge|framer-noscript|__framer-editorbar/.test(r));
// Color tokens live only in tokens.css (rebranding); strip their declarations here.
for (let i = 0; i < keep.length; i++) keep[i] = keep[i].replace(/--token-[0-9a-f-]+\s*:\s*[^;}]+;?/g, '');
// Cascade: every @media block goes after every unconditional rule. Framer emits a preset's base rule (its desktop
// values) then its breakpoint overrides, but a rule keeps the position of the FIRST page that carried it and pages
// inline their presets in their own order, so a base rule could land after its own override and win at every width.
// Measured: at 390 px the clone showed font-size 16 / line-height 19.2 / letter-spacing -0.16 where the original had
// 15 / 18 / -0.15, on 922 elements. Media queries of different breakpoints are mutually exclusive, so their relative
// order does not matter.
const isMedia = (r) => /^\s*@media/.test(r);
const ordered = [...keep.filter((r) => !isMedia(r)), ...keep.filter(isMedia)];
fs.writeFileSync(path.join(ROOT, 'src/styles/framer.css'), '/* Generated by scripts/extract.mjs from reference/html — do not edit by hand. */\n' + ordered.join('\n') + '\n');
fs.writeFileSync(path.join(ROOT, 'reference/framer/tokens.json'), JSON.stringify(tokens, null, 2));
fs.writeFileSync(path.join(ROOT, 'src/styles/tokens.css'), '/* Color tokens from the original (reference/framer/tokens.json). Rebrand here. */\n:root {\n' +
  Object.entries(tokens).map(([k, v]) => `  ${k}: ${v};`).join('\n') + '\n}\n');
fs.writeFileSync(path.join(ROOT, 'reference/framer/asset-urls.json'), JSON.stringify(Object.fromEntries(assetUrls), null, 1));
console.log(`pages ${files.length}, css rules ${keep.length}, tokens ${Object.keys(tokens).length}, assets ${assetUrls.size}`);
