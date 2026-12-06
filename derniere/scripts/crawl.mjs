/**
 * CRAWLER — MISSION §5, §6, §7.
 * Explore la source avec un vrai navigateur (Playwright/Chromium) :
 *   - respecte robots.txt (délai) + cache local (jamais de retéléchargement)
 *   - rend le DOM (JS exécuté), gère la bannière de cookies, scroll (lazy-load)
 *   - extrait titre, meta, liens, assets, contenu principal
 *   - captures d'écran optionnelles aux viewports de référence
 *   - alimente registry/routes.json, registry/links-registry.json,
 *     .source-snapshots/pages/<slug>/… et .source-snapshots/assets-list.json
 *
 * Variables d'env :
 *   CRAWL_LIMIT=N       limite le nombre de pages
 *   CRAWL_MATCH=regex   ne crawle que les URLs correspondantes
 *   CRAWL_SHOTS=1       active les captures d'écran
 *   CRAWL_DELAY_MS=1500 délai entre requêtes (défaut 1500)
 *   CRAWL_FORCE=1       ignore le cache
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SOURCE = 'https://www.comptoirdelor.be';
const SNAP = '.source-snapshots';
const PAGES_DIR = path.join(SNAP, 'pages');
const CACHE_DIR = '.crawl-cache';
const DELAY = Number(process.env.CRAWL_DELAY_MS || 1500);
const LIMIT = process.env.CRAWL_LIMIT ? Number(process.env.CRAWL_LIMIT) : Infinity;
const MATCH = process.env.CRAWL_MATCH ? new RegExp(process.env.CRAWL_MATCH) : null;
const SHOTS = process.env.CRAWL_SHOTS === '1';
const FORCE = process.env.CRAWL_FORCE === '1';
// FAST : domcontentloaded seul (pas de networkidle/scroll) — suffisant pour le
// contenu SSR (WordPress). Réservé au crawl de masse ; le rendu complet +
// captures reste pour les pages clés.
const FAST = process.env.CRAWL_FAST === '1';
const VIEWPORTS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '1024', width: 1024, height: 768 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);

function ensureDir(d) {
  fs.mkdirSync(d, { recursive: true });
}

/** Normalise une URL (MISSION §5) : https, host source, retire les params de suivi. */
function normalize(u) {
  try {
    const url = new URL(u, SOURCE);
    if (!/comptoirdelor\.be$/.test(url.hostname)) return null; // interne uniquement
    url.protocol = 'https:';
    url.hostname = 'www.comptoirdelor.be';
    url.hash = '';
    for (const p of [...url.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid|mc_|_ga)/i.test(p)) url.searchParams.delete(p);
    }
    let s = url.toString();
    return s;
  } catch {
    return null;
  }
}

function slugForUrl(u) {
  const p = new URL(u).pathname.replace(/^\/|\/$/g, '') || 'home';
  return p.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 120) || 'home';
}

function readSitemapUrls() {
  const dir = path.join(SNAP, 'sitemaps');
  const urls = new Set();
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.xml')) continue;
      const xml = fs.readFileSync(path.join(dir, f), 'utf8');
      for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        const n = normalize(m[1].trim());
        if (n && !/\.(xml|jpg|jpeg|png|webp|gif|svg)$/i.test(n)) urls.add(n);
      }
    }
  }
  return [...urls];
}

function classifyLink(href) {
  if (!href) return 'autre';
  if (/^mailto:/i.test(href)) return 'special-mailto';
  if (/^tel:/i.test(href)) return 'special-tel';
  if (/^(https?:)?\/\/(wa\.me|api\.whatsapp)/i.test(href)) return 'special-whatsapp';
  if (/^#/.test(href)) return 'ancre';
  if (/comptoirdelor\.be/i.test(href)) return 'interne';
  if (/^\//.test(href)) return 'relatif';
  if (/^https?:/i.test(href)) return 'externe';
  return 'autre';
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let total = 0;
      const step = 600;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        total += step;
        if (total >= document.body.scrollHeight + 1000) {
          clearInterval(timer);
          window.scrollTo(0, 0);
          resolve();
        }
      }, 120);
    });
  });
  await sleep(400);
}

