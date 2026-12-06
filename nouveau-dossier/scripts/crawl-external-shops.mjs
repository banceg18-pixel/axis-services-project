// Snapshots the third-party shop/marketplace pages linked from the "Acheter"
// section (shop-comptoirdelor.be, the pre-owned/Reclaimed watch & jewelry
// resale catalog, and the Goudwisselkantoor live auction house) as static
// local pages, the same way the main site was replicated. These are genuinely
// separate commercial platforms (own domain, own checkout/bidding backend),
// so they get their own route namespace instead of being folded into the
// main site's routes:
//   shop-comptoirdelor.be, shop-goudwisselkantoor.nl        -> /boutique/...
//   pre-owned.goudwisselkantoor.nl, reclaimed.nl,
//   www.goudwisselkantoor.nl/merken/*                       -> /occasion/...
//   veiling.goudwisselkantoor.nl                             -> /encheres/...
//
// Usage: node scripts/crawl-external-shops.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { downloadAsset, saveHashes } from "./lib/download-asset.mjs";

const ROOT = process.cwd();
const BLOCKS_DIR = path.join(ROOT, "crawl-data", "blocks");
const RAW_DIR = path.join(ROOT, "crawl-data", "raw-html");
const DOCS_DIR = path.join(ROOT, "public", "documents");
const LINKMAP_PATH = path.join(ROOT, "crawl-data", "external-link-map.json");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const HEADERS = {
  "User-Agent": UA,
  "Accept-Language": "fr-BE,fr;q=0.9,nl;q=0.8,en;q=0.7",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

const TRACKED_HOST_RE =
  /^(www\.)?(shop-comptoirdelor\.be|shop-goudwisselkantoor\.nl|pre-owned\.goudwisselkantoor\.nl|reclaimed\.nl|goudwisselkantoor\.nl|veiling\.goudwisselkantoor\.nl)$/i;

function prefixForHost(hostname) {
  const h = hostname.replace(/^www\./i, "").toLowerCase();
  if (h === "shop-comptoirdelor.be" || h === "shop-goudwisselkantoor.nl") return "boutique";
  if (h === "pre-owned.goudwisselkantoor.nl" || h === "reclaimed.nl" || h === "goudwisselkantoor.nl") return "occasion";
  if (h === "veiling.goudwisselkantoor.nl") return "encheres";
  return null;
}

// Non-canonical utility endpoints (search/filter) — not worth snapshotting as
// their own page; point straight at the closest real local page instead.
const REDIRECT_OVERRIDES = [
  { test: (u) => /\/cherche\?/i.test(u.pathname + u.search) && /shop-comptoirdelor\.be/i.test(u.hostname), to: "/boutique/achat-or/lingots/" },
  { test: (u) => /\/module\/iqitsearch\/searchiqit/i.test(u.pathname) && /reclaimed\.nl/i.test(u.hostname), to: "/occasion/" },
];

function pathToSegments(pathname) {
  return pathname.split("/").filter(Boolean).map((seg) => {
    try {
      // re-encode consistently (decode then encode) so accented/percent-encoded
      // source segments end up as a single canonical folder-safe form
      return encodeURIComponent(decodeURIComponent(seg));
    } catch {
      return seg;
    }
  });
}

function slugFor(prefix, segments) {
  return [prefix, ...segments].join("__");
}

function localHrefFor(prefix, segments) {
  return "/" + [prefix, ...segments.map((s) => decodeURIComponent(s))].join("/") + "/";
}

async function fetchText(url) {
  const res = await fetch(url, { headers: HEADERS, redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return { text: await res.text(), finalUrl: res.url };
}

async function fetchBinary(url) {
  const res = await fetch(url, { headers: HEADERS, redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

function collectExternalHrefs() {
  const urls = new Set();
  for (const f of readdirSync(BLOCKS_DIR)) {
    if (!f.endsWith(".json")) continue;
    const blocks = JSON.parse(readFileSync(path.join(BLOCKS_DIR, f), "utf-8"));
    const all = blocks.map((b) => b.html).join("");
    const hrefs = [...all.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
    for (const h of hrefs) {
      try {
        const u = new URL(h);
        if (TRACKED_HOST_RE.test(u.hostname)) urls.add(u.toString());
      } catch {
        /* relative href, ignore */
      }
    }
  }
  return [...urls];
}

async function sanitizeExternal($, root, pageUrl, rewriteHref) {
  $(root).find("script, noscript, link[rel=preconnect], form, iframe").remove();
  $(root)
    .find("[onclick], [onload], [onerror]")
    .removeAttr("onclick")
    .removeAttr("onload")
    .removeAttr("onerror");

  for (const el of $(root).find("img, source, video").toArray()) {
    const $el = $(el);
    for (const attr of ["src", "data-src", "poster"]) {
      const v = $el.attr(attr);
      if (v) {
        const local = await downloadAsset(v, pageUrl);
        if (local) $el.attr(attr, local);
      }
    }
    const srcset = $el.attr("srcset");
    if (srcset) {
      const parts = srcset.split(",").map((p) => p.trim().split(/\s+/));
      const rewritten = [];
      for (const [u, size] of parts) {
        const local = await downloadAsset(u, pageUrl);
        rewritten.push([local || u, size].filter(Boolean).join(" "));
      }
      $el.attr("srcset", rewritten.join(", "));
    }
  }

  for (const el of $(root).find("[style]").toArray()) {
    const $el = $(el);
    const style = $el.attr("style") || "";
    const urls = [...style.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1].trim().replace(/^['"]|['"]$/g, ""));
    let rewritten = style;
    for (const raw of urls) {
      const local = await downloadAsset(raw, pageUrl);
      if (local) rewritten = rewritten.split(raw).join(local);
    }
    $el.attr("style", rewritten);
  }

  $(root)
    .find("a[href]")
    .each((_, el) => {
      const $el = $(el);
      $el.attr("href", rewriteHref($el.attr("href")));
    });
}

const MAX_PASSES = 10;

async function main() {
  mkdirSync(RAW_DIR, { recursive: true });
  mkdirSync(BLOCKS_DIR, { recursive: true });
  mkdirSync(DOCS_DIR, { recursive: true });

  /** @type {Record<string,string>} original absolute URL -> local href */
  const linkMap = existsSync(LINKMAP_PATH) ? JSON.parse(readFileSync(LINKMAP_PATH, "utf-8")) : {};
  const processedSlugs = new Set();

  for (let pass = 1; pass <= MAX_PASSES; pass++) {
    const allUrls = collectExternalHrefs();
    const externalUrls = allUrls.filter((u) => !linkMap[u]);
    console.log(`\n=== Pass ${pass}: ${allUrls.length} tracked URLs total, ${externalUrls.length} new/unresolved ===`);
    if (externalUrls.length === 0) {
      console.log("No new references found — recursion converged.");
      break;
    }
    await runPass(externalUrls, linkMap, processedSlugs);
    writeFileSync(LINKMAP_PATH, JSON.stringify(linkMap, null, 2));
    await saveHashes();
    relinkAll(linkMap);
    if (pass === MAX_PASSES) {
      console.log(`Reached the ${MAX_PASSES}-pass safety cap — some references may remain.`);
    }
  }

  console.log(`\nDone. ${processedSlugs.size} unique external pages replicated.`);
}

function relinkAll(linkMap) {
  const lookup = new Map();
  for (const [k, v] of Object.entries(linkMap)) {
    lookup.set(k, v);
    lookup.set(k.replace(/&/g, "&amp;"), v);
  }
  let linksRewritten = 0;
  let filesChanged = 0;
  for (const f of readdirSync(BLOCKS_DIR)) {
    if (!f.endsWith(".json")) continue;
    const filePath = path.join(BLOCKS_DIR, f);
    const raw = readFileSync(filePath, "utf-8");
    let changed = false;
    const rewritten = raw.replace(/href=\\?"([^"\\]+)\\?"/g, (whole, href) => {
      const target = lookup.get(href);
      if (target) {
        changed = true;
        linksRewritten++;
        return whole.replace(href, target);
      }
      return whole;
    });
    if (changed) {
      writeFileSync(filePath, rewritten, "utf-8");
      filesChanged++;
    }
  }
  console.log(`  relinked ${linksRewritten} hrefs across ${filesChanged} files.`);
}

const CONCURRENCY = 16;

async function runPass(externalUrls, linkMap, processedSlugs) {

  function rewriteHrefGeneric(href) {
    if (!href) return href;
    if (/^(mailto:|tel:|#|javascript:)/i.test(href)) return href;
    let u;
    try {
      u = new URL(href);
    } catch {
      return href; // already relative/local
    }
    const norm = u.toString();
    if (linkMap[norm]) return linkMap[norm];
    // strip amp-encoded variant too
    const norm2 = norm.replace(/&amp;/g, "&");
    if (linkMap[norm2]) return linkMap[norm2];
    return href; // untracked external link — leave as-is
  }

  let done = 0;

  async function processOne(rawUrl) {
    let u;
    try {
      u = new URL(rawUrl);
    } catch {
      return;
    }
    if (linkMap[rawUrl]) return; // already resolved (e.g. via override)

    const override = REDIRECT_OVERRIDES.find((o) => o.test(u));
    if (override) {
      linkMap[rawUrl] = override.to;
      return;
    }

    // PDF / binary documents
    if (/\.pdf$/i.test(u.pathname)) {
      try {
        const buf = await fetchBinary(u.toString());
        const decoded = decodeURIComponent(path.basename(u.pathname));
        const name = decoded.replace(/[^a-zA-Z0-9_.-]/g, "-").replace(/-+/g, "-");
        writeFileSync(path.join(DOCS_DIR, name), buf);
        linkMap[rawUrl] = `/documents/${name}`;
        console.log(`  doc: ${name}`);
      } catch (err) {
        console.error(`  ! doc failed ${rawUrl}: ${err.message}`);
      }
      return;
    }

    const prefix = prefixForHost(u.hostname);
    if (!prefix) return;

    try {
      const { text: html, finalUrl } = await fetchText(u.toString());
      const $ = cheerio.load(html);

      // Prefer the canonical URL (PrestaShop always sets one) to dedupe
      // ?id_product=&controller=product style links onto their real slug —
      // but PrestaShop also canonicalizes paginated listings to page 1, so
      // only trust the canonical's path when the original URL wasn't itself
      // a distinct paginated view (?page=N) we need to keep separate.
      let effectiveUrl = new URL(finalUrl);
      const canonical = $('link[rel="canonical"]').attr("href");
      const originalPage = u.searchParams.get("page");
      if (canonical && !originalPage) {
        try {
          const cu = new URL(canonical, finalUrl);
          if (prefixForHost(cu.hostname)) effectiveUrl = cu;
        } catch {
          /* ignore bad canonical */
        }
      }
      // Drop known noise params (veiling duplicates the same lot/category
      // under ?lang=nl / ?lang=en) but keep ones that select distinct
      // content, like pagination.
      const keep = new URLSearchParams();
      if (originalPage && originalPage !== "1") keep.set("page", originalPage);
      effectiveUrl.search = keep.toString();

      const segments = pathToSegments(effectiveUrl.pathname);
      if (originalPage && originalPage !== "1") segments.push(`page-${originalPage}`);
      const slug = slugFor(prefix, segments);
      const localHref = localHrefFor(prefix, segments);
      linkMap[rawUrl] = localHref;

      if (processedSlugs.has(slug) || existsSync(path.join(RAW_DIR, `${slug}.html`))) {
        processedSlugs.add(slug);
        done++;
        return; // already crawled this exact target under a different source href
      }
      processedSlugs.add(slug);

      writeFileSync(path.join(RAW_DIR, `${slug}.html`), html, "utf-8");

      let $root = $("main").first();
      if ($root.length === 0) $root = $("body");

      const blocks = [];
      for (const el of $root.children().toArray()) {
        const $el = $(el);
        const tag = el.tagName;
        if (
          ["script", "noscript", "style", "header", "footer", "link", "meta", "img", "br", "hr", "input", "source", "area", "base", "col", "embed", "track", "wbr", "nav"].includes(
            tag
          )
        )
          continue;
        await sanitizeExternal($, el, effectiveUrl.toString(), rewriteHrefGeneric);
        blocks.push({ tag, className: $el.attr("class") || "", html: $.html(el) });
      }
      writeFileSync(path.join(BLOCKS_DIR, `${slug}.json`), JSON.stringify(blocks, null, 2));

      done++;
    } catch (err) {
      console.error(`! failed ${rawUrl}: ${err.message}`);
    }
  }

  let nextIndex = 0;
  async function worker() {
    while (nextIndex < externalUrls.length) {
      const rawUrl = externalUrls[nextIndex++];
      await processOne(rawUrl);
      if (done > 0 && done % 10 === 0) {
        console.log(`... ${done}/${externalUrls.length}`);
        writeFileSync(LINKMAP_PATH, JSON.stringify(linkMap, null, 2));
        await saveHashes();
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, externalUrls.length) }, () => worker()));

  console.log(`  pass done: ${done}/${externalUrls.length} URLs processed, ${processedSlugs.size} unique pages so far.`);
}

main();
