import { badRequest, handler, json, readJson, Validator, validationResponse } from "@/server/http";
import { appointmentSlots, type Location } from "@/server/locations";
import { resolveVenue } from "@/server/appointment-venue";
import { APPOINTMENT_MAX_DAYS_AHEAD } from "@/content/appointments";
import { insert, list, newReference } from "@/server/store";
import { isWordPressConfigured, wpForm, wpPublic, wpAuth } from "@/server/wp";

export const dynamic = "force-dynamic";

const PURPOSES = ["vendre", "acheter", "estimation", "expertise", "autre"] as const;

export interface Appointment {
  id: string;
  reference: string;
  createdAt: string;
  locationId: string;
  locationTitle: string;
  date: string;
  time: string;
  purpose: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  notes: string | null;
  status: "booked" | "cancelled";
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function noon(day: string): Date {
  return new Date(`${day}T12:00:00`);
}

function takenTimes(venue: Location, day: string): Set<string> {
  return new Set(
    list<Appointment>("appointments")
      .filter((a) => a.status === "booked" && a.locationId === venue.id && a.date === day)
      .map((a) => a.time)
  );
}

/** Slots of a day, flagged unavailable when already booked or already past. */
function daySlots(venue: Location, day: string) {
  const taken = takenTimes(venue, day);
  const now = Date.now();
  return appointmentSlots(venue, noon(day)).map((time) => ({
    time,
    available: !taken.has(time) && new Date(`${day}T${time}:00`).getTime() > now,
  }));
}

/** Last day that can still be booked (inclusive), as AAAA-MM-JJ. */
function lastBookableDay(): string {
  const limit = new Date();
  limit.setDate(limit.getDate() + APPOINTMENT_MAX_DAYS_AHEAD);
  return `${limit.getFullYear()}-${pad(limit.getMonth() + 1)}-${pad(limit.getDate())}`;
}

/**
 * GET /api/appointments?date=2026-09-22          — slots of one day
 * GET /api/appointments?month=2026-09            — availability of each day of a month
 * Both accept `location=<slug|id>`; without it the default venue is used.
 *
 * When WordPress is configured (see src/server/wp.ts), this proxies the
 * plugin's own `mj/v1/appointment-availability` route — the same hours and
 * the same bookings wp-admin shows under "Rendez-vous" — instead of the local
 * fallback below.
 */
export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const locationParam = params.get("location");

  if (isWordPressConfigured()) {
    const qs = new URLSearchParams();
    if (locationParam) qs.set("location", locationParam);
    if (params.get("month")) qs.set("month", params.get("month")!);
    if (params.get("date")) qs.set("date", params.get("date")!);
    const result = await wpPublic(`/mj/v1/appointment-availability&${qs.toString()}`);
    if (result) return json(result);
    // WordPress unreachable: fall through to the local computation below.
  }

  const venue = resolveVenue(locationParam);
  if (!venue) return badRequest(`Bureau inconnu : « ${locationParam} ».`);
  const venueInfo = { id: venue.id, title: venue.title, slug: venue.slug };

  const monthParam = params.get("month");
  if (monthParam) {
    if (!MONTH_RE.test(monthParam)) return badRequest("Format de mois attendu : AAAA-MM.");
    const [year, month] = monthParam.split("-").map(Number);
    if (month < 1 || month > 12) return badRequest("Mois invalide.");
    const daysInMonth = new Date(year, month, 0).getDate();
    const last = lastBookableDay();
    const days: Record<string, { open: boolean; free: number }> = {};
    for (let d = 1; d <= daysInMonth; d++) {
      const day = `${year}-${pad(month)}-${pad(d)}`;
      const slots = day > last ? [] : daySlots(venue, day);
      days[day] = { open: slots.length > 0, free: slots.filter((s) => s.available).length };
    }
    return json({ location: venueInfo, month: monthParam, days, lastBookableDay: last });
  }

