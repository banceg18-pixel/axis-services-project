import {
  getCatalogItemByPath,
  getPageBlocks,
  getPageByRoute,
  getPages,
  normalizePath,
} from "@/server/data";
import { handler, json, notFound } from "@/server/http";

export const dynamic = "force-dynamic";

/**
 * GET /api/pages                       — index of every replicated route
 *   ?kind=shop|auction|marketplace|…   — filter by page family
 *   ?search=lingot&page=1&limit=50
 * GET /api/pages?route=/faq/&blocks=1  — one page, optionally with its content
 *
 * This is the read model a headless WordPress would expose; src/lib/wp.ts can
 * be pointed at it (or at a real WP install) without touching the components.
 */
export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const route = params.get("route") ?? params.get("slug");

  if (route) {
    const normalised = normalizePath(route);
    const page = getPageByRoute(normalised);
    if (!page) return notFound(`Aucune page pour « ${normalised} ».`);
    const body = {
      page,
      catalog: getCatalogItemByPath(normalised),
      blocks: params.get("blocks") === "1" ? getPageBlocks(page.slug) : undefined,
    };
    return json(body);
  }

  const kind = params.get("kind");
  const search = params.get("search");
  let items = getPages();
  if (kind) items = items.filter((p) => p.kind === kind);
  if (search && search.trim()) {
    const needle = search.toLowerCase();
    items = items.filter(
      (p) => p.title.toLowerCase().includes(needle) || p.route.toLowerCase().includes(needle)
    );
  }

  const limit = Math.min(Math.max(1, Number(params.get("limit") ?? 50) || 50), 500);
  const pages = Math.max(1, Math.ceil(items.length / limit));
  const page = Math.min(Math.max(1, Number(params.get("page") ?? 1) || 1), pages);
  const start = (page - 1) * limit;

  return json({
    items: items.slice(start, start + limit).map(({ route, title, kind }) => ({ route, title, kind })),
    pagination: {
      page,
      limit,
      total: items.length,
      pages,
      hasPrevious: page > 1,
      hasNext: page < pages,
    },
  });
});
