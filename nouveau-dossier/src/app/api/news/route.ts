import { getNewsPosts } from "@/server/data";
import { handler, json } from "@/server/http";

export const dynamic = "force-dynamic";

/** GET /api/news?limit=3 — published posts, newest first. */
export const GET = handler(async (request: Request) => {
  const limit = Number(new URL(request.url).searchParams.get("limit")) || 0;
  const all = await getNewsPosts();
  const items = limit > 0 ? all.slice(0, limit) : all;
  return json({ count: all.length, items });
});
