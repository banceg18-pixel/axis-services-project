// Distills the raw location-finder payload (crawl-data/locations-raw.json) into a
// stable content file. The source embeds a rolling 10-day opening_hours window keyed
// by absolute date (regenerated on every request) — we collapse that into a
// day-of-week pattern instead of freezing "today"'s dates into the static site.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const raw = JSON.parse(readFileSync("crawl-data/locations-raw.json", "utf-8"));

const DAY_ORDER = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

function weeklyPattern(openingHours) {
  const byDay = {};
  for (const entry of Object.values(openingHours || {})) {
    if (!(entry.day_long in byDay)) {
      byDay[entry.day_long] = entry.whole_day_closed ? "Fermé" : entry.text.trim();
    }
  }
  return DAY_ORDER.filter((d) => d in byDay).map((day) => ({ day, hours: byDay[day] }));
}

function slugFromGuid(guid) {
  try {
    const u = new URL(guid);
    return u.pathname.replace(/^\/|\/$/g, "");
  } catch {
    return "";
  }
}

const locations = raw.map((loc) => ({
  id: loc.id,
  cdnId: loc.cdn_id,
  title: loc.post_title,
  slug: slugFromGuid(loc.guid),
  zipcode: loc.zipcode,
  country: loc.country,
  city: loc.city,
  address: loc.address,
  address2: loc.address2,
  phone: loc.phone,
  phoneParsed: loc.phoneparsed,
  lat: Number(loc.lat),
  lon: Number(loc.lon),
  province: loc.province,
  type: loc.type,
  disabled: loc.disabled,
  weeklyHours: weeklyPattern(loc.opening_hours),
}));

mkdirSync("src/content", { recursive: true });
writeFileSync(
  path.join("src", "content", "locations.json"),
  JSON.stringify(locations, null, 2)
);
console.log(`Wrote ${locations.length} locations to src/content/locations.json`);
