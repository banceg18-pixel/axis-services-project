// Branch ("bureaux") lookups shared by the location finder, the appointment
// form and the REST endpoints.
import rawLocations from "@/content/locations.json";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

export interface Location {
  id: string;
  cdnId: string;
  title: string;
  slug: string;
  zipcode: string;
  country: string;
  city: string;
  address: string;
  address2: string;
  phone: string;
  phoneParsed: string;
  lat: number;
  lon: number;
  province: string;
  type: string;
  disabled: boolean;
  weeklyHours: { day: string; hours: string }[];
}

const DAY_NAMES = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

let _cachedLocations: Location[] | null = null;

export function invalidateLocationsCache(): void {
  _cachedLocations = null;
}

export function getLocations(): Location[] {
  if (_cachedLocations) return _cachedLocations;
  try {
    const file = path.join(process.cwd(), "src", "content", "locations.json");
    if (existsSync(file)) {
      _cachedLocations = JSON.parse(readFileSync(file, "utf-8"));
      return _cachedLocations!;
    }
  } catch {}
  return rawLocations as Location[];
}

export function getLocationBySlug(slug: string): Location | null {
  const wanted = slug.replace(/^\/+|\/+$/g, "").toLowerCase();
  return (
    getLocations().find((l) => {
      const normalised = l.slug.replace(/^\/+|\/+$/g, "").toLowerCase();
      return normalised === wanted || normalised === `bureaux/${wanted}`;
    }) ?? null
  );
}

export function getLocationById(id: string): Location | null {
  return getLocations().find((l) => l.id === id || l.cdnId === id) ?? null;
}

function normalise(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

/** Great-circle distance in kilometres. */
export function distanceKm(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}

export interface LocationSearch {
  query?: string | null;
  country?: string | null;
  province?: string | null;
  near?: { lat: number; lon: number } | null;
  limit?: number;
}

export function searchLocations(
  options: LocationSearch
): (Location & { distanceKm?: number })[] {
  const { query = null, country = null, province = null, near = null, limit = 50 } = options;
  let items: (Location & { distanceKm?: number })[] = getLocations().filter((l) => !l.disabled);

  if (country) items = items.filter((l) => l.country.toUpperCase() === country.toUpperCase());
  if (province) {
    const wanted = normalise(province);
    items = items.filter((l) => normalise(l.province) === wanted);
  }
  if (query && query.trim()) {
    const needle = normalise(query);
    items = items.filter((l) =>
      [l.title, l.city, l.zipcode, l.province, l.address].some((field) =>
        normalise(String(field ?? "")).includes(needle)
      )
    );
  }
  if (near) {
    items = items
      .map((l) => ({ ...l, distanceKm: distanceKm(near, { lat: l.lat, lon: l.lon }) }))
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  } else {
    items = [...items].sort((a, b) => a.title.localeCompare(b.title, "fr"));
  }

  return items.slice(0, Math.min(Math.max(1, limit), 200));
}

export function todayHours(location: Location, date = new Date()) {
  const name = DAY_NAMES[date.getDay()];
  return location.weeklyHours.find((d) => d.day === name) ?? null;
}

/** Opening slots offered by the appointment form, derived from the branch hours. */
export function appointmentSlots(location: Location, date: Date): string[] {
  const hours = todayHours(location, date);
  if (!hours || /ferm/i.test(hours.hours)) return [];
  const match = hours.hours.match(/(\d{1,2})\s*h\s*(\d{2})?\s*-\s*(\d{1,2})\s*h\s*(\d{2})?/i);
  if (!match) return [];
  const start = Number(match[1]) * 60 + Number(match[2] ?? 0);
  const end = Number(match[3]) * 60 + Number(match[4] ?? 0);
  const slots: string[] = [];
  for (let minutes = start; minutes + 30 <= end; minutes += 30) {
    const h = String(Math.floor(minutes / 60)).padStart(2, "0");
    const m = String(minutes % 60).padStart(2, "0");
    slots.push(`${h}:${m}`);
  }
  return slots;
}
