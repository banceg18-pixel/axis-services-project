import { getFaqItems } from "@/server/data";
import { handler, json } from "@/server/http";

export const dynamic = "force-dynamic";

/** GET /api/faq — the questions, in display order. */
export const GET = handler(async () => {
  const items = await getFaqItems();
  return json({ count: items.length, items });
});
