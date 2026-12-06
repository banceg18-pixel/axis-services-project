// Runs the block-extraction pipeline over every crawled page.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import { saveHashes } from "./lib/download-asset.mjs";
import { loadManifest, saveManifest, makeResolver, sanitize, stripResidualOrigin } from "./lib/sanitize-blocks.mjs";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "crawl-data", "raw-html");
const BLOCKS_DIR = path.join(ROOT, "crawl-data", "blocks");

const manifest = loadManifest();
const { resolveAssetUrl, isDirty } = makeResolver(manifest);

async function extractOne(slug) {
  const htmlPath = path.join(RAW_DIR, `${slug}.html`);
  const html = readFileSync(htmlPath, "utf-8");
  const $ = cheerio.load(html);

  let $root = $("main").first();
  if ($root.length === 0) $root = $("body");

  const blocks = [];
  for (const el of $root.children().toArray()) {
    const $el = $(el);
    const tag = el.tagName;
    if (["script", "noscript", "style", "header", "footer", "link", "meta", "img", "br", "hr", "input", "source", "area", "base", "col", "embed", "track", "wbr"].includes(tag)) continue;
    if ($el.hasClass("payment-logobalk")) continue;
    await sanitize($, el, resolveAssetUrl);
    blocks.push({ tag, className: $el.attr("class") || "", html: stripResidualOrigin($.html(el)) });
  }

  writeFileSync(path.join(BLOCKS_DIR, `${slug}.json`), JSON.stringify(blocks, null, 2));
  return blocks.length;
}

async function main() {
  mkdirSync(BLOCKS_DIR, { recursive: true });
  const files = readdirSync(RAW_DIR).filter((f) => f.endsWith(".html"));
  let done = 0;
  for (const file of files) {
    const slug = file.replace(/\.html$/, "");
    try {
      await extractOne(slug);
      done++;
      if (done % 10 === 0) {
        console.log(`... ${done}/${files.length}`);
        if (isDirty()) saveManifest(manifest);
        await saveHashes();
      }
    } catch (err) {
      console.error(`! failed ${slug}: ${err.message}`);
    }
  }
  if (isDirty()) saveManifest(manifest);
  await saveHashes();
  console.log(`Done. Extracted blocks for ${done}/${files.length} pages.`);
}

main();
