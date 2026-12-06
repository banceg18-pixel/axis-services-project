// Opening hours offered by the appointment calendar.
//
// PLACEHOLDER hours — replace with the real ones. Format per day: "09h30 - 17h00"
// or "Fermé". Slots are generated every 30 minutes inside that window.
export const APPOINTMENT_HOURS: { day: string; hours: string }[] = [
  { day: "Dimanche", hours: "Fermé" },
  { day: "Lundi", hours: "09h30 - 17h00" },
  { day: "Mardi", hours: "09h30 - 17h00" },
  { day: "Mercredi", hours: "09h30 - 17h00" },
  { day: "Jeudi", hours: "09h30 - 17h00" },
  { day: "Vendredi", hours: "09h30 - 17h00" },
  { day: "Samedi", hours: "Fermé" },
];

/** How far ahead a visitor can book. */
export const APPOINTMENT_MAX_DAYS_AHEAD = 90;
