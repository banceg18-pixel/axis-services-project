// Recursive crawler for comptoirdelor.be replication project.
// Downloads HTML pages + assets (images, fonts, css-referenced backgrounds) locally,
// deduplicates identical files by content hash, and builds a sitemap.json.

import { mkdir, writeFile, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as cheerio from "cheerio";

const ORIGIN = "https://www.comptoirdelor.be";
const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "crawl-data", "raw-html");
const CSS_DIR = path.join(ROOT, "crawl-data", "raw-css");
const SITEMAP_PATH = path.join(ROOT, "crawl-data", "sitemap.json");
const HASHES_PATH = path.join(ROOT, "crawl-data", "asset-hashes.json");
const PUBLIC_DIR = path.join(ROOT, "public");

const MAX_PAGES = 400;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 ComptoirReplicationBot/1.0";

/** @type {Map<string,string>} sha256 -> local public path */
let assetHashes = new Map();
/** @type {Map<string,{status:string,discoveredOn:string[],title?:string}>} */
const sitemap = new Map();
const visited = new Set();
const queue = [];

function log(...args) {
  console.log(...args);
}

async function ensureDirs() {
  for (const d of [
    RAW_DIR,
    CSS_DIR,
    path.dirname(SITEMAP_PATH),
    path.join(PUBLIC_DIR, "images"),
    path.join(PUBLIC_DIR, "icons"),
    path.join(PUBLIC_DIR, "fonts"),
    path.join(PUBLIC_DIR, "videos"),
  ]) {
    await mkdir(d, { recursive: true });
  }
}

async function loadHashes() {
  if (existsSync(HASHES_PATH)) {
    const raw = JSON.parse(await readFile(HASHES_PATH, "utf-8"));
    assetHashes = new Map(Object.entries(raw));
  }
}

async function saveHashes() {
  await writeFile(
    HASHES_PATH,
    JSON.stringify(Object.fromEntries(assetHashes), null, 2)
  );
}

async function saveSitemap() {
  await writeFile(
    SITEMAP_PATH,
    JSON.stringify(Object.fromEntries(sitemap), null, 2)
  );
}

function normalizeUrl(href, base) {
  try {
    const u = new URL(href, base);
    u.hash = "";
    // strip trailing index-like query junk that doesn't change content, keep others
    return u.toString();
  } catch {
    return null;
  }
}

function isSameOrigin(u) {
  try {
    return new URL(u).origin === ORIGIN;
  } catch {
    return false;
  }
}

function isAssetLikely(u) {
  return /\.(jpe?g|png|gif|webp|avif|svg|ico|css|js|woff2?|ttf|eot|mp4|webm|mp3|pdf|json)(\?|#|$)/i.test(
    u
  );
}