  const dateParam = params.get("date");
  if (dateParam && !DATE_RE.test(dateParam)) {
    return badRequest("Format de date attendu : AAAA-MM-JJ.");
  }
  const now = new Date();
  const day = dateParam ?? `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (Number.isNaN(noon(day).getTime())) return badRequest("Date invalide.");

  const slots = day > lastBookableDay() ? [] : daySlots(venue, day);
  return json({ location: venueInfo, date: day, slots, closed: slots.length === 0 });
});

/**
 * POST /api/appointments — book a slot (the “Planifiez votre rendez-vous” flow).
 * Validation stays here either way; only the storage backend changes. With
 * WordPress configured, the booking becomes a `mj_appointment` post — visible
 * and manageable (cancel, edit) from wp-admin ▸ Rendez-vous immediately.
 */
export const POST = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);

  if (validator.honeypot()) return badRequest("Requête refusée.");

  const locationParam = validator.string("locationId", { max: 60 });
  const date = validator.string("date", { required: true, max: 10 });
  const time = validator.string("time", { required: true, max: 5 });
  const firstName = validator.string("firstName", { required: true, max: 80 });
  const lastName = validator.string("lastName", { required: true, max: 80 });
  const email = validator.email("email");
  const phone = validator.string("phone", { max: 40 });
  const notes = validator.string("notes", { max: 2000 });
  const purpose = validator.oneOf("purpose", PURPOSES, "autre");

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Formulaire invalide.");
  }

  if (!DATE_RE.test(date as string)) {
    return badRequest("Date invalide.", { date: "Format attendu : AAAA-MM-JJ." });
  }
  if (!TIME_RE.test(time as string)) {
    return badRequest("Heure invalide.", { time: "Format attendu : HH:MM." });
  }
  const when = new Date(`${date}T${time}:00`);
  if (Number.isNaN(when.getTime())) return badRequest("Date ou heure invalide.");
  if (when.getTime() < Date.now()) {
    return badRequest("Ce créneau est déjà passé.", { date: "Choisissez une date future." });
  }
  if ((date as string) > lastBookableDay()) {
    return badRequest("Date trop éloignée.", {
      date: `Réservation possible jusqu'à ${APPOINTMENT_MAX_DAYS_AHEAD} jours à l'avance.`,
    });
  }

  if (isWordPressConfigured()) {
    const result = await wpAuth<{ id: number; meta: { mj_reference: string } }>("/mj/v1/appointments", {
      ...wpForm({
        mj_location_id: locationParam || "default",
        mj_date: date as string,
        mj_time: time as string,
        mj_purpose: purpose,
        mj_first_name: firstName as string,
        mj_last_name: lastName as string,
        mj_email: email as string,
        mj_phone: phone,
        mj_notes: notes,
        mj_status: "booked",
      }),
    });
    if (result.ok && result.data) {
      return json(
        {
          appointment: {
            reference: result.data.meta.mj_reference,
            date,
            time,
            locationTitle: locationParam || "défaut",
          },
          message: "Votre rendez-vous est confirmé.",
        },
        { status: 201 }
      );
    }
    if (result.status === 409) {
      return badRequest("Ce créneau vient d'être réservé.", { time: "Créneau déjà réservé." });
    }
    // WordPress configured but unreachable: fall through to the local store below
    // rather than losing the booking.
  }

  const venue = resolveVenue(locationParam);
  if (!venue) return badRequest("Bureau inconnu.", { locationId: "Bureau inconnu." });

  const slots = appointmentSlots(venue, when);
  if (!slots.includes(time as string)) {
    return badRequest("Ce créneau n'est pas proposé.", { time: "Créneau indisponible." });
  }

  const alreadyBooked = list<Appointment>("appointments").some(
    (a) => a.status === "booked" && a.locationId === venue.id && a.date === date && a.time === time
  );
  if (alreadyBooked) {
    return badRequest("Ce créneau vient d'être réservé.", { time: "Créneau déjà réservé." });
  }

  const appointment = await insert<Appointment>("appointments", {
    id: "",
    reference: newReference("RDV"),
    createdAt: new Date().toISOString(),
    locationId: venue.id,
    locationTitle: venue.title,
    date: date as string,
    time: time as string,
    purpose,
    firstName: firstName as string,
    lastName: lastName as string,
    email: email as string,
    phone,
    notes,
    status: "booked",
  });

  return json({ appointment, message: "Votre rendez-vous est confirmé." }, { status: 201 });
});
