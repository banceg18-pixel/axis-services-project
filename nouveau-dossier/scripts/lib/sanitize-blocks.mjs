// Shared HTML sanitization used when turning a crawled page into local content
// blocks: resolves asset URLs to /public paths (downloading on demand if the
// recursive crawler missed them) and rewrites comptoirdelor.be links to
// site-relative routes. Shared by scripts/extract-all-blocks.mjs and
// scripts/crawl-locations.mjs so both stay in sync.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { downloadAsset } from "./download-asset.mjs";

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, "src", "content", "assetManifest.json");

export function loadManifest() {
  return JSON.parse(readFileSync(MANIFEST_PATH, "utf-8"));
}

export function saveManifest(manifest) {
  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

const ORIGIN_RE = /https?:\/\/(www\.)?comptoirdelor\.be/i;

export function makeResolver(manifest) {
  let dirty = false;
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
    if (/googleapis\.com\/maps\/api\/staticmap/i.test(u.toString())) return url;
    const local = await downloadAsset(u.toString());
    if (local) {
      manifest[baseName] = local;
      dirty = true;
      return local;
    }
    return url;
  }
  return { resolveAssetUrl, isDirty: () => dirty };
}

export function rewriteInternalLink(href) {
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

// Belt-and-suspenders pass applied to the final serialized HTML of a block.
// `a[href]` traversal above doesn't reach markup inert to the DOM tree (e.g.
// <template> contents, which cheerio/parse5 keeps in a separate fragment), so
// literal source-domain URLs there survive the per-element sanitize pass.
// Strip the origin from any remaining occurrence, turning it into a
// site-relative reference the same way rewriteInternalLink does.
const RESIDUAL_ORIGIN_RE = /https?:\/\/(www\.)?comptoirdelor\.be/gi;
export function stripResidualOrigin(html) {
  return html.replace(RESIDUAL_ORIGIN_RE, "");
}

export async function sanitize($, root, resolveAssetUrl) {
  $(root).find("script, noscript, link[rel=preconnect]").remove();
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
      rewritten = rewritten.split(raw).join(await resolveAssetUrl(raw));
    }
    $el.attr("style", rewritten);
  }

  $(root)
    .find("a[href]")
    .each((_, el) => {
      const $el = $(el);
      $el.attr("href", rewriteInternalLink($el.attr("href")));
    });
}