function routeSlugFromUrl(u) {
  const { pathname } = new URL(u);
  if (pathname === "/" || pathname === "") return "home";
  return pathname.replace(/^\/|\/$/g, "").replace(/\//g, "__") || "home";
}

async function fetchText(u) {
  const res = await fetch(u, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/html,*/*" },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${u}`);
  const finalUrl = res.url || u;
  const text = await res.text();
  return { text, finalUrl, contentType: res.headers.get("content-type") || "" };
}

async function fetchBuffer(u) {
  const res = await fetch(u, {
    headers: { "User-Agent": USER_AGENT },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${u}`);
  const buf = Buffer.from(await res.arrayBuffer());
  const contentType = res.headers.get("content-type") || "";
  return { buf, contentType, finalUrl: res.url || u };
}

function extFromContentTypeOrUrl(u, contentType) {
  const urlExt = path.extname(new URL(u).pathname).split("?")[0];
  if (urlExt && urlExt.length <= 6) return urlExt;
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("jpeg")) return ".jpg";
  if (contentType.includes("gif")) return ".gif";
  if (contentType.includes("webp")) return ".webp";
  if (contentType.includes("svg")) return ".svg";
  if (contentType.includes("woff2")) return ".woff2";
  if (contentType.includes("woff")) return ".woff";
  if (contentType.includes("ttf") || contentType.includes("truetype")) return ".ttf";
  if (contentType.includes("mp4")) return ".mp4";
  return "";
}

function categoryDir(u, contentType) {
  if (/\.(woff2?|ttf|eot|otf)(\?|#|$)/i.test(u) || contentType.includes("font")) {
    return "fonts";
  }
  if (/\.(mp4|webm)(\?|#|$)/i.test(u)) return "videos";
  if (/logo|icon|favicon/i.test(u)) return "icons";
  return "images";
}

/**
 * Downloads a binary asset (image/font/video), dedupes by sha256, returns local public path.
 */
async function downloadAsset(assetUrl, pageUrl) {
  const abs = normalizeUrl(assetUrl, pageUrl);
  if (!abs) return null;
  if (abs.startsWith("data:")) return null; // inline data URIs left as-is

  try {
    const { buf, contentType } = await fetchBuffer(abs);
    const hash = crypto.createHash("sha256").update(buf).digest("hex");
    if (assetHashes.has(hash)) {
      return assetHashes.get(hash);
    }
    const dir = categoryDir(abs, contentType);
    const ext = extFromContentTypeOrUrl(abs, contentType) || "";
    const baseName = path
      .basename(new URL(abs).pathname)
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 60) || "asset";
    const fileName = `${baseName}-${hash.slice(0, 10)}${ext}`;
    const localRel = `/${dir}/${fileName}`;
    const localAbs = path.join(PUBLIC_DIR, dir, fileName);
    if (!existsSync(localAbs)) {
      await writeFile(localAbs, buf);
    }
    assetHashes.set(hash, localRel);
    return localRel;
  } catch (err) {
    log(`  ! asset failed: ${abs} (${err.message})`);
    return null;
  }
}

/** Extract url(...) references from raw CSS text and download them, returning rewritten CSS. */
async function processCss(cssText, cssUrl) {
  const urlRegex = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  const replacements = [];
  let match;
  while ((match = urlRegex.exec(cssText))) {
    const raw = match[2];
    if (raw.startsWith("data:")) continue;
    replacements.push(raw);
  }
  let rewritten = cssText;
  for (const raw of [...new Set(replacements)]) {
    const local = await downloadAsset(raw, cssUrl);
    if (local) {
      rewritten = rewritten.split(raw).join(local);
    }
  }
  return rewritten;
}

async function processPage(pageUrl, discoveredFrom) {
  const slug = routeSlugFromUrl(pageUrl);
  log(`\n=> Crawling [${slug}] ${pageUrl}`);
  let html, finalUrl;
  try {
    const r = await fetchText(pageUrl);
    html = r.text;
    finalUrl = r.finalUrl;
  } catch (err) {
    log(`  ! page fetch failed: ${err.message}`);
    sitemap.set(pageUrl, {
      status: "error",
      error: err.message,
      discoveredOn: discoveredFrom,
    });
    return [];
  }

  if (finalUrl && isSameOrigin(finalUrl) && finalUrl !== pageUrl) {
    // redirected within same origin; record under final url too
  }

  const $ = cheerio.load(html);
  const title = $("title").first().text().trim();

  await writeFile(path.join(RAW_DIR, `${slug}.html`), html, "utf-8");

  // --- extract internal links ---
  const newLinks = new Set();
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href) return;
    if (/^(mailto:|tel:|javascript:|#)/i.test(href)) return;
    const abs = normalizeUrl(href, finalUrl);
    if (!abs) return;
    if (isSameOrigin(abs) && !isAssetLikely(abs)) {
      newLinks.add(abs.split("#")[0]);
    }
  });

  // --- extract & download image assets ---
  const imgSelectors = "img, source";
  const imgTasks = [];
  $(imgSelectors).each((_, el) => {
    const $el = $(el);
    for (const attr of ["src", "data-src", "poster"]) {
      const v = $el.attr(attr);
      if (v) imgTasks.push(downloadAsset(v, finalUrl));
    }
    const srcset = $el.attr("srcset") || $el.attr("data-srcset");
    if (srcset) {
      const parts = srcset.split(",").map((s) => s.trim().split(/\s+/)[0]);
      for (const p of parts) imgTasks.push(downloadAsset(p, finalUrl));
    }
  });
  // inline style background-image
  $("[style]").each((_, el) => {
    const style = $(el).attr("style") || "";
    const m = style.match(/url\(([^)]+)\)/);
    if (m) imgTasks.push(downloadAsset(m[1].replace(/['"]/g, ""), finalUrl));
  });
  await Promise.all(imgTasks);

  // --- extract & download stylesheets, then their url() references ---
  const cssLinks = [];
  $('link[rel="stylesheet"]').each((_, el) => {
    const href = $(el).attr("href");
    if (href) cssLinks.push(normalizeUrl(href, finalUrl));
  });
  for (const cssUrl of cssLinks) {
    if (!cssUrl) continue;
    try {
      const { text } = await fetchText(cssUrl);
      const rewritten = await processCss(text, cssUrl);
      const cssName =
        path.basename(new URL(cssUrl).pathname).replace(/[^a-zA-Z0-9_.-]/g, "-") ||
        `${crypto.createHash("sha256").update(cssUrl).digest("hex").slice(0, 8)}.css`;
      await writeFile(path.join(CSS_DIR, cssName), rewritten, "utf-8");
    } catch (err) {
      log(`  ! css failed: ${cssUrl} (${err.message})`);
    }
  }

  sitemap.set(finalUrl || pageUrl, {
    status: "crawled",
    title,
    discoveredOn: discoveredFrom,
    slug,
  });

  return [...newLinks];
}

async function main() {
  await ensureDirs();
  await loadHashes();

  queue.push({ url: `${ORIGIN}/`, from: ["seed"] });
  visited.add(`${ORIGIN}/`);

  let processedCount = 0;
  while (queue.length && processedCount < MAX_PAGES) {
    const { url, from } = queue.shift();
    const newLinks = await processPage(url, from);
    processedCount++;

    for (const link of newLinks) {
      const clean = link.replace(/\/$/, "") + "/";
      const normalized = clean === "//" ? `${ORIGIN}/` : clean;
      if (!visited.has(normalized) && !visited.has(link)) {
        visited.add(normalized);
        queue.push({ url: link, from: [url] });
      }
    }

    if (processedCount % 5 === 0) {
      await saveHashes();
      await saveSitemap();
      log(`\n--- progress: ${processedCount} pages crawled, ${queue.length} queued, ${assetHashes.size} unique assets ---`);
    }
  }

  await saveHashes();
  await saveSitemap();
  log(`\nDONE. Pages crawled: ${processedCount}. Unique assets: ${assetHashes.size}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
