import { handler, json } from "@/server/http";
import { getProducts, getCategories } from "@/server/data";
import { getLocations } from "@/server/locations";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const products = getProducts();
  const categories = getCategories();
  const locations = getLocations();

  // Try reading news/faq/jobs from data files
  const { readFileSync, existsSync } = await import("node:fs");
  const path = await import("node:path");
  const DATA_DIR = path.join(process.cwd(), "data");

  let newsCount = 0;
  let faqCount = 0;
  let jobsCount = 0;
  try {
    const f = path.join(DATA_DIR, "news.json");
    if (existsSync(f)) {
      const d = JSON.parse(readFileSync(f, "utf-8"));
      newsCount = (d.items ?? []).length;
    }
  } catch { /* empty */ }
  try {
    const f = path.join(DATA_DIR, "faq.json");
    if (existsSync(f)) {
      const d = JSON.parse(readFileSync(f, "utf-8"));
      faqCount = (d.items ?? []).length;
    }
  } catch { /* empty */ }
  try {
    const f = path.join(DATA_DIR, "jobs.json");
    if (existsSync(f)) {
      const d = JSON.parse(readFileSync(f, "utf-8"));
      jobsCount = (d.items ?? []).length;
    }
  } catch { /* empty */ }

  return json({
    products: products.length,
    productsActive: products.filter((p) => p.active).length,
    categories: categories.length,
    locations: locations.length,
    news: newsCount,
    faq: faqCount,
    jobs: jobsCount,
  });
});