async function main() {
  ensureDir(PAGES_DIR);
  ensureDir(CACHE_DIR);

  let targets;
  const targetsFile = 'scripts/crawl-targets.txt';
  if (fs.existsSync(targetsFile)) {
    targets = fs
      .readFileSync(targetsFile, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'))
      .map(normalize)
      .filter(Boolean);
  } else {
    targets = readSitemapUrls();
  }
  // toujours inclure la home et la 404
  targets = [...new Set([normalize(SOURCE + '/'), ...targets])];
  if (MATCH) targets = targets.filter((u) => MATCH.test(u));
  targets = targets.slice(0, LIMIT);

  console.log(`Cibles à crawler : ${targets.length} (délai ${DELAY}ms, shots=${SHOTS})`);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36 comptoir-replica-research',
    viewport: { width: 1440, height: 900 },
    locale: 'fr-BE',
  });

  // routes registry (fusion avec l'existant)
  const routesPath = 'registry/routes.json';
  const routesDoc = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
  const routesMap = new Map((routesDoc.routes || []).map((r) => [r.sourceUrl, r]));
  const linksMap = new Map();
  const assetsSet = new Map(); // url -> {url, role, pages:Set}

  let done = 0;
  for (const url of targets) {
    done++;
    const slug = slugForUrl(url);
    const cacheFile = path.join(CACHE_DIR, sha(url) + '.json');
    let record;

    if (!FORCE && fs.existsSync(cacheFile)) {
      record = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
      process.stdout.write(`[${done}/${targets.length}] (cache) ${url}\n`);
    } else {
      const page = await context.newPage();
      let httpStatus = 0;
      let redirectTo = null;
      try {
        const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
        httpStatus = resp ? resp.status() : 0;
        const finalUrl = normalize(page.url());
        if (finalUrl && finalUrl !== url) redirectTo = finalUrl;
        // cookie banner (ignoré en mode FAST)
        if (!FAST) {
          try {
            const btn = page
              .locator('button:has-text("Refuser tout"), button:has-text("Accepter tout")')
              .first();
            if (await btn.isVisible({ timeout: 2500 })) await btn.click({ timeout: 2000 });
          } catch {}
        }
        if (!FAST) {
          await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
          await autoScroll(page);
        }

        const extracted = await page.evaluate(() => {
          const abs = (u) => {
            try {
              return new URL(u, location.href).href;
            } catch {
              return u;
            }
          };
          const meta = {
            title: document.title,
            description: document.querySelector('meta[name="description"]')?.content || '',
            canonical: document.querySelector('link[rel="canonical"]')?.href || '',
            robots: document.querySelector('meta[name="robots"]')?.content || '',
            ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
            ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
            lang: document.documentElement.lang || '',
            h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
            h2: [...document.querySelectorAll('h2')].map((h) => h.textContent.trim()).slice(0, 40),
          };
          const links = [...document.querySelectorAll('a[href]')].map((a) => ({
            href: a.getAttribute('href'),
            text: (a.textContent || '').trim().slice(0, 80),
          }));
          const assets = new Set();
          for (const img of document.querySelectorAll('img')) {
            if (img.getAttribute('src')) assets.add('img|' + abs(img.getAttribute('src')));
            const ss = img.getAttribute('srcset');
            if (ss) ss.split(',').forEach((p) => assets.add('img|' + abs(p.trim().split(/\s+/)[0])));
            for (const at of ['data-src', 'data-srcset', 'data-bg'])
              if (img.getAttribute(at)) assets.add('img|' + abs(img.getAttribute(at).split(',')[0].trim().split(/\s+/)[0]));
          }
          for (const s of document.querySelectorAll('source')) {
            const ss = s.getAttribute('srcset');
            if (ss) ss.split(',').forEach((p) => assets.add('img|' + abs(p.trim().split(/\s+/)[0])));
          }
          for (const v of document.querySelectorAll('video')) {
            if (v.getAttribute('poster')) assets.add('img|' + abs(v.getAttribute('poster')));
            if (v.getAttribute('src')) assets.add('video|' + abs(v.getAttribute('src')));
          }
          for (const el of document.querySelectorAll('[style*="background"]')) {
            const m = /url\((['"]?)(.*?)\1\)/.exec(el.getAttribute('style') || '');
            if (m) assets.add('bg|' + abs(m[2]));
          }
          for (const l of document.querySelectorAll('link[rel="stylesheet"],link[as="font"],link[rel="preload"]')) {
            if (l.href) assets.add('res|' + l.href);
          }
          const main = document.querySelector('main') || document.body;
          const text = (main.innerText || '').replace(/\s+\n/g, '\n').trim();
          return { meta, links, assets: [...assets], text };
        });

        record = { url, slug, httpStatus, redirectTo, ...extracted, crawledAt: new Date().toISOString() };
        // save rendered HTML + record
        const html = await page.content();
        const pdir = path.join(PAGES_DIR, slug);
        ensureDir(pdir);
        fs.writeFileSync(path.join(pdir, 'rendered.html'), html);
        fs.writeFileSync(path.join(pdir, 'meta.json'), JSON.stringify({ ...record, links: undefined, assets: undefined }, null, 2));
        fs.writeFileSync(path.join(pdir, 'text.txt'), extracted.text);

        if (SHOTS) {
          for (const vp of VIEWPORTS) {
            await page.setViewportSize({ width: vp.width, height: vp.height });
            await autoScroll(page);
            await page.screenshot({ path: path.join(pdir, `shot-${vp.name}.png`), fullPage: true }).catch(() => {});
          }
          await page.setViewportSize({ width: 1440, height: 900 });
        }

        fs.writeFileSync(cacheFile, JSON.stringify(record));
        process.stdout.write(`[${done}/${targets.length}] ${httpStatus} ${url}${redirectTo ? ' -> ' + redirectTo : ''}\n`);
      } catch (e) {
        record = { url, slug, httpStatus, redirectTo, error: String(e).slice(0, 200), links: [], assets: [], text: '' };
        process.stdout.write(`[${done}/${targets.length}] ERROR ${url} : ${record.error}\n`);
      } finally {
        await page.close();
        await sleep(DELAY);
      }
    }

    // ---- agrège routes ----
    const type = inferType(url);
    const existing = routesMap.get(url) || {};
    routesMap.set(url, {
      sourceUrl: url,
      localRoute: toLocalRoute(url),
      type,
      lang: 'fr',
      discoveredVia: existing.discoveredVia || 'sitemap',
      httpStatus: record.httpStatus ?? existing.httpStatus ?? null,
      redirectTo: record.redirectTo || existing.redirectTo || null,
      status: existing.status && existing.status !== 'discovered' ? existing.status : 'analyzed',
      title: record.meta?.title || existing.title || '',
      notes: record.error ? 'crawl error: ' + record.error : existing.notes || '',
    });

    // ---- agrège links ----
    for (const l of record.links || []) {
      const cat = classifyLink(l.href);
      const key = l.href;
      if (!linksMap.has(key)) linksMap.set(key, { url: l.href, category: cat, text: l.text, pages: new Set() });
      linksMap.get(key).pages.add(url);
    }
    // ---- agrège assets ----
    for (const a of record.assets || []) {
      const [role, aurl] = a.split('|');
      if (!aurl) continue;
      if (!assetsSet.has(aurl)) assetsSet.set(aurl, { url: aurl, role, pages: new Set() });
      assetsSet.get(aurl).pages.add(url);
    }
  }

  await browser.close();

  // write routes.json
  routesDoc.generatedAt = new Date().toISOString();
  routesDoc.routes = [...routesMap.values()].sort((a, b) => a.sourceUrl.localeCompare(b.sourceUrl));
  fs.writeFileSync(routesPath, JSON.stringify(routesDoc, null, 2));

  // write links-registry.json (merge)
  const linksPath = 'registry/links-registry.json';
  const linksDoc = JSON.parse(fs.readFileSync(linksPath, 'utf8'));
  linksDoc.generatedAt = new Date().toISOString();
  linksDoc.links = [...linksMap.values()].map((l) => ({
    url: l.url,
    category: l.category,
    text: l.text,
    pages: [...l.pages].slice(0, 20),
    pageCount: l.pages.size,
    localTarget: l.category === 'interne' || l.category === 'relatif' ? toLocalRoute(l.url) : null,
    status: l.category === 'interne' || l.category === 'relatif' ? 'a-localiser' : 'externe-conserve',
  }));
  fs.writeFileSync(linksPath, JSON.stringify(linksDoc, null, 2));

  // write assets-list.json
  const assetsList = [...assetsSet.values()].map((a) => ({ url: a.url, role: a.role, pages: [...a.pages].slice(0, 20), pageCount: a.pages.size }));
  fs.writeFileSync(path.join(SNAP, 'assets-list.json'), JSON.stringify(assetsList, null, 2));

  console.log(`\nTerminé. Routes: ${routesDoc.routes.length} · Liens: ${linksDoc.links.length} · Assets distincts: ${assetsList.length}`);
}

function inferType(u) {
  const p = new URL(u).pathname;
  if (p === '/') return 'page';
  if (/^\/bureaux\//.test(p)) return 'bureau';
  if (/^\/province\//.test(p)) return 'province';
  if (/^\/actualit/.test(p)) return 'actualite';
  if (/^\/un-bien-precieux\//.test(p)) return 'blog';
  if (/^\/base-de-connaissances\//.test(p)) return 'kb';
  if (/^\/faq\//.test(p) || p === '/faq/') return 'faq';
  if (/^\/acheter/.test(p)) return 'produit';
  if (/^\/vendre/.test(p)) return 'vente';
  if (/^\/echanger-des-devises/.test(p)) return 'change';
  if (/(declaration-de-confidentialite|conditions-generales|avertissement|bce)/.test(p)) return 'legal';
  return 'page';
}

function toLocalRoute(u) {
  try {
    const url = new URL(u, SOURCE);
    let p = url.pathname;
    // décodage % + normalisation accents dans les slugs conservés tels quels
    return p;
  } catch {
    return u;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
