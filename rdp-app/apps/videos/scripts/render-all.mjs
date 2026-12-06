// Renders every video (docs/RDPFLEX_SPEC.md §10):
//   site    ../../public/videos/<id>.mp4 (H.264, 1920 × 1080) + <id>.jpg poster,
//           and the four "how it works" steps process-1 … process-4;
//   social  out/social/<id>-vertical.mp4 (1080 × 1920) + poster.
// The city list of the "locations" video is read from the database when it
// is reachable (DATABASE_URL in the root .env), else the defaults are used.
//
//   npm run render:all                 everything
//   npm run render:all -- hero space   only these videos
//   REMOTION_BROWSER=<chrome.exe>      use the installed Chrome (no download)

import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const site = path.resolve(root, "../../public/videos");
const social = path.resolve(root, "out/social");
const browserExecutable = process.env.REMOTION_BROWSER || null;

/** Poster frame of each video (the most telling moment) and process step length. */
const POSTER_FRAME = { hero: 300, process: 100, configurator: 200, locations: 330, "guide-windows": 200, "guide-mobile": 270, space: 280, behind: 420 };
const PROCESS_SEGMENT = 150;
const QUALITY = { h264: { crf: 24 }, vp9: { crf: 36 } };
const SITE_LIMIT = 2 * 1024 * 1024;

const only = process.argv.slice(2);

async function citiesFromDatabase() {
  try {
    process.loadEnvFile(path.resolve(root, "../../.env"));
  } catch {
    // no .env
  }
  if (!process.env.DATABASE_URL) return null;
  try {
    const { default: pg } = await import("pg");
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 3000 });
    await client.connect();
    const { rows } = await client.query(
      "SELECT city->>'fr' AS name, latitude::float AS lat, longitude::float AS lng FROM locations WHERE active AND latitude IS NOT NULL ORDER BY sort_order",
    );
    await client.end();
    return rows.length ? rows : null;
  } catch {
    return null;
  }
}

const size = async (file) => (await stat(file)).size;
const kb = (bytes) => `${Math.round(bytes / 1024)} Ko`;

async function main() {
  await mkdir(site, { recursive: true });
  await mkdir(social, { recursive: true });
  console.log("[videos] bundling…");
  const serveUrl = await bundle({ entryPoint: path.resolve(root, "src/index.ts") });

  const cities = await citiesFromDatabase();
  console.log(cities ? `[videos] ${cities.length} cities from the database` : "[videos] database not reachable: default cities");

  const ids = Object.keys(POSTER_FRAME).filter((id) => only.length === 0 || only.includes(id));
  const report = [];

  for (const id of ids) {
    const inputProps = id === "locations" && cities ? { cities } : {};
    for (const vertical of [false, true]) {
      const compositionId = vertical ? `${id}-vertical` : id;
      const composition = await selectComposition({ serveUrl, id: compositionId, inputProps, browserExecutable });
      const props = { ...composition.defaultProps, ...inputProps };
      const dir = vertical ? social : site;
      // H.264 only: the VP9 files rendered on this machine failed to decode in Chrome (2026-10-06).
      for (const codec of ["h264"]) {
        const file = path.join(dir, `${compositionId}.${codec === "vp9" ? "webm" : "mp4"}`);
        await renderMedia({ serveUrl, composition, codec, crf: QUALITY[codec].crf, inputProps: props, outputLocation: file, browserExecutable, concurrency: 4, muted: true });
        const bytes = await size(file);
        report.push({ file: path.relative(path.resolve(root, "../.."), file), bytes, over: !vertical && bytes > SITE_LIMIT });
        console.log(`[videos] ${compositionId} ${codec}: ${kb(bytes)}`);
      }
      await renderStill({ serveUrl, composition, frame: POSTER_FRAME[id], output: path.join(dir, `${compositionId}.jpg`), imageFormat: "jpeg", jpegQuality: 82, inputProps: props, browserExecutable });

      // The four steps of "how it works", one loop per step card on the site.
      if (id === "process" && !vertical) {
        for (let step = 0; step < 4; step++) {
          // H.264 only: the VP9 files rendered on this machine failed to decode in Chrome (2026-10-06).
      for (const codec of ["h264"]) {
            const file = path.join(site, `process-${step + 1}.${codec === "vp9" ? "webm" : "mp4"}`);
            await renderMedia({
              serveUrl,
              composition,
              codec,
              crf: QUALITY[codec].crf,
              inputProps: props,
              outputLocation: file,
              frameRange: [step * PROCESS_SEGMENT, (step + 1) * PROCESS_SEGMENT - 1],
              browserExecutable,
              concurrency: 4,
              muted: true,
            });
            report.push({ file: path.relative(path.resolve(root, "../.."), file), bytes: await size(file), over: false });
          }
          await renderStill({ serveUrl, composition, frame: step * PROCESS_SEGMENT + 100, output: path.join(site, `process-${step + 1}.jpg`), imageFormat: "jpeg", jpegQuality: 82, inputProps: props, browserExecutable });
        }
      }
    }
  }

  console.log("\n[videos] done:");
  for (const r of report) console.log(`  ${r.over ? "TROP LOURD " : ""}${r.file}  ${kb(r.bytes)}`);
  if (report.some((r) => r.over)) process.exitCode = 2;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
