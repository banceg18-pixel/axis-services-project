import type { OpeningDay } from '@/types/content';

/**
 * Statut d'ouverture d'un bureau à un instant donné.
 * Reproduit le comportement observé sur le site source (libellés :
 * « Ouvert jusqu'à », « Ferme bientôt », « Fermé • <jour> pour <heure> »).
 * Fonction PURE (l'instant `now` est injecté) → testable (MISSION §32.6).
 */
export interface OpeningStatus {
  open: boolean;
  closingSoon: boolean;
  /** Libellé court : "Ouvert" | "Fermé" */
  label: string;
  /** Détail : "jusqu'à 17:30" ou "samedi pour 10:00" */
  detail: string;
  /** Rendu complet : "Ouvert · jusqu'à 17:30" | "Fermé • samedi pour 10:00" */
  text: string;
}

const DAY_LABELS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

function jsDayToIndex(d: number): number {
  // JS: 0=dimanche … 6=samedi  →  index métier: 0=lundi … 6=dimanche
  return (d + 6) % 7;
}

function toMinutes(hhmm: string | undefined): number | null {
  if (!hhmm) return null;
  const parts = hhmm.split(':').map(Number);
  const h = parts[0];
  const m = parts[1] ?? 0;
  if (h === undefined || Number.isNaN(h)) return null;
  return h * 60 + (Number.isNaN(m) ? 0 : m);
}

export function getOpeningStatus(hours: OpeningDay[], now: Date = new Date()): OpeningStatus {
  const byDay = new Map(hours.map((h) => [h.day, h]));
  const todayIdx = jsDayToIndex(now.getDay());
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const today = byDay.get(todayIdx);

  // Ouvert maintenant ?
  if (today && !today.closed) {
    const from = toMinutes(today.from);
    const to = toMinutes(today.to);
    if (from !== null && to !== null && nowMin >= from && nowMin < to) {
      const closingSoon = to - nowMin <= 30;
      const detail = `jusqu'à ${today.to}`;
      return {
        open: true,
        closingSoon,
        label: closingSoon ? 'Ferme bientôt' : 'Ouvert',
        detail,
        text: `${closingSoon ? 'Ferme bientôt' : 'Ouvert'} · ${detail}`,
      };
    }
  }

  // Fermé : chercher la prochaine ouverture (aujourd'hui plus tard, sinon jours suivants)
  for (let offset = 0; offset < 8; offset++) {
    const idx = (todayIdx + offset) % 7;
    const d = byDay.get(idx);
    if (!d || d.closed || !d.from) continue;
    const from = toMinutes(d.from);
    if (offset === 0 && from !== null && nowMin >= from) continue; // aujourd'hui déjà passé
    const dayLabel = (DAY_LABELS[idx] ?? '').toLowerCase();
    const detail = `${dayLabel} pour ${d.from}`;
    return { open: false, closingSoon: false, label: 'Fermé', detail, text: `Fermé • ${detail}` };
  }

  return { open: false, closingSoon: false, label: 'Fermé', detail: '', text: 'Fermé' };
}
