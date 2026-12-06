// The place an appointment is booked at.
//
// Branches ("bureaux") were removed with the previous catalogue, so the calendar
// books against a single default venue whose hours come from
// src/content/appointments.ts. If branches are added back, passing a branch
// slug/id still resolves to that branch, exactly as before.
import { BRAND_NAME } from "@/content/brand";
import { APPOINTMENT_HOURS } from "@/content/appointments";
import { getLocationById, getLocationBySlug, type Location } from "./locations";

export const DEFAULT_VENUE_ID = "default";

const DEFAULT_VENUE: Location = {
  id: DEFAULT_VENUE_ID,
  cdnId: DEFAULT_VENUE_ID,
  title: BRAND_NAME,
  slug: DEFAULT_VENUE_ID,
  zipcode: "",
  country: "",
  city: "",
  address: "",
  address2: "",
  phone: "",
  phoneParsed: "",
  lat: 0,
  lon: 0,
  province: "",
  type: "",
  disabled: false,
  weeklyHours: APPOINTMENT_HOURS,
};

/** No parameter (or "default") → the default venue; otherwise a branch, or null. */
export function resolveVenue(param?: string | null): Location | null {
  if (!param || param === DEFAULT_VENUE_ID) return DEFAULT_VENUE;
  return getLocationBySlug(param) ?? getLocationById(param);
}
