// Parallel scanner for the extracted-block corpus (crawl-data/blocks:
// ~28 800 files, 5.2 GB). Every audit and asset script walks it, so it is worth
// doing once and doing it fast.
//
// Three things make it quick:
//   - no JSON.parse: the block HTML sits inside the JSON with its quotes
//     escaped (`src=\"…\"`), which the patterns match directly. Parsing 5.2 GB
//     of JSON into objects was the dominant cost;
//   - a cheap `indexOf` pre-filter drops files that cannot match before any
//     regex runs;
//   - the file list is split across worker threads, one per core.
//
// The worker returns { url -> { count, files[] } } per chunk; the parent merges.
import { readdirSync, readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { cpus } from "node:os";
import { fileURLToPath } from "node:url";
import path from "node:path";

/**
 * Copies out of the sliced string V8 hands back from a regex (which would pin
 * the whole file in memory) and decodes the entities an attribute value
 * carries — query separators are written `&amp;` in the source markup.
 */
const flat = (value) =>
  Buffer.from(value, "utf8")
    .toString("utf8")
    .replace(/&amp;/g, "&")
    .replace(/&#0?38;/g, "&");

/**
 * Candidate URLs inside a raw block file.
 *
 * Quotes are escaped in the JSON source, so attributes read `src=\"…\"`.
 * Matching the attribute first keeps every candidate short — a single
 * `https?://[^"'\s<>]+\.(jpe?g|…)` over the raw text backtracks catastrophically
 * on the CloudFront URLs, which run ~700 characters without a quote or space.
 */
export function* candidateUrls(raw) {
  for (const match of raw.matchAll(/(?:src|data-src|poster|content)\s*=\s*\\"([^"\\]*)\\"/gi)) {
    yield flat(match[1]);
  }
  for (const match of raw.matchAll(/srcset\s*=\s*\\"([^"\\]*)\\"/gi)) {
    for (const candidate of match[1].split(",")) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) yield flat(url);
    }
  }
  for (const match of raw.matchAll(/url\((?:\\?['"])?([^'")\\]+)/gi)) {
    yield flat(match[1]);
  }
}

function scanChunk({ dir, files, needles, wantHttp }) {
  const found = new Map();
  let scanned = 0;

  for (const file of files) {
    let raw;
    try {
      raw = readFileSync(path.join(dir, file), "utf-8");
    } catch {
      continue;
    }
    scanned++;
    // Cheap reject: no needle in the file means nothing to extract.
    if (needles.length > 0 && !needles.some((needle) => raw.includes(needle))) {
      raw = null;
      continue;
    }

    for (const url of candidateUrls(raw)) {
      if (wantHttp && !url.startsWith("http")) continue;
      if (needles.length > 0 && !needles.some((needle) => url.includes(needle))) continue;
      const hit = found.get(url);
      if (hit) {
        hit.count++;
        if (hit.files.length < 3) hit.files.push(file);
      } else {
        found.set(url, { count: 1, files: [file] });
      }
    }
    raw = null;
  }

  return { found: [...found.entries()], scanned };
}

/**
 * @param {object} options
 * @param {string} options.dir        blocks directory
 * @param {string[]} options.needles  substrings a file/URL must contain
 * @param {boolean} options.wantHttp  keep absolute URLs only
 * @param {(n: number, total: number) => void} [options.onProgress]
 */
export async function scanBlocks({ dir, needles = [], wantHttp = true, onProgress }) {
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  const workerCount = Math.max(1, Math.min(cpus().length, 8));
  const chunks = Array.from({ length: workerCount }, () => []);
  files.forEach((file, index) => chunks[index % workerCount].push(file));

  const self = fileURLToPath(import.meta.url);
  const merged = new Map();
  let scanned = 0;

  await Promise.all(
    chunks.map(
      (chunk) =>
        new Promise((resolve, reject) => {
          const worker = new Worker(self, {
            workerData: { dir, files: chunk, needles, wantHttp },
          });
          worker.on("message", (message) => {
            if (message.progress !== undefined) {
              scanned += message.progress;
              onProgress?.(scanned, files.length);
              return;
            }
            for (const [url, info] of message.found) {
              const hit = merged.get(url);
              if (hit) {
                hit.count += info.count;
                for (const f of info.files) if (hit.files.length < 3) hit.files.push(f);
              } else {
                merged.set(url, { count: info.count, files: [...info.files] });
              }
            }
            resolve();
          });
          worker.on("error", reject);
        })
    )
  );

  return { urls: merged, fileCount: files.length };
}

if (!isMainThread) {
  const { dir, files, needles, wantHttp } = workerData;
  // Report progress in slices so the parent can show a live count.
  const SLICE = 500;
  const found = new Map();
  for (let i = 0; i < files.length; i += SLICE) {
    const slice = files.slice(i, i + SLICE);
    const result = scanChunk({ dir, files: slice, needles, wantHttp });
    for (const [url, info] of result.found) {
      const hit = found.get(url);
      if (hit) {
        hit.count += info.count;
        for (const f of info.files) if (hit.files.length < 3) hit.files.push(f);
      } else {
        found.set(url, info);
      }
    }
    parentPort.postMessage({ progress: result.scanned });
  }
  parentPort.postMessage({ found: [...found.entries()] });
}
