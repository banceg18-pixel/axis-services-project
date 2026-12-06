// What the service and about pages may show of the shop's contact details.
//
// brand.ts still carries placeholders ("XX XX XX XX XX", "[À compléter]")
// until the client provides the real values: those pages leave a placeholder
// out instead of printing it, and pick the value up as soon as it is filled in.
import { APPOINTMENT_HOURS } from "./appointments";
import { BRAND_EMAIL, BRAND_PHONE, BRAND_SHOP_ADDRESS } from "./brand";

/** A real value: not empty and not one of brand.ts's "[À compléter]" markers. */
export function isFilled(value: string | null | undefined): value is string {
  return Boolean(value && value.trim() && !/[àa] compl[ée]ter/i.test(value));
}

/** The shop's phone number, or null while the "XX XX XX XX XX" placeholder is set. */
export const SHOP_PHONE = BRAND_PHONE && !/x{2}/i.test(BRAND_PHONE.display) ? BRAND_PHONE : null;

export const SHOP_EMAIL = isFilled(BRAND_EMAIL) ? BRAND_EMAIL : null;

/** The address customers are welcomed at, or null until it is known. */
export const SHOP_ADDRESS = isFilled(BRAND_SHOP_ADDRESS) ? BRAND_SHOP_ADDRESS : null;

const WEEK = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

/** "09h30 - 17h00" → "9h30 – 17h00" */
function readable(hours: string): string {
  return hours.replace(/\b0(\d)h/g, "$1h").replace(/\s*-\s*/, " – ");
}

/**
 * The appointment hours (content/appointments.ts, the calendar's own source),
 * Monday first, with consecutive days sharing the same hours grouped:
 * "Lundi – Vendredi : 9h30 – 17h00", "Samedi – Dimanche : Fermé".
 */
export function openingHours(): { days: string; hours: string; closed: boolean }[] {
  const byDay = new Map(APPOINTMENT_HOURS.map((entry) => [entry.day, entry.hours]));
  const rows: { first: string; last: string; hours: string }[] = [];
  for (const day of WEEK) {
    const hours = byDay.get(day) ?? "Fermé";
    const previous = rows.at(-1);
    if (previous && previous.hours === hours) previous.last = day;
    else rows.push({ first: day, last: day, hours });
  }
  return rows.map(({ first, last, hours }) => {
    const closed = /ferm/i.test(hours);
    return {
      days: first === last ? first : `${first} – ${last}`,
      hours: closed ? "Fermé" : readable(hours),
      closed,
    };
  });
}
