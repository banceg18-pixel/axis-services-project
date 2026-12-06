import { describe, it, expect } from 'vitest';
import { getOpeningStatus } from '@/services/opening-hours';
import type { OpeningDay } from '@/types/content';

// Fixture : Lun-Ven 9:30-17:30, Sam 10:00-17:00, Dim fermé
const hours: OpeningDay[] = [
  { day: 0, label: 'Lundi', closed: false, from: '09:30', to: '17:30', text: '9 h 30 - 17 h 30' },
  { day: 1, label: 'Mardi', closed: false, from: '09:30', to: '17:30', text: '9 h 30 - 17 h 30' },
  { day: 2, label: 'Mercredi', closed: false, from: '09:30', to: '17:30', text: '9 h 30 - 17 h 30' },
  { day: 3, label: 'Jeudi', closed: false, from: '09:30', to: '17:30', text: '9 h 30 - 17 h 30' },
  { day: 4, label: 'Vendredi', closed: false, from: '09:30', to: '17:30', text: '9 h 30 - 17 h 30' },
  { day: 5, label: 'Samedi', closed: false, from: '10:00', to: '17:00', text: '10 h - 17 h' },
  { day: 6, label: 'Dimanche', closed: true, text: 'Fermé' },
];

// 2026-09-30 est un mercredi
const wed = (h: number, m = 0) => new Date(2026, 8, 30, h, m);
// 2026-10-03 est un samedi ; 2026-10-04 dimanche ; 2026-10-05 lundi
const sat = (h: number, m = 0) => new Date(2026, 9, 3, h, m);
const sun = (h: number, m = 0) => new Date(2026, 9, 4, h, m);

describe('getOpeningStatus', () => {
  it('ouvert en milieu de journée', () => {
    const s = getOpeningStatus(hours, wed(12, 0));
    expect(s.open).toBe(true);
    expect(s.closingSoon).toBe(false);
    expect(s.text).toBe("Ouvert · jusqu'à 17:30");
  });

  it('ferme bientôt (dans les 30 min)', () => {
    const s = getOpeningStatus(hours, wed(17, 15));
    expect(s.open).toBe(true);
    expect(s.closingSoon).toBe(true);
    expect(s.label).toBe('Ferme bientôt');
  });

  it('fermé avant ouverture, rouvre le jour même', () => {
    const s = getOpeningStatus(hours, sat(9, 0));
    expect(s.open).toBe(false);
    expect(s.text).toBe('Fermé • samedi pour 10:00');
  });

  it('fermé après la fermeture, rouvre le lendemain', () => {
    const s = getOpeningStatus(hours, wed(18, 0));
    expect(s.open).toBe(false);
    expect(s.text).toBe('Fermé • jeudi pour 09:30');
  });

  it('dimanche fermé → rouvre lundi', () => {
    const s = getOpeningStatus(hours, sun(12, 0));
    expect(s.open).toBe(false);
    expect(s.text).toBe('Fermé • lundi pour 09:30');
  });

  it('exactement à l\'heure d\'ouverture = ouvert', () => {
    expect(getOpeningStatus(hours, wed(9, 30)).open).toBe(true);
  });

  it('exactement à l\'heure de fermeture = fermé', () => {
    expect(getOpeningStatus(hours, wed(17, 30)).open).toBe(false);
  });

  it('tous les jours fermés → « Fermé » sans détail', () => {
    const allClosed: OpeningDay[] = hours.map((h) => ({ ...h, closed: true, from: undefined, to: undefined }));
    const s = getOpeningStatus(allClosed, wed(12));
    expect(s.open).toBe(false);
    expect(s.text).toBe('Fermé');
  });
});
