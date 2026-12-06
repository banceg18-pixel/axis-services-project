import { getJobOffers } from "@/server/data";
import { handler, json } from "@/server/http";

export const dynamic = "force-dynamic";

/** GET /api/jobs — published job offers, newest first. */
export const GET = handler(async () => {
  const items = await getJobOffers();
  return json({ count: items.length, items });
});
