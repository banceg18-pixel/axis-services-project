import { getNewsPostBySlug } from "@/server/data";
import { handler, json, notFound } from "@/server/http";

export const dynamic = "force-dynamic";

/** GET /api/news/:slug — one post. */
export const GET = handler(
  async (_request: Request, context: { params: Promise<{ slug: string }> }) => {
    const { slug } = await context.params;
    const post = await getNewsPostBySlug(decodeURIComponent(slug));
    if (!post) return notFound(`Aucune actualité « ${slug} ».`);
    return json({ post });
  }
);
