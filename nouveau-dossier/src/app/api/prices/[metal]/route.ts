import { cached, handler, notFound } from "@/server/http";
import { getQuote, isMetalCode, metalFromSlug } from "@/server/prices";

export const dynamic = "force-dynamic";

/** GET /api/prices/or — accepts both the English codes and the French slugs. */
export const GET = handler(
  async (_request: Request, context: { params: Promise<{ metal: string }> }) => {
    const { metal } = await context.params;
    const decoded = decodeURIComponent(metal);
    const code = isMetalCode(decoded) ? decoded : metalFromSlug(decoded);
    if (!code) return notFound(`Métal inconnu : « ${decoded} ».`);

    const quote = await getQuote(code);
    if (!quote) return notFound(`Aucune cotation pour « ${decoded} ».`);
    return cached({ quote }, 60);
  }
);
