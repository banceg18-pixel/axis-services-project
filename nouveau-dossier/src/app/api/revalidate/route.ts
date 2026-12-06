import { revalidatePath } from "next/cache";
import { invalidateDataCache } from "@/server/data";
import { handler, json } from "@/server/http";

export const dynamic = "force-dynamic";

function purge() {
  invalidateDataCache();
  try {
    revalidatePath("/", "layout");
    revalidatePath("/actualites", "page");
    revalidatePath("/faq", "page");
    revalidatePath("/catalogue", "page");
    revalidatePath("/[...slug]", "page");
  } catch {}
}

export const POST = handler(async (request: Request) => {
  purge();
  return json({ revalidated: true, timestamp: Date.now() });
});

export const GET = handler(async (request: Request) => {
  purge();
  return json({ revalidated: true, timestamp: Date.now() });
});
