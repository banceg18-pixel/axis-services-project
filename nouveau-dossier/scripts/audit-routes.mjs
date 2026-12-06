// Walks the replicated routes against a running server and reports anything
// that does not answer 200 (or an expected redirect).
//
//   node scripts/audit-routes.mjs                 sample (fast)
//   node scripts/audit-routes.mjs --all           every route in data/pages.json
//   BASE_URL=http://localhost:3100 node scripts/audit-routes.mjs
import { readFileSync } from "node:fs";
import path from "node:path";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const ALL = process.argv.includes("--all");
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 12);
const SAMPLE_PER_KIND = Number(process.env.SAMPLE ?? 60);

function dataset(file) {
  return JSON.parse(readFileSync(path.join(process.cwd(), "data", file), "utf-8"));
}

/** Deterministic sample so two runs compare like for like. */
function sample(items, count) {
  if (items.length <= count) return items;
  const step = items.length / count;
  return Array.from({ length: count }, (_, i) => items[Math.floor(i * step)]);
}

function buildTargets() {
  const pages = dataset("pages.json").items;
  const products = dataset("products.json").items;
  const categories = dataset("categories.json").items;
  // Fiches imported from the crawler catalogue: ~160 of them are the only
  // source for routes the site crawl never reached.
  const catalog = dataset("catalog.json").items.map((item) => {
    try {
      return decodeURIComponent(item.path);
    } catch {
      return item.path;
    }
  });

  if (ALL) {
    return [
      ...new Set([...pages.map((p) => p.route), ...products.map((p) => p.path), ...catalog]),
    ];
  }

  const byKind = new Map();
  for (const page of pages) {
    if (!byKind.has(page.kind)) byKind.set(page.kind, []);
    byKind.get(page.kind).push(page.route);
  }

  const targets = new Set(["/", "/panier/", "/commande/", "/bureaux/", "/catalogue/"]);
  for (const route of sample(catalog, SAMPLE_PER_KIND)) targets.add(route);
  for (const [, routes] of byKind) {
    for (const route of sample(routes, SAMPLE_PER_KIND)) targets.add(route);
  }
  for (const category of categories) targets.add(category.path);
  for (const product of sample(products, 120)) targets.add(product.path);
  return [...targets];
}

async function probe(route) {
  try {
    const response = await fetch(`${BASE}${route}`, { redirect: "manual" });
    return { route, status: response.status, location: response.headers.get("location") };
  } catch (error) {
    return { route, status: 0, error: error instanceof Error ? error.message : String(error) };
  }
}

async function main() {
  const targets = buildTargets();
  console.log(`Audit de ${targets.length} routes — ${BASE}\n`);

  const results = [];
  let cursor = 0;
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (cursor < targets.length) {
      const route = targets[cursor++];
      results.push(await probe(route));
      if (results.length % 250 === 0) {
        console.log(`  … ${results.length}/${targets.length}`);
      }
    }
  });
  await Promise.all(workers);

  const byStatus = new Map();
  for (const result of results) {
    byStatus.set(result.status, (byStatus.get(result.status) ?? 0) + 1);
  }

  console.log("\nStatuts :");
  for (const [status, count] of [...byStatus.entries()].sort((a, b) => a[0] - b[0])) {
    console.log(`  ${status || "ERR"} : ${count}`);
  }

  const broken = results.filter((r) => r.status !== 200 && r.status !== 308);
  if (broken.length > 0) {
    console.log(`\n${broken.length} route(s) en échec :`);
    for (const result of broken.slice(0, 50)) {
      console.log(`  ${result.status || "ERR"}  ${result.route}${result.error ? ` — ${result.error}` : ""}`);
    }
    process.exitCode = 1;
  } else {
    console.log("\nToutes les routes auditées répondent correctement.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
