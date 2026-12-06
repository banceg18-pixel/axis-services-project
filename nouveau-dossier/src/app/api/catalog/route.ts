import { getCatalogItems } from "@/server/data";
import { handler, json } from "@/server/http";

export const dynamic = "force-dynamic";

function normalise(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

/**
 * GET /api/catalog — the crawler catalogue imported from
 * scrapper/output/maisonjoubert (fiches + images téléchargées localement).
 *   ?search=lingot&category=Bureaux&withImages=1&page=1&limit=24
 */
export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const search = params.get("search");
  const category = params.get("category");
  const pageType = params.get("pageType");
  const withImages = params.get("withImages") === "1";

  let items = getCatalogItems();
  if (category) {
    const wanted = normalise(category);
    items = items.filter((i) => normalise(i.category ?? "") === wanted);
  }
  if (pageType) {
    items = items.filter((i) => (i.pageType ?? "").toUpperCase() === pageType.toUpperCase());
  }
  if (withImages) items = items.filter((i) => i.images.length > 0);
  if (search && search.trim()) {
    const terms = normalise(search).split(/\s+/).filter(Boolean);
    items = items.filter((i) => {
      const text = normalise(
        [i.name, i.title, i.description, i.category, i.path].filter(Boolean).join(" ")
      );
      return terms.every((t) => text.includes(t));
    });
  }

  const limit = Math.min(Math.max(1, Number(params.get("limit") ?? 24) || 24), 250);
  const pages = Math.max(1, Math.ceil(items.length / limit));
  const page = Math.min(Math.max(1, Number(params.get("page") ?? 1) || 1), pages);
  const start = (page - 1) * limit;

  return json({
    items: items.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total: items.length,
      pages,
      hasPrevious: page > 1,
      hasNext: page < pages,
    },
    totals: {
      fiches: getCatalogItems().length,
      images: getCatalogItems().reduce((n, i) => n + i.images.length, 0),
    },
  });
});
