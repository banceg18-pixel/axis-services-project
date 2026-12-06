import { describe, it, expect } from 'vitest';
import { contactSchema } from '@/features/contact/schema';
import { appointmentStep1Schema, appointmentStep2Schema } from '@/features/appointment/schema';
import { newsletterSchema } from '@/features/newsletter/schema';

describe('newsletterSchema', () => {
  it('accepte un email valide', () => {
    expect(newsletterSchema.safeParse({ email: 'a@b.com', company: '' }).success).toBe(true);
  });
  it('rejette un email invalide', () => {
    expect(newsletterSchema.safeParse({ email: 'pas-un-email' }).success).toBe(false);
  });
});

describe('contactSchema', () => {
  const valid = {
    type: 'general',
    location: 'aarschot',
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean@example.com',
    phone: '0800 26 812',
    message: 'Bonjour, ceci est un message de test suffisamment long.',
    company: '',
  };
  it('accepte des données valides', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });
  it('rejette un message trop court', () => {
    expect(contactSchema.safeParse({ ...valid, message: 'court' }).success).toBe(false);
  });
  it('rejette un type inconnu', () => {
    expect(contactSchema.safeParse({ ...valid, type: 'autre' }).success).toBe(false);
  });
  it('rejette un téléphone avec des lettres', () => {
    expect(contactSchema.safeParse({ ...valid, phone: 'abcdef' }).success).toBe(false);
  });
});

describe('appointment schemas', () => {
  it('étape 1 valide', () => {
    expect(
      appointmentStep1Schema.safeParse({
        service: 'vendre',
        bureau: 'aarschot',
        date: '2026-10-05',
        time: '10:00',
      }).success,
    ).toBe(true);
  });
  it('étape 1 : service manquant rejeté', () => {
    expect(
      appointmentStep1Schema.safeParse({ bureau: 'aarschot', date: '2026-10-05', time: '10:00' }).success,
    ).toBe(false);
  });
  it('étape 2 valide', () => {
    expect(
      appointmentStep2Schema.safeParse({
        salutation: 'madame',
        firstName: 'Marie',
        lastName: 'Martin',
        email: 'marie@example.com',
        phone: '+32 470 12 34 56',
        message: '',
      }).success,
    ).toBe(true);
  });
});
