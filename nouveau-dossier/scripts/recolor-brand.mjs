// Recolours the brand blue to gold across the whole replica.
//
// The source sites use two blues: the navy #001F78 (body text, headings,
// backgrounds, the logo) and the lighter #3B82F6 (primary buttons). Both are
// replaced by a single deep gold that stays WCAG-AA readable in every role —
// dark enough for white text on a gold background AND for gold text on white
// (contrast ≈ 4.9:1 either way, unlike the site's decorative gold #AE9A63,
// which is far too light for text).
//
// It rewrites the theme stylesheet, the shop stylesheet, the three downloaded
// site bundles, the navy in the logo, and the inline styles inside the crawled
// content blocks. Re-runnable: once the blues are gone the passes are no-ops.
//
//   node scripts/recolor-brand.mjs            recolour everything
//   node scripts/recolor-brand.mjs --dry-run  count only
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { readdirSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = process.cwd();
const BLOCKS_DIR = path.join(ROOT, "crawl-data", "blocks");
const DRY_RUN = process.argv.includes("--dry-run");

// Deep gold that replaces the brand blues. Chosen for contrast, not decoration.
const GOLD = "#8a6d1f";

/** [pattern, replacement] — case-insensitive hex swaps. */
const SWAPS = [
  [/#001F78/gi, GOLD], // navy — text, backgrounds, logo, borders
  [/#3B82F6/gi, GOLD], // lichtblauw — primary buttons
];

function recolour(text) {
  let out = text;
  let count = 0;
  for (const [pattern, replacement] of SWAPS) {
    out = out.replace(pattern, () => {
      count++;
      return replacement;
    });
  }
  return { out, count };
}

/* -------------------------------------------------------- CSS / SVG files */

// Only the navy fill in the colour logo — the white variant stays white.
const FILES = [
  "src/styles/theme.css",
  "src/styles/shop.css",
  "public/styles/shop.css",
  "public/styles/preowned.css",
  "public/styles/auction.css",
  "public/icons/logo-1984-6859696bf6.svg",
  "public/icons/logo-1984-a9b228ed99.svg",
];

function recolourFiles() {
  let total = 0;
  for (const rel of FILES) {
    const full = path.join(ROOT, rel);
    if (!existsSync(full)) continue;
    const { out, count } = recolour(readFileSync(full, "utf-8"));
    if (count > 0 && !DRY_RUN) writeFileSync(full, out, "utf-8");
    if (count > 0) console.log(`  ${count.toString().padStart(4)}  ${rel}`);
    total += count;
  }
  return total;
}

/* ------------------------------------------------------------ block files */

function recolourBlocks() {
  const files = readdirSync(BLOCKS_DIR).filter((f) => f.endsWith(".json"));
  const workerCount = Math.max(1, Math.min(cpus().length, 8));
  const chunks = Array.from({ length: workerCount }, () => []);
  files.forEach((file, i) => chunks[i % workerCount].push(file));
  const self = fileURLToPath(import.meta.url);

  return Promise.all(
    chunks.map(
      (chunk) =>
        new Promise((resolve, reject) => {
          // Worker threads do not inherit the parent's argv, so DRY_RUN must be
          // passed explicitly — otherwise a "dry" run would write in the worker.
          const worker = new Worker(self, { workerData: { chunk, dryRun: DRY_RUN } });
          worker.on("message", resolve);
          worker.on("error", reject);
        })
    )
  ).then((results) => {
    const replaced = results.reduce((n, r) => n + r.replaced, 0);
    const touched = results.reduce((n, r) => n + r.touched, 0);
    return { replaced, touched, files: files.length };
  });
}

async function main() {
  console.log(`Recoloration bleu → or (${GOLD})${DRY_RUN ? " — DRY RUN" : ""}\n`);
  console.log("Feuilles de style & logo :");
  const cssCount = recolourFiles();

  console.log("\nBlocs de contenu :");
  const started = Date.now();
  const blocks = await recolourBlocks();
  console.log(
    `  ${blocks.replaced} remplacement(s) dans ${blocks.touched}/${blocks.files} blocs ` +
      `(${Math.round((Date.now() - started) / 1000)} s)`
  );

  console.log(`\nTotal CSS/SVG : ${cssCount} remplacement(s).`);
  if (DRY_RUN) console.log("(dry run — rien écrit)");
}

if (isMainThread) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
} else {
  const { chunk, dryRun } = workerData;
  let replaced = 0;
  let touched = 0;
  for (const file of chunk) {
    const full = path.join(BLOCKS_DIR, file);
    let raw;
    try {
      raw = readFileSync(full, "utf-8");
    } catch {
      continue;
    }
    // Cheap reject before the regex work.
    if (!raw.includes("001F78") && !raw.includes("001f78") && !raw.includes("3B82F6") && !raw.includes("3b82f6")) {
      continue;
    }
    const { out, count } = recolour(raw);
    if (count > 0) {
      if (!dryRun) writeFileSync(full, out, "utf-8");
      replaced += count;
      touched++;
    }
  }
  parentPort.postMessage({ replaced, touched });
}
