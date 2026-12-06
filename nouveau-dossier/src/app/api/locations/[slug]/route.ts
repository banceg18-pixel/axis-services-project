import { handler, json, notFound } from "@/server/http";
import { appointmentSlots, getLocationById, getLocationBySlug, todayHours } from "@/server/locations";

export const dynamic = "force-dynamic";

/** GET /api/locations/liege — one branch, its hours and its free slots today. */
export const GET = handler(
  async (_request: Request, context: { params: Promise<{ slug: string }> }) => {
    const { slug } = await context.params;
    const decoded = decodeURIComponent(slug);
    const location = getLocationBySlug(decoded) ?? getLocationById(decoded);
    if (!location) return notFound(`Aucun bureau pour « ${decoded} ».`);

    const today = new Date();
    return json({
      location,
      today: todayHours(location, today),
      slots: appointmentSlots(location, today),
    });
  }
);
