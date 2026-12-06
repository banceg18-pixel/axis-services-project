import { handler, json } from "@/server/http";
import { categoryPathFromParam, facetsFor, isSortKey, queryProducts } from "@/server/query";

export const dynamic = "force-dynamic";

function numberParam(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * GET /api/products
 *   ?category=/boutique/achat-or/lingots/ | achat-or/lingots
 *   &search=umicore&metal=Or&manufacturer=Umicore
 *   &minPrice=&maxPrice=&inStock=1
 *   &sort=price-asc&page=1&limit=24&facets=1
 */
export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const sortParam = params.get("sort") ?? "relevance";
  const category = categoryPathFromParam(params.get("category"));

  const result = queryProducts({
    category,
    recursive: params.get("recursive") !== "0",
    search: params.get("search"),
    metal: params.get("metal"),
    manufacturer: params.get("manufacturer"),
    minPrice: numberParam(params.get("minPrice")),
    maxPrice: numberParam(params.get("maxPrice")),
    inStock: params.get("inStock") === "1" || params.get("inStock") === "true",
    sort: isSortKey(sortParam) ? sortParam : "relevance",
    page: Number(params.get("page") ?? 1) || 1,
    limit: Number(params.get("limit") ?? 24) || 24,
  });

  return json({
    ...result,
    ...(params.get("facets") === "1" ? { facets: facetsFor(category) } : {}),
  });
});
