// The number of locations in src/content/locations.json (reported by the
// health endpoint). No page prints it: the site shows no location count.
import locations from "./locations.json";

export const LOCATION_COUNT: number = (locations as unknown[]).length;
