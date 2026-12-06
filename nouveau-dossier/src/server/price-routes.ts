// Routes of the source site that display a live metal quote, mapped to the
// metal the backend must highlight.
export const PRICE_ROUTES: Record<string, string> = {
  "/prix-actuel-de-lor/": "gold",
  "/cours-actuel-de-lor/": "gold",
  "/prix-actuel-de-largent/": "silver",
  "/cours-actuel-de-largent/": "silver",
  "/que-signifie-le-prix-de-argent/": "silver",
  "/cours-actuel-du-platine/": "platinum",
  "/cours-actuel-du-palladium/": "palladium",
};

export function metalForRoute(route: string): string | undefined {
  return PRICE_ROUTES[route];
}
