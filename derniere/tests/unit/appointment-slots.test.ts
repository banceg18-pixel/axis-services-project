import { describe, it, expect } from 'vitest';
import { getSlotsForDate, getNextOpenDates } from '@/services/appointment-slots';
import type { OpeningDay } from '@/types/content';

const hours: OpeningDay[] = [
  { day: 0, label: 'Lundi', closed: false, from: '09:30', to: '17:30', text: '' },
  { day: 1, label: 'Mardi', closed: false, from: '09:30', to: '17:30', text: '' },
  { day: 2, label: 'Mercredi', closed: false, from: '09:30', to: '17:30', text: '' },
  { day: 3, label: 'Jeudi', closed: false, from: '09:30', to: '17:30', text: '' },
  { day: 4, label: 'Vendredi', closed: false, from: '09:30', to: '17:30', text: '' },
  { day: 5, label: 'Samedi', closed: false, from: '10:00', to: '17:00', text: '' },
  { day: 6, label: 'Dimanche', closed: true, text: 'Fermé' },
];

describe('getSlotsForDate', () => {
  it('génère des créneaux de 30 min en gardant une marge avant fermeture', () => {
    // 2026-09-30 = mercredi, 9:30-17:30, dernier créneau à 17:00 (marge 30)
    const slots = getSlotsForDate(hours, '2026-09-30');
    expect(slots[0]).toBe('09:30');
    expect(slots).toContain('12:00');
    expect(slots[slots.length - 1]).toBe('17:00');
    expect(slots).not.toContain('17:30');
  });

  it('jour fermé → aucun créneau', () => {
    // 2026-10-04 = dimanche
    expect(getSlotsForDate(hours, '2026-10-04')).toEqual([]);
  });

  it('date invalide → aucun créneau', () => {
    expect(getSlotsForDate(hours, 'pas-une-date')).toEqual([]);
  });

  it('samedi : créneaux 10:00 → 16:30', () => {
    const slots = getSlotsForDate(hours, '2026-10-03');
    expect(slots[0]).toBe('10:00');
    expect(slots[slots.length - 1]).toBe('16:30');
  });
});

describe('getNextOpenDates', () => {
  it('ne renvoie que des jours ouvrés et le bon nombre', () => {
    const from = new Date(2026, 9, 4); // dimanche
    const dates = getNextOpenDates(hours, 6, from);
    expect(dates).toHaveLength(6);
    // le dimanche de départ est exclu (fermé) → commence lundi 2026-10-05
    expect(dates[0]).toBe('2026-10-05');
    // aucune date dominicale
    for (const d of dates) {
      expect(new Date(d + 'T00:00:00').getDay()).not.toBe(0);
    }
  });
});
