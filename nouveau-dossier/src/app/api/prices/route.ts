import { cached, handler } from "@/server/http";
import { getQuotes } from "@/server/prices";

export const dynamic = "force-dynamic";

/** GET /api/prices — spot quotes for the four metals the site trades. */
export const GET = handler(async () => {
  const quotes = await getQuotes();
  return cached({ quotes, currency: "EUR", updatedAt: quotes[0]?.updatedAt ?? null }, 60);
});
