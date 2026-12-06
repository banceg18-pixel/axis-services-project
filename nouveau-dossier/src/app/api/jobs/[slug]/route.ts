import { getJobOfferBySlug } from "@/server/data";
import { handler, json, notFound } from "@/server/http";

export const dynamic = "force-dynamic";

/** GET /api/jobs/:slug — one job offer. */
export const GET = handler(
  async (_request: Request, context: { params: Promise<{ slug: string }> }) => {
    const { slug } = await context.params;
    const job = await getJobOfferBySlug(decodeURIComponent(slug));
    if (!job) return notFound(`Aucune offre « ${slug} ».`);
    return json({ job });
  }
);
