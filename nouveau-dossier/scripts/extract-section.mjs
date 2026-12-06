// Utility: pretty-print a CSS-selected section of a crawled page for inspection.
// Usage: node scripts/extract-section.mjs <slug> <selector> [outFile]
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import * as cheerio from "cheerio";

const [, , slug, selector, outFile] = process.argv;
if (!slug || !selector) {
  console.error("Usage: node scripts/extract-section.mjs <slug> <selector> [outFile]");
  process.exit(1);
}

const html = await readFile(
  path.join(process.cwd(), "crawl-data", "raw-html", `${slug}.html`),
  "utf-8"
);
const $ = cheerio.load(html);
const out = $(selector)
  .map((_, el) => $.html(el))
  .get()
  .join("\n\n---\n\n");

if (outFile) {
  await writeFile(outFile, out, "utf-8");
  console.log(`Wrote ${out.length} chars to ${outFile}`);
} else {
  console.log(out.slice(0, 20000));
}
