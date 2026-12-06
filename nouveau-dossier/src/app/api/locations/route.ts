import { handler, json } from "@/server/http";
import { getLocations, searchLocations } from "@/server/locations";

export const dynamic = "force-dynamic";

/**
 * GET /api/locations?q=Liège&country=BE&province=Namur&lat=&lon=&limit=20
 * Returns the branches, sorted by distance when lat/lon are supplied.
 */
export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const lat = Number(params.get("lat"));
  const lon = Number(params.get("lon"));
  const near = Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null;

  const items = searchLocations({
    query: params.get("q") ?? params.get("search"),
    country: params.get("country"),
    province: params.get("province"),
    near,
    limit: Number(params.get("limit") ?? 50) || 50,
  });

  return json({
    items,
    total: items.length,
    available: getLocations().filter((l) => !l.disabled).length,
  });
});
