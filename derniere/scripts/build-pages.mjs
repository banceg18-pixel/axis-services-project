/**
 * Extrait toutes les pages de contenu crawlées vers content/pages.json
 * (hors templates dédiés : home, bureaux, actualités, province, formulaires).
 * Chaque page : slug, title, intro, headerImage, seo, body HTML assaini + localisé.
 * MISSION §7, §19, §30.
 */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { localPathFor, isSourceAsset } from './lib/asset-path.mjs';
import { sanitizeHtml } from './lib/sanitize.mjs';
import { mergeAssetSources } from './lib/asset-sources.mjs';

const PAGES = '.source-snapshots/pages';
const OUT = 'content/pages.json';

// slugs gérés par des routes dédiées (à exclure du rendu générique)
const DEDICATED = new Set([
  '/',
  '/bureaux/',
  '/actualites/',
  '/actualités/',
  '/planifiez-votre-rendez-vous/',
  '/contact/',
  '/estimation-gratuite/',
  '/faq/',
]);
function isDedicated(pathname) {
  if (DEDICATED.has(pathname)) return true;
  return (
    /^\/bureaux\//.test(pathname) ||
    /^\/province\//.test(pathname) ||
    /^\/actualit/.test(pathname)
  );
}

const dirs = fs.readdirSync(PAGES);
const pages = [];
const assetSources = {};
let skipped = 0;

for (const dir of dirs) {
  const htmlPath = path.join(PAGES, dir, 'rendered.html');
  const metaPath = path.join(PAGES, dir, 'meta.json');
  if (!fs.existsSync(htmlPath) || !fs.existsSync(metaPath)) continue;
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  if (!meta.url) continue;
  const pathname = new URL(meta.url).pathname;
  if (meta.httpStatus && meta.httpStatus >= 400) { skipped++; continue; }
  if (meta.redirectTo) { skipped++; continue; }
  if (isDedicated(pathname)) { skipped++; continue; }

  const html = fs.readFileSync(htmlPath, 'utf8');
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const main = doc.querySelector('main') || doc.body;
  if (pages.length % 25 === 0 && pages.length) console.log(`  ${pages.length} pages extraites…`);

  // Page header
  const header = main.querySelector('.glb-pagina-header, .hero-header, .pagina-header');
  let title = '';
  let intro = '';
  let headerImage = null;
  if (header) {
    title = (header.querySelector('h1')?.textContent || '').replace(/\s+/g, ' ').trim();
    intro = (header.querySelector('p')?.textContent || '').replace(/\s+/g, ' ').trim();
    const src = header.querySelector('img')?.getAttribute('src') || header.querySelector('source')?.getAttribute('srcset') || '';
    const firstSrc = src.split(',')[0]?.trim().split(/\s+/)[0];
    if (firstSrc && isSourceAsset(firstSrc)) {
      headerImage = localPathFor(firstSrc);
      assetSources[headerImage] = new URL(firstSrc, 'https://www.comptoirdelor.be').href;
    }
    header.remove();
  }
  if (!title) title = (meta.meta?.h1?.[0] || meta.meta?.title || '').replace(/\s*\|\s*Comptoir.*$/i, '').trim();

  // Corps : on retire nav/scripts/le finder de bureaux/les blocs dynamiques lourds
  main.querySelectorAll('script,style,nav,form,.glb-locaties,.location-finder,.glb-laatste-nieuws').forEach((n) => n.remove());
  const imageSources = {};
  const body = sanitizeHtml(main, doc, imageSources);
  Object.assign(assetSources, imageSources);

  const slug = pathname;
  dom.window.close(); // libère la mémoire (évite l'OOM sur ~450 pages)
  if (!title || body.length < 20) { skipped++; continue; }

  pages.push({
    slug,
    title,
    intro,
    headerImage,
    seoTitle: (meta.meta?.title || '').trim(),
    seoDescription: (meta.meta?.description || '').trim(),
    body,
  });
}

pages.sort((a, b) => a.slug.localeCompare(b.slug));
mergeAssetSources(assetSources);
fs.writeFileSync(OUT, JSON.stringify(pages, null, 2));
console.log(`content/pages.json : ${pages.length} pages (ignorées : ${skipped})`);
console.log('Exemples :', pages.slice(0, 5).map((p) => p.slug).join(', '));
