import { getCategories, getCategoryByPath, normalizePath } from "@/server/data";
import { handler, json, notFound } from "@/server/http";
import { facetsFor } from "@/server/query";

export const dynamic = "force-dynamic";

/**
 * GET /api/categories                 — the whole tree
 * GET /api/categories?path=/boutique/achat-or/lingots/  — one node + children
 * GET /api/categories?withProducts=1  — hides the empty editorial nodes
 */
export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const path = params.get("path");

  if (path) {
    const category = getCategoryByPath(path);
    if (!category) return notFound(`Aucune catégorie pour « ${path} ».`);
    const children = getCategories().filter((c) =>
      category.childPaths.includes(c.path)
    );
    return json({ category, children, facets: facetsFor(category.path) });
  }

  const onlyWithProducts = params.get("withProducts") === "1";
  const items = getCategories().filter((c) => !onlyWithProducts || c.productCount > 0);
  const roots = items.filter((c) => normalizePath(c.path).split("/").filter(Boolean).length === 2);

  return json({ count: items.length, items, roots });
});
