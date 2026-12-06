import { getCatalogItemByPath, getCatalogItemBySlug } from "@/server/data";
import { handler, json, notFound } from "@/server/http";

export const dynamic = "force-dynamic";

/** GET /api/catalog/<slug> — one imported fiche, with its local image paths. */
export const GET = handler(
  async (_request: Request, context: { params: Promise<{ slug: string }> }) => {
    const { slug } = await context.params;
    const decoded = decodeURIComponent(slug);
    const item = getCatalogItemBySlug(decoded) ?? getCatalogItemByPath(`/${decoded}/`);
    if (!item) return notFound(`Aucune fiche catalogue pour « ${decoded} ».`);
    return json({ item });
  }
);
