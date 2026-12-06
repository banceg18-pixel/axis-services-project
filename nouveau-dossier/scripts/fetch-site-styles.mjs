// Downloads the stylesheets of the sites the replica mirrors, plus every font
// and image they reference, and writes them as self-contained local bundles.
//
// The page crawl kept only each page's <body> sections and dropped <link>
// elements, so /boutique/**, /occasion/** and /encheres/** — about 22 500 of
// the replica's routes — were rendering with no stylesheet at all. Only the
// WordPress theme (src/styles/theme.css) had been captured.
//
//   node scripts/fetch-site-styles.mjs              all bundles
//   node scripts/fetch-site-styles.mjs shop         one bundle
//   node scripts/fetch-site-styles.mjs --force      re-download everything
//
// Output: public/styles/<bundle>.css + public/styles/<bundle>/<asset files>
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { scopeCss } from "./lib/scope-css.mjs";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "styles");
const FORCE = process.argv.includes("--force");
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith("--"));

const UA = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  accept: "text/css,*/*;q=0.1",
};

/**
 * One bundle per source site. `page` is the document whose <link rel=stylesheet>
 * set defines the bundle; `scope` documents which local routes consume it.
 */
const BUNDLES = {
  shop: {
    page: "https://www.shop-comptoirdelor.be/achat-argent/lingots/lingot-umicore-1-kilo-argent",
    origin: "https://www.shop-comptoirdelor.be",
    routes: "/boutique/**",
    wrapper: ".site-shop",
  },
  preowned: {
    page: "https://pre-owned.goudwisselkantoor.nl/",
    origin: "https://pre-owned.goudwisselkantoor.nl",
    routes: "/occasion/**",
    wrapper: ".site-preowned",
  },
  auction: {
    page: "https://veiling.goudwisselkantoor.nl/",
    origin: "https://veiling.goudwisselkantoor.nl",
    routes: "/encheres/**",
    wrapper: ".site-auction",
  },
};

