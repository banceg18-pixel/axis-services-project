// Turns a crawled raw HTML page into a list of sanitized top-level content blocks
// (JSON), with asset URLs resolved to local /public paths and internal links
// rewritten to site-relative routes. Used to drive the generic <LegacyBlock>
// renderer for long-tail pages that don't have a bespoke React template.
//
// Usage: node scripts/extract-page-blocks.mjs <slug>
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { downloadAsset, saveHashes } from "./lib/download-asset.mjs";

const ROOT = process.cwd();
const manifest = JSON.parse(
  readFileSync(path.join(ROOT, "src", "content", "assetManifest.json"), "utf-8")
);
let manifestDirty = false;

const ORIGIN_RE = /https?:\/\/(www\.)?comptoirdelor\.be/i;
const RESIDUAL_ORIGIN_RE = /https?:\/\/(www\.)?comptoirdelor\.be/gi;
function stripResidualOrigin(html) {
  return html.replace(RESIDUAL_ORIGIN_RE, "");
}
const EXTERNAL_KEEP_RE =
  /shop-comptoirdelor\.be|goudwisselkantoor\.(nl|be)|goldwechselhaus\.de|veiling\.goudwisselkantoor|trustpilot\.com|facebook\.com|instagram\.com|google\.[a-z.]+\/maps|maps\.googleapis\.com|media\.goudwisselkantoor\.nl/i;

async function resolveAssetUrl(url) {
  if (!url || url.startsWith("data:")) return url;
  let u;
  try {
    u = new URL(url, "https://www.comptoirdelor.be/");
  } catch {
    return url;
  }
  const baseName = path
    .basename(u.pathname)
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-");
  if (manifest[baseName]) return manifest[baseName];

  // Not fetched by the recursive crawler (e.g. a <video poster>, or an asset
  // referenced only from this page) — fetch it now so the page has no broken refs.
  if (/googleapis\.com\/maps\/api\/staticmap/i.test(u.toString())) {
    return url; // requires a browser referer/key context; left as a live remote map
  }
  const local = await downloadAsset(u.toString());
  if (local) {
    manifest[baseName] = local;
    manifestDirty = true;
    return local;
  }
  return url;
}

function rewriteInternalLink(href) {
  if (!href) return href;
  if (/^(mailto:|tel:|#|javascript:)/i.test(href)) return href;
  if (ORIGIN_RE.test(href)) {
    try {
      const u = new URL(href);
      return u.pathname + u.search;
    } catch {
      return href;
    }
  }
  return href;
}

async function sanitize($, root) {
  $(root)
    .find("script, noscript, link[rel=preconnect]")
    .remove();

  $(root)
    .find("[onclick], [onload], [onerror]")
    .removeAttr("onclick")
    .removeAttr("onload")
    .removeAttr("onerror");

  for (const el of $(root).find("img, source, video").toArray()) {
    const $el = $(el);
    for (const attr of ["src", "data-src", "poster"]) {
      const v = $el.attr(attr);
      if (v) $el.attr(attr, await resolveAssetUrl(v));
    }
    const srcset = $el.attr("srcset");
    if (srcset) {
      const parts = srcset.split(",").map((p) => p.trim().split(/\s+/));
      const rewritten = [];
      for (const [u, size] of parts) {
        rewritten.push([await resolveAssetUrl(u), size].filter(Boolean).join(" "));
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
      const resolved = await resolveAssetUrl(raw);
      rewritten = rewritten.split(raw).join(resolved);
    }
    $el.attr("style", rewritten);
  }

  $(root)
    .find("a[href]")
    .each((_, el) => {
      const $el = $(el);
      const href = $el.attr("href");
      $el.attr("href", rewriteInternalLink(href));
    });
}

async function run(slug) {
  const htmlPath = path.join(ROOT, "crawl-data", "raw-html", `${slug}.html`);
  if (!existsSync(htmlPath)) {
    console.error(`No raw HTML for slug "${slug}" at ${htmlPath}`);
    process.exit(1);
  }
  const html = readFileSync(htmlPath, "utf-8");
  const $ = cheerio.load(html);

  let $root = $("main").first();
  if ($root.length === 0) {
    $root = $("body");
  }

  const blocks = [];
  for (const el of $root.children().toArray()) {
    const $el = $(el);
    const tag = el.tagName;
    if (["script", "noscript", "style", "header", "footer", "link", "meta", "img", "br", "hr", "input", "source", "area", "base", "col", "embed", "track", "wbr"].includes(tag)) continue;
    if ($el.hasClass("payment-logobalk")) continue; // handled by shared <PaymentLogos>
    await sanitize($, el);
    blocks.push({
      tag,
      className: $el.attr("class") || "",
      html: stripResidualOrigin($.html(el)),
    });
  }

  const outDir = path.join(ROOT, "crawl-data", "blocks");
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${slug}.json`);
  writeFileSync(outPath, JSON.stringify(blocks, null, 2));
  console.log(`Wrote ${blocks.length} blocks to ${outPath}`);

  if (manifestDirty) {
    writeFileSync(
      path.join(ROOT, "src", "content", "assetManifest.json"),
      JSON.stringify(manifest, null, 2)
    );
  }
  await saveHashes();
}

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: node scripts/extract-page-blocks.mjs <slug>");
  process.exit(1);
}
run(slug);
