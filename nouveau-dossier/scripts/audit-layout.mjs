// Visual/layout audit of the replica, driven by a real browser.
//
// For every sampled route it reports the defects that make a page "look
// broken": content hidden behind the fixed header, sections that carry text
// but render with no height / zero opacity, images that fail to load or are
// blown up past their intrinsic size, horizontal overflow, and JS widgets that
// never initialised (Swiper tracks, collapsed accordions…).
//
//   node scripts/audit-layout.mjs                      desktop sample
//   node scripts/audit-layout.mjs --mobile             375×812
//   node scripts/audit-layout.mjs --routes=/,/faq/     explicit routes
//   node scripts/audit-layout.mjs --shots              also write screenshots
//   BASE_URL=http://localhost:3100 node scripts/audit-layout.mjs
//
// Requires the dev/production server to be running and Chromium installed
// (`npx playwright install chromium`).
import { readFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { imageSize } from "./lib/image-size.mjs";

const ROOT = process.cwd();
const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const MOBILE = process.argv.includes("--mobile");
const SHOTS = process.argv.includes("--shots");
const SHOT_DIR = path.join(ROOT, "crawl-data", "layout-shots");
const ROUTES_ARG = (process.argv.find((a) => a.startsWith("--routes=")) ?? "").split("=")[1];
const PER_KIND = Number(
  (process.argv.find((a) => a.startsWith("--per-kind=")) ?? "").split("=")[1] || 4
);

const VIEWPORT = MOBILE ? { width: 375, height: 812 } : { width: 1440, height: 900 };

/**
 * An image shown larger than its pixels is only a *defect* when a bigger copy
 * of the same asset sits in public/images and the page picked the wrong one.
 * The source site itself serves some artwork below its display size; matching
 * that is fidelity, not a bug, so those are reported separately.
 */
const IMAGES_DIR = path.join(ROOT, "public", "images");
let imageIndex = null;

function baseKey(file) {
  return file
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/-[0-9a-f]{10}$/i, "")
    .replace(/-\d{2,4}$/,"")
    .toLowerCase();
}

function buildImageIndex() {
  const index = new Map();
  if (!existsSync(IMAGES_DIR)) return index;
  for (const file of readdirSync(IMAGES_DIR)) {
    const key = baseKey(file);
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(file);
  }
  return index;
}

/** Widest local variant of the asset `file` belongs to, in pixels. */
function widestVariant(file) {
  imageIndex ??= buildImageIndex();
  const siblings = imageIndex.get(baseKey(file)) ?? [];
  let widest = 0;
  for (const sibling of siblings) {
    const size = imageSize(path.join(IMAGES_DIR, sibling));
    if (size && Number.isFinite(size.width)) widest = Math.max(widest, size.width);
  }
  return widest;
}

function dataset(file) {
  const full = path.join(ROOT, "data", file);
  return existsSync(full) ? JSON.parse(readFileSync(full, "utf-8")) : { items: [] };
}

/** A spread of routes: the hand-built pages, plus N of each page family. */
function sampleRoutes() {
  if (ROUTES_ARG) return ROUTES_ARG.split(",").map((r) => r.trim()).filter(Boolean);

  const routes = new Set([
    "/",
    "/bureaux/",
    "/bureaux/liege/",
    "/contact/",
    "/faq/",
    "/a-propos-de-nous/",
    "/a-propos-de-nous/chronologie/",
    "/acheter/",
    "/vendre/",
    "/vendre/or/lingots/",
    "/vente-aux-encheres/",
    "/actualites/",
    "/estimation-gratuite/",
    "/planifiez-votre-rendez-vous/",
    "/prix-actuel-de-lor/",
    "/nos-services/",
    "/critiques/",
    "/panier/",
    "/commande/",
    "/catalogue/",
  ]);

  const byKind = new Map();
  for (const page of dataset("pages.json").items) {
    if (!byKind.has(page.kind)) byKind.set(page.kind, []);
    byKind.get(page.kind).push(page.route);
  }
  for (const [, list] of byKind) {
    const step = Math.max(1, Math.floor(list.length / PER_KIND));
    for (let i = 0; i < list.length && i / step < PER_KIND; i += step) routes.add(list[i]);
  }

  const products = dataset("products.json").items;
  for (const p of products.slice(0, 3)) routes.add(p.path);
  for (const c of dataset("categories.json").items.filter((c) => c.productCount > 3).slice(0, 3)) {
    routes.add(c.path);
  }
  return [...routes];
}