const ASSET_EXT = /\.(woff2?|ttf|otf|eot|svg|png|jpe?g|gif|webp|avif|ico)(\?|#|$)/i;
// Typekit serves Interstate from extension-less paths, so the pattern above
// misses them; they are the site's headline font and must come along.
const EXTENSIONLESS_ASSET = /^https:\/\/use\.typekit\.net\/af\//i;

/**
 * Fonts the WordPress crawl already stored under public/fonts. The PrestaShop
 * and pre-owned themes ask for the same Interstate faces but their own copies
 * answer 403 (hotlink protection), so a failed download falls back to these.
 */
function localFontIndex() {
  const dir = path.join(ROOT, "public", "fonts");
  const index = new Map();
  if (!existsSync(dir)) return index;
  for (const file of readdirSync(dir)) {
    // Interstate-Regular-60bfae77c6.woff2 -> interstate-regular.woff2
    const match = file.match(/^(.*)-[0-9a-f]{8,12}(\.[a-z0-9]+)$/i);
    if (match) index.set(`${match[1]}${match[2]}`.toLowerCase(), `/fonts/${file}`);
    index.set(file.toLowerCase(), `/fonts/${file}`);
  }
  return index;
}

async function get(url, asBuffer = false) {
  const response = await fetch(url, {
    headers: UA,
    redirect: "follow",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return asBuffer ? Buffer.from(await response.arrayBuffer()) : response.text();
}

function hashOf(value) {
  return createHash("sha256").update(value).digest("hex").slice(0, 10);
}

function safeName(url) {
  const base = decodeURIComponent(url.split("?")[0].split("#")[0].split("/").pop() ?? "asset");
  const cleaned = base.replace(/[^\w.-]+/g, "-").slice(-70) || "asset";
  return cleaned;
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const names = ONLY.length ? ONLY : Object.keys(BUNDLES);
  const manifest = {};

  for (const name of names) {
    const bundle = BUNDLES[name];
    if (!bundle) {
      console.log(`Bundle inconnu : ${name}`);
      continue;
    }

    const outCss = path.join(OUT_DIR, `${name}.css`);
    if (existsSync(outCss) && !FORCE) {
      console.log(`${name}: déjà présent (—force pour rafraîchir)`);
      manifest[name] = {
        css: `/styles/${name}.css`,
        routes: bundle.routes,
        wrapper: bundle.wrapper,
        skipped: true,
      };
      continue;
    }

    const assetDir = path.join(OUT_DIR, name);
    mkdirSync(assetDir, { recursive: true });

    console.log(`\n${name} — ${bundle.page}`);
    const html = await get(bundle.page);

    const sheets = [...html.matchAll(/<link[^>]+>/gi)]
      .filter((m) => /rel=["']?stylesheet/i.test(m[0]))
      .map((m) => {
        const href = m[0].match(/href=["']([^"']+)["']/i);
        return href ? new URL(href[1], bundle.page).href : null;
      })
      .filter(Boolean);

    console.log(`  ${sheets.length} feuille(s) de style`);

    const assets = new Map(); // remote url -> local /styles/<name>/<file>
    const downloaded = new Set();
    const fonts = localFontIndex();
    let failures = 0;
    let reused = 0;

    /** Downloads one asset referenced from CSS and returns its local path. */
    async function localise(remote) {
      if (assets.has(remote)) return assets.get(remote);
      const named = safeName(remote);
      const file = `${hashOf(remote)}-${/\.[a-z0-9]{2,5}$/i.test(named) ? named : `${named}.woff2`}`;
      const local = `/styles/${name}/${file}`;
      const dest = path.join(assetDir, file);
      assets.set(remote, local);
      if (!existsSync(dest)) {
        try {
          writeFileSync(dest, await get(remote, true));
          downloaded.add(remote);
        } catch {
          const fallback = fonts.get(safeName(remote).toLowerCase());
          if (fallback) {
            reused++;
            assets.set(remote, fallback);
            return fallback;
          }
          failures++;
          assets.set(remote, remote); // leave the absolute URL rather than 404
          return remote;
        }
      }
      return local;
    }

    /** Inlines @import, then rewrites every url() to a downloaded copy. */
    async function processCss(css, baseUrl, depth = 0) {
      let out = css;

      if (depth < 4) {
        const imports = [
          ...out.matchAll(/@import\s+(?:url\(\s*)?["']?([^"')\s;]+)["']?\s*\)?\s*([^;]*);/gi),
        ];
        for (const match of imports) {
          let replacement = "";
          try {
            const importUrl = new URL(match[1], baseUrl).href;
            const media = (match[2] ?? "").trim();
            const imported = await processCss(await get(importUrl), importUrl, depth + 1);
            replacement = media ? `@media ${media}{${imported}}` : imported;
          } catch {
            failures++;
          }
          out = out.replace(match[0], replacement);
        }
      }

      const urls = [...out.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)];
      for (const match of urls) {
        const raw = match[2].trim();
        if (!raw || raw.startsWith("data:") || raw.startsWith("#")) continue;
        let absolute;
        try {
          absolute = new URL(raw, baseUrl).href;
        } catch {
          continue;
        }
        if (!ASSET_EXT.test(absolute) && !EXTENSIONLESS_ASSET.test(absolute)) continue;
        const local = await localise(absolute);
        out = out.split(match[0]).join(`url("${local}")`);
      }

      return out;
    }

    const parts = [];
    for (const sheet of sheets) {
      try {
        const css = await get(sheet);
        parts.push(`/* ${sheet} */\n${await processCss(css, sheet)}`);
        console.log(`  ok   ${sheet.slice(0, 95)}`);
      } catch (error) {
        failures++;
        console.log(`  ÉCHEC ${sheet.slice(0, 80)} — ${String(error.message).slice(0, 40)}`);
      }
    }

    // The source pages also carry inline <style> blocks with layout rules.
    const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
      .map((m) => m[1])
      .filter((css) => css.trim().length > 40);
    for (const css of inline) {
      try {
        parts.push(await processCss(css, bundle.page));
      } catch {
        failures++;
      }
    }

    // Confine the bundle to its wrapper so a foreign `body`, `.container` or
    // `.row` rule can never restyle the shared WordPress header and footer.
    const combined = scopeCss(parts.join("\n\n"), bundle.wrapper);
    writeFileSync(outCss, combined, "utf-8");
    manifest[name] = {
      css: `/styles/${name}.css`,
      routes: bundle.routes,
      wrapper: bundle.wrapper,
      sheets: sheets.length,
      inlineBlocks: inline.length,
      assets: assets.size,
      downloaded: downloaded.size,
      reusedLocalFonts: reused,
      failures,
      bytes: combined.length,
      fetchedAt: new Date().toISOString(),
    };
    console.log(
      `  → ${path.relative(ROOT, outCss)} (${Math.round(combined.length / 1024)} Ko, ` +
        `${assets.size} assets, ${reused} police(s) réutilisée(s), ${failures} échec(s))`
    );
  }

  const manifestPath = path.join(OUT_DIR, "manifest.json");
  const previous = existsSync(manifestPath)
    ? JSON.parse(readFileSync(manifestPath, "utf-8"))
    : {};
  writeFileSync(manifestPath, JSON.stringify({ ...previous, ...manifest }, null, 2), "utf-8");
  console.log(`\nManifeste : ${path.relative(ROOT, manifestPath)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
