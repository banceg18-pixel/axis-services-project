import { badRequest, handler, json, readJson } from "@/server/http";
import { getNewsPosts } from "@/server/data";
import { broadcastNews } from "@/server/newsletter";

export const dynamic = "force-dynamic";

/**
 * POST /api/newsletter/broadcast — { postId } or { slug }: e-mails a published
 * actualité to every confirmed subscriber, once (server/newsletter.ts keeps a
 * record). Called by WordPress when a news post is published (plugin
 * maison-joubert-admin, class-newsletter.php), with the shared secret:
 *   Authorization: Bearer <NEWSLETTER_SECRET>
 */
export const POST = handler(async (request: Request) => {
  const secret = process.env.NEWSLETTER_SECRET?.trim();
  if (!secret) return json({ error: { code: "disabled", message: "NEWSLETTER_SECRET n'est pas configuré." } }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return json({ error: { code: "unauthorized", message: "Accès refusé." } }, { status: 401 });
  }

  const payload = await readJson(request);
  const postId = payload.postId != null ? String(payload.postId) : null;
  const slug = typeof payload.slug === "string" ? payload.slug : null;
  if (!postId && !slug) return badRequest("Indiquez « postId » ou « slug ».");

  const post = (await getNewsPosts()).find((p) => (postId && p.id === postId) || (slug && p.slug === slug));
  if (!post) return badRequest("Actualité introuvable ou non publiée.");

  const result = await broadcastNews(post, new URL(request.url).origin);
  return json({ post: { id: post.id, slug: post.slug, title: post.title }, ...result });
});