/** Runs inside the page: forces lazy assets to load, then measures. */
const PROBE = () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  return (async () => {
    for (const img of document.querySelectorAll('img[loading="lazy"]')) img.loading = "eager";
    window.scrollTo(0, document.body.scrollHeight);
    await sleep(700);
    window.scrollTo(0, 0);
    await sleep(350);

    // LegacyWidgets imports Swiper lazily; on heavy pages the tracks are still
    // collapsed when `networkidle` fires. Wait for them to settle so the
    // report measures the page a visitor actually sees.
    const tracks = () => [...document.querySelectorAll(".swiper, .swiper-container, .gwk-slider")]
      .filter((el) => el.querySelector(".swiper-slide"));
    for (let i = 0; i < 30 && tracks().some((el) => !el.classList.contains("swiper-initialized")); i++) {
      await sleep(150);
    }
    await sleep(250);

    const main = document.querySelector("main");
    const header = document.querySelector("header");
    const headerH = header ? header.getBoundingClientRect().height : 0;
    const result = {
      headerH: Math.round(headerH),
      mainTop: main ? Math.round(main.getBoundingClientRect().top + window.scrollY) : null,
      bodyPadTop: parseFloat(getComputedStyle(document.body).paddingTop) || 0,
      docHeight: Math.round(document.documentElement.scrollHeight),
      problems: [],
    };
    if (!main) {
      result.problems.push({ kind: "no-main", detail: "aucun <main>" });
      return result;
    }

    // 1. Content sliding under the fixed header.
    if (result.bodyPadTop + 2 < headerH) {
      result.problems.push({
        kind: "under-header",
        detail: `padding-top ${result.bodyPadTop}px < header ${Math.round(headerH)}px`,
      });
    }

    // 2. Text-bearing sections that render invisible.
    for (const el of main.querySelectorAll("section, article, .container")) {
      const text = (el.textContent || "").trim();
      if (text.length < 25) continue;
      // An inactive tab pane or an off-screen carousel slide is hidden on
      // purpose — that is the source site's behaviour, not a defect.
      if (el.closest(".tab-pane:not(.active), .swiper-slide, [hidden], .collapse:not(.show)")) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (rect.height < 2 || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) {
        result.problems.push({
          kind: "invisible-section",
          detail: `${(el.className || "").toString().slice(0, 45)} h=${Math.round(rect.height)} op=${cs.opacity} vis=${cs.visibility}`,
          text: text.slice(0, 50),
        });
      }
    }

    // 3. Images: failed to load, or displayed well beyond their pixel size.
    for (const img of main.querySelectorAll("img")) {
      const width = img.getBoundingClientRect().width;
      if (width < 8) continue;
      const src = (img.currentSrc || img.src || "").split("/").pop();
      if (!img.complete || img.naturalWidth === 0) {
        result.problems.push({ kind: "image-broken", detail: src });
        continue;
      }
      if (/\.svg($|\?)/i.test(src)) continue; // vector: scaling is lossless
      const ratio = width / img.naturalWidth;
      if (ratio > 1.25) {
        result.problems.push({
          kind: "image-upscaled",
          detail: `${src} ${img.naturalWidth}px affiché ${Math.round(width)}px (×${ratio.toFixed(2)})`,
          file: decodeURIComponent(src),
          natural: img.naturalWidth,
        });
      }
    }

    // 4. Horizontal overflow.
    const overflow =
      document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (overflow > 2) {
      const culprits = [];
      for (const el of main.querySelectorAll("*")) {
        const rect = el.getBoundingClientRect();
        if (rect.right > document.documentElement.clientWidth + 4 && rect.width > 40) {
          culprits.push((el.className || el.tagName).toString().slice(0, 40));
          if (culprits.length >= 3) break;
        }
      }
      result.problems.push({ kind: "h-overflow", detail: `${overflow}px — ${culprits.join(" | ")}` });
    }

    // 5. JS widgets the source site initialises at runtime.
    for (const sw of main.querySelectorAll(".swiper, .swiper-container, .gwk-slider")) {
      const slides = sw.querySelectorAll(".swiper-slide").length;
      if (slides === 0) continue; // an empty track has nothing to animate
      if (!sw.classList.contains("swiper-initialized")) {
        result.problems.push({ kind: "swiper-dead", detail: `${slides} slides non initialisées` });
        break;
      }
    }

    return result;
  })();
};

