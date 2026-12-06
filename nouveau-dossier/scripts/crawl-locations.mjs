// Fetches every individual /bureaux/<slug>/ office page. These are NOT reachable
// via <a href> link-following (the office finder widget renders them from an
// inline JSON payload + onclick handlers), so the main recursive crawler never
// finds them on its own — locations.json (built by build-locations.mjs from that
// payload) is the authoritative list of all real office routes.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { saveHashes } from "./lib/download-asset.mjs";
import { loadManifest, saveManifest, makeResolver, sanitize, stripResidualOrigin } from "./lib/sanitize-blocks.mjs";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "crawl-data", "raw-html");
const BLOCKS_DIR = path.join(ROOT, "crawl-data", "blocks");
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36 ComptoirReplicationBot/1.0";

const locations = JSON.parse(readFileSync(path.join(ROOT, "src", "content", "locations.json"), "utf-8"));
const manifest = loadManifest();
const { resolveAssetUrl, isDirty } = makeResolver(manifest);

function slugToFileSlug(slug) {
  return slug.replace(/\//g, "__");
}

async function fetchPage(url) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function extractBlocks($, root) {
  const blocks = [];
  for (const el of $(root).children().toArray()) {
    const $el = $(el);
    const tag = el.tagName;
    if (["script", "noscript", "style", "header", "footer", "link", "meta", "img", "br", "hr", "input", "source", "area", "base", "col", "embed", "track", "wbr"].includes(tag)) continue;
    if ($el.hasClass("payment-logobalk")) continue;
    await sanitize($, el, resolveAssetUrl);
    blocks.push({ tag, className: $el.attr("class") || "", html: stripResidualOrigin($.html(el)) });
  }
  return blocks;
}

async function main() {
  mkdirSync(RAW_DIR, { recursive: true });
  mkdirSync(BLOCKS_DIR, { recursive: true });

  let done = 0;
  let fetched = 0;
  let failed = 0;

  for (const loc of locations) {
    const fileSlug = slugToFileSlug(loc.slug); // e.g. "bureaux__gerpinnes"
    const htmlPath = path.join(RAW_DIR, `${fileSlug}.html`);
    const blocksPath = path.join(BLOCKS_DIR, `${fileSlug}.json`);
    const url = `https://www.comptoirdelor.be/${loc.slug}/`;

    try {
      let html;
      if (existsSync(htmlPath)) {
        html = readFileSync(htmlPath, "utf-8");
      } else {
        html = await fetchPage(url);
        writeFileSync(htmlPath, html, "utf-8");
        fetched++;
      }

      const $ = cheerio.load(html);
      let $root = $("body").first();
      const blocks = await extractBlocks($, $root.length ? $root : $("main"));
      writeFileSync(blocksPath, JSON.stringify(blocks, null, 2));
      done++;
    } catch (err) {
      failed++;
      console.error(`! ${loc.slug}: ${err.message}`);
    }

    if (done % 10 === 0) {
      console.log(`... ${done}/${locations.length} (fetched ${fetched}, failed ${failed})`);
      if (isDirty()) saveManifest(manifest);
      await saveHashes();
    }
  }

  if (isDirty()) saveManifest(manifest);
  await saveHashes();
  console.log(`DONE. ${done}/${locations.length} office pages processed, ${fetched} freshly fetched, ${failed} failed.`);
}

main();
