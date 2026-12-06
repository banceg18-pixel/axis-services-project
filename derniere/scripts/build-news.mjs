/**
 * Extrait les actualités depuis les pages crawlées vers content/news.json.
 * Contenu HTML assaini (liste blanche de balises) + liens internes localisés.
 * MISSION §19, §34.6.
 */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { localPathFor } from './lib/asset-path.mjs';
import { mergeAssetSources } from './lib/asset-sources.mjs';

const PAGES = '.source-snapshots/pages';
const OUT = 'content/news.json';
const SOURCE_HOSTS = /(^|\.)comptoirdelor\.be$/i;

const ALLOWED = new Set(['P', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'A', 'STRONG', 'EM', 'B', 'I', 'BR', 'BLOCKQUOTE', 'FIGURE', 'FIGCAPTION']);

function localizeHref(href) {
  if (!href) return href;
  try {
    const u = new URL(href, 'https://www.comptoirdelor.be');
    if (SOURCE_HOSTS.test(u.hostname)) return u.pathname + u.search + u.hash;
  } catch {}
  return href;
}

function sanitize(node, doc) {
  const out = doc.createElement('div');
  for (const child of [...node.childNodes]) {
    cleanInto(child, out, doc);
  }
  return out.innerHTML.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
}

function cleanInto(node, parent, doc) {
  if (node.nodeType === 3) {
    parent.appendChild(doc.createTextNode(node.textContent));
    return;
  }
  if (node.nodeType !== 1) return;
  const tag = node.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NAV') return;
  if (ALLOWED.has(tag)) {
    const el = doc.createElement(tag.toLowerCase());
    if (tag === 'A') {
      const href = localizeHref(node.getAttribute('href'));
      if (href) el.setAttribute('href', href);
      if (/^https?:/i.test(href || '')) {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      }
    }
    for (const c of [...node.childNodes]) cleanInto(c, el, doc);
    // drop empty paragraphs
    if ((tag === 'P' || tag === 'LI') && !el.textContent.trim() && !el.querySelector('img')) return;
    parent.appendChild(el);
  } else {
    // unwrap: keep children
    for (const c of [...node.childNodes]) cleanInto(c, parent, doc);
  }
}

const dirs = fs.readdirSync(PAGES).filter((d) => /^actualit/.test(d));
const articles = [];
const assetSources = {};

for (const dir of dirs) {
  const htmlPath = path.join(PAGES, dir, 'rendered.html');
  const metaPath = path.join(PAGES, dir, 'meta.json');
  if (!fs.existsSync(htmlPath) || !fs.existsSync(metaPath)) continue;
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  if (meta.httpStatus && meta.httpStatus >= 400) continue;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const url = meta.url || '';
  const slug = url.replace(/\/$/, '').split('/').pop();
  const title = (meta.meta?.h1?.[0] || meta.meta?.title || '').replace(/\s*\|\s*Comptoir.*$/, '').trim();
  const excerpt = meta.meta?.description || '';
  const imageSource = meta.meta?.ogImage || '';
  const image = imageSource ? localPathFor(imageSource) : '';

  // date
  let date = '';
  const m = html.match(/"datePublished":"([^"]+)"/);
  if (m) date = m[1];
  const dObj = date ? new Date(date) : null;
  const dateDisplay = dObj
    ? `${String(dObj.getDate()).padStart(2, '0')}-${String(dObj.getMonth() + 1).padStart(2, '0')}-${dObj.getFullYear()}`
    : '';

  // body : concat des tekstblok, sinon .entry-content, sinon <main>
  let contentHtml = '';
  const blocks = doc.querySelectorAll('.glb-tekstblok .content-container, .glb-tekstblok .container, .glb-tekstblok');
  const seen = new Set();
  const containers = blocks.length ? [doc.querySelector('main') || doc.body] : [doc.querySelector('main') || doc.body];
  // Prefer explicit tekstblok blocks
  if (blocks.length) {
    const parts = [];
    doc.querySelectorAll('.glb-tekstblok').forEach((b) => {
      const inner = b.querySelector('.content-container') || b.querySelector('.container') || b;
      const key = inner.textContent.trim().slice(0, 40);
      if (seen.has(key)) return;
      seen.add(key);
      parts.push(sanitize(inner, doc));
    });
    contentHtml = parts.join('\n');
  } else {
    contentHtml = sanitize(containers[0], doc);
  }

  if (!slug || !title) continue;
  if (image && imageSource) assetSources[image] = imageSource;
  articles.push({ slug, title, excerpt, date, dateDisplay, image, imageAlt: title, contentHtml, category: 'Actualités' });
}

articles.sort((a, b) => (a.date < b.date ? 1 : -1));
mergeAssetSources(assetSources);
fs.writeFileSync(OUT, JSON.stringify(articles, null, 2));
console.log('content/news.json :', articles.length, 'articles');
console.log('Exemple:', articles[0]?.slug, '|', articles[0]?.dateDisplay, '|', (articles[0]?.contentHtml || '').length, 'chars HTML');
