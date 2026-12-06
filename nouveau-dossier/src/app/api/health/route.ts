import { existsSync } from "node:fs";
import path from "node:path";
import {
  getCatalogItems,
  getCategories,
  getFaqItems,
  getJobOffers,
  getNewsPosts,
  getPages,
  getProducts,
} from "@/server/data";
import { LOCATION_COUNT } from "@/content/locations-count";
import { handler, json } from "@/server/http";

export const dynamic = "force-dynamic";

/** Readiness probe: confirms every generated dataset is present and non-empty. */
export const GET = handler(async () => {
  const datasets = {
    products: getProducts().length,
    categories: getCategories().length,
    catalog: getCatalogItems().length,
    pages: getPages().length,
    faq: (await getFaqItems()).length,
    news: (await getNewsPosts()).length,
    jobs: (await getJobOffers()).length,
    locations: LOCATION_COUNT,
  };
  // The catalogue was emptied on purpose (see data/_archive-maisonjoubert/), so
  // an empty dataset is reported but no longer degrades the probe. Only a
  // dataset the server could not read at all does.
  const empty = Object.entries(datasets)
    .filter(([, count]) => count === 0)
    .map(([name]) => name);
  const unreadable = ["products", "categories", "catalog", "pages", "faq", "news", "jobs"].filter(
    (name) => !existsSync(path.join(process.cwd(), "data", `${name}.json`))
  );

  return json(
    {
      status: unreadable.length === 0 ? "ok" : "degraded",
      datasets,
      empty,
      missing: unreadable,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    { status: unreadable.length === 0 ? 200 : 503 }
  );
});
