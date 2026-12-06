// Downloads the images the crawl left pointing at the source hosts and
// rewrites the extracted blocks to the local copies.
//
// After scripts/fetch-site-styles.mjs and scripts/fetch-shop-images.mjs, the
// only remote <img> left are on the auction platform. Most carry a CloudFront
// signature that has since expired (`?Expires=…&Signature=…`): those URLs are
// dead and no download can revive them, so they are counted and skipped. The
// unsigned ones (auction catalogue covers) are fetched here.
//
//   node scripts/fetch-remote-block-images.mjs                  unsigned URLs
//   node scripts/fetch-remote-block-images.mjs --dry-run        report only
//   node scripts/fetch-remote-block-images.mjs --include-signed also the signed
//                                                              ones (~6.9 GB,
//                                                              ~37 % answer 403)
//   CONCURRENCY=24 node scripts/fetch-remote-block-images.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { scanBlocks } from "./lib/scan-blocks.mjs";

const ROOT = process.cwd();
const BLOCKS_DIR = path.join(ROOT, "crawl-data", "blocks");
const IMAGES_DIR = path.join(ROOT, "public", "images");
const DRY_RUN = process.argv.includes("--dry-run");
const INCLUDE_SIGNED = process.argv.includes("--include-signed");
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 16);

/** Hosts the replica mirrors — anything else stays remote on purpose. */
const NEEDLES = ["goudwisselkantoor", "shop-comptoirdelor", "comptoirdelor.be"];
const MIRRORED_HOSTS =
  /^(?:www\.)?(?:veiling|pre-owned|media\.veiling)\.goudwisselkantoor\.nl$|^(?:www\.)?shop-comptoirdelor\.be$|^(?:www\.)?comptoirdelor\.be$/i;
const IMAGE_EXT = /\.(?:jpe?g|png|webp|gif|avif)$/i;

const UA = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  accept: "image/avif,image/webp,image/jpeg,image/png,*/*;q=0.8",
};

/**
 * The auction CDN serves lot photos through signed URLs. Roughly a third of the
 * signatures frozen in the crawl are already refused (HTTP 403) whatever their
 * `Expires` timestamp says, and the rest will lapse in turn — so they are left
 * out unless `--include-signed` is passed.
 */
function isSigned(url) {
  return /[?&]Signature=/.test(url);
}

/** One live probe, so the report states what the CDN actually answers. */
async function probe(url) {
  try {
    const response = await fetch(url, {
      headers: UA,
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
    });
    return `HTTP ${response.status}`;
  } catch (error) {
    return String(error.message).slice(0, 40);
  }
}

function slugOf(url) {
  const base = decodeURIComponent(url.split("?")[0].split("/").pop() ?? "image");
  return base.replace(/\.[a-z0-9]+$/i, "").replace(/[^\w-]+/g, "-").slice(-60) || "image";
}

async function download(url) {
  const response = await fetch(url, {
    headers: UA,
    redirect: "follow",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 512) throw new Error("réponse trop courte");
  return buffer;
}

async function main() {
  mkdirSync(IMAGES_DIR, { recursive: true });

  const started = Date.now();
  let lastLog = 0;
  const { urls, fileCount } = await scanBlocks({
    dir: BLOCKS_DIR,
    needles: NEEDLES,
    wantHttp: true,
    onProgress: (done, total) => {
      if (done - lastLog < 5000) return;
      lastLog = done;
      console.log(`  … ${done}/${total} blocs`);
    },
  });

  const candidates = new Map();
  let signedCount = 0;
  let signedSample = null;
  for (const [url, info] of urls) {
    let host;
    try {
      host = new URL(url).host;
    } catch {
      continue;
    }
    if (!MIRRORED_HOSTS.test(host)) continue;
    if (!IMAGE_EXT.test(url.split("?")[0])) continue;
    if (isSigned(url)) {
      signedCount++;
      signedSample ??= url;
      if (!INCLUDE_SIGNED) continue;
    }
    candidates.set(url, info.files);
  }

  console.log(
    `Analyse de ${fileCount} blocs en ${Math.round((Date.now() - started) / 1000)} s`
  );
  const verdict = signedSample ? await probe(signedSample) : "—";
  console.log(`URL signées (refusées par le CDN : ${verdict}) : ${signedCount}`);
  console.log(`URL téléchargeables                            : ${candidates.size}`);
  if (DRY_RUN || candidates.size === 0) return;

  const replacements = new Map();
  const queue = [...candidates.keys()];
  let cursor = 0;
  let failed = 0;
  let bytes = 0;
  const downloadStarted = Date.now();

  const worker = async () => {
    while (cursor < queue.length) {
      const index = cursor++;
      const url = queue[index];
      try {
        const buffer = await download(url);
        const extension = (url.split("?")[0].match(/\.([a-z0-9]+)$/i) ?? [, "jpg"])[1].toLowerCase();
        const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 10);
        const file = `${slugOf(url)}-${hash}.${extension}`;
        const dest = path.join(IMAGES_DIR, file);
        if (!existsSync(dest)) writeFileSync(dest, buffer);
        replacements.set(url, `/images/${file}`);
        bytes += buffer.length;
      } catch {
        failed++;
      }
      const done = replacements.size + failed;
      if (done % 500 === 0) {
        const seconds = Math.max(1, Math.round((Date.now() - downloadStarted) / 1000));
        console.log(
          `  … ${done}/${queue.length} — ${(bytes / 1024 ** 2).toFixed(0)} Mo, ` +
            `${Math.round(done / seconds)}/s`
        );
      }
    }
  };

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  console.log(
    `Téléchargement : ${(bytes / 1024 ** 2).toFixed(0)} Mo en ` +
      `${Math.round((Date.now() - downloadStarted) / 1000)} s`
  );

  // Rewrite only the block files that reference something we downloaded.
  const touched = new Set();
  for (const [url, files] of candidates) {
    if (!replacements.has(url)) continue;
    for (const file of files) touched.add(file);
  }

  let rewritten = 0;
  for (const file of touched) {
    const full = path.join(BLOCKS_DIR, file);
    let raw = readFileSync(full, "utf-8");
    let changed = false;
    for (const [url, local] of replacements) {
      if (!raw.includes(url)) continue;
      raw = raw.split(url).join(local);
      changed = true;
    }
    if (changed) {
      writeFileSync(full, raw, "utf-8");
      rewritten++;
    }
  }

  console.log(
    `${replacements.size} image(s) téléchargée(s), ${failed} échec(s), ${rewritten} bloc(s) réécrit(s).`
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