async function main() {
  const routes = sampleRoutes();
  if (SHOTS) mkdirSync(SHOT_DIR, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on("pageerror", () => {});

  console.log(
    `Audit de mise en page — ${routes.length} routes · ${VIEWPORT.width}×${VIEWPORT.height} · ${BASE}\n`
  );

  const byKind = new Map();
  let clean = 0;

  for (const route of routes) {
    let report;
    try {
      const response = await page.goto(`${BASE}${route}`, {
        waitUntil: "networkidle",
        timeout: 45000,
      });
      if (!response || response.status() >= 400) {
        console.log(`  HTTP ${response ? response.status() : "?"}  ${route}`);
        byKind.set("http", (byKind.get("http") ?? 0) + 1);
        continue;
      }
      report = await page.evaluate(PROBE);
    } catch (error) {
      console.log(`  ERREUR  ${route} — ${String(error.message).split("\n")[0].slice(0, 90)}`);
      byKind.set("error", (byKind.get("error") ?? 0) + 1);
      continue;
    }

    if (SHOTS) {
      const name = route.replace(/[^\w-]+/g, "_").slice(0, 80) || "_root";
      await page.screenshot({
        path: path.join(SHOT_DIR, `${MOBILE ? "m" : "d"}${name}.png`),
        fullPage: true,
      });
    }

    // Re-classify upscales the source site also serves that way.
    for (const problem of report.problems) {
      if (problem.kind !== "image-upscaled" || !problem.file) continue;
      const widest = widestVariant(problem.file);
      if (widest > 0 && widest <= problem.natural) {
        problem.kind = "image-upscaled-source";
        problem.detail += " — plus grande variante disponible";
      }
    }

    const blocking = report.problems.filter((p) => p.kind !== "image-upscaled-source");
    if (blocking.length === 0) {
      clean++;
      if (report.problems.length > 0) {
        for (const problem of report.problems) {
          byKind.set(problem.kind, (byKind.get(problem.kind) ?? 0) + 1);
        }
      }
      continue;
    }
    report.problems = blocking;

    console.log(`  ${route}`);
    const seen = new Set();
    for (const problem of report.problems) {
      byKind.set(problem.kind, (byKind.get(problem.kind) ?? 0) + 1);
      const key = `${problem.kind}:${problem.detail}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (seen.size <= 6) {
        console.log(`      ${problem.kind.padEnd(18)} ${problem.detail}`);
      }
    }
    if (report.problems.length > 6) {
      console.log(`      … ${report.problems.length - 6} autre(s)`);
    }
  }

  await browser.close();

  console.log(`\n${clean}/${routes.length} route(s) sans défaut.`);
  if (byKind.size > 0) {
    console.log("Défauts par type :");
    for (const [kind, count] of [...byKind.entries()].sort((a, b) => b[1] - a[1])) {
      console.log(`  ${String(count).padStart(5)}  ${kind}`);
    }
    process.exitCode = 1;
  }
  if (SHOTS) console.log(`\nCaptures : ${path.relative(ROOT, SHOT_DIR)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
