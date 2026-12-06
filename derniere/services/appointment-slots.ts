import type { OpeningDay } from '@/types/content';

/**
 * Génère les créneaux de rendez-vous disponibles pour une date donnée, à partir
 * des horaires d'ouverture du bureau. Fonction PURE → testable (MISSION §32.6).
 *
 * @param hours  horaires hebdomadaires du bureau
 * @param dateIso date au format "YYYY-MM-DD"
 * @param stepMin pas en minutes (défaut 30)
 * @param lastOffsetMin marge avant fermeture pour le dernier créneau (défaut 30)
 */
export function getSlotsForDate(
  hours: OpeningDay[],
  dateIso: string,
  stepMin = 30,
  lastOffsetMin = 30,
): string[] {
  const d = new Date(dateIso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return [];
  const dayIdx = (d.getDay() + 6) % 7; // 0=lundi
  const day = hours.find((h) => h.day === dayIdx);
  if (!day || day.closed || !day.from || !day.to) return [];

  const [fh, fm] = day.from.split(':').map(Number);
  const [th, tm] = day.to.split(':').map(Number);
  const start = (fh ?? 0) * 60 + (fm ?? 0);
  const end = (th ?? 0) * 60 + (tm ?? 0) - lastOffsetMin;

  const slots: string[] = [];
  for (let t = start; t <= end; t += stepMin) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
  return slots;
}

/** Prochaines N dates ouvrées (non fermées) à partir d'aujourd'hui. */
export function getNextOpenDates(hours: OpeningDay[], count = 14, from: Date = new Date()): string[] {
  const out: string[] = [];
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < 60 && out.length < count; i++) {
    const dayIdx = (cursor.getDay() + 6) % 7;
    const day = hours.find((h) => h.day === dayIdx);
    if (day && !day.closed) {
      out.push(
        `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`,
      );
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}
