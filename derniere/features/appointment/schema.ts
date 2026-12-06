import { z } from 'zod';

export const appointmentServices = [
  { value: 'vendre', label: 'Je souhaite vendre quelque chose' },
  { value: 'acheter', label: "Je souhaite acheter de l'or ou de l'argent" },
  { value: 'estimation', label: 'Je souhaiterais recevoir une offre sans engagement' },
  { value: 'retrait', label: 'Je souhaite retirer ma commande' },
  { value: 'autres', label: 'Autres' },
] as const;

export const salutations = [
  { value: 'monsieur', label: 'Monsieur' },
  { value: 'madame', label: 'Madame' },
] as const;

// Étape 1 — rendez-vous (service + lieu + créneau)
export const appointmentStep1Schema = z.object({
  service: z.enum(['vendre', 'acheter', 'estimation', 'retrait', 'autres'], {
    message: 'Sélectionnez un service',
  }),
  bureau: z.string().trim().min(1, 'Sélectionnez un bureau'),
  date: z.string().trim().min(1, 'Sélectionnez une date'),
  time: z.string().trim().min(1, 'Sélectionnez un créneau'),
});

// Étape 2 — coordonnées
export const appointmentStep2Schema = z.object({
  salutation: z.enum(['monsieur', 'madame'], { message: 'Sélectionnez une civilité' }),
  firstName: z.string().trim().min(1, 'Votre prénom est requis').max(80),
  lastName: z.string().trim().min(1, 'Votre nom est requis').max(80),
  email: z.string().trim().min(1, 'Adresse e-mail requise').email('Adresse e-mail invalide'),
  phone: z
    .string()
    .trim()
    .min(6, 'Numéro de téléphone invalide')
    .max(30)
    .regex(/^[+()/\d\s.-]+$/, 'Numéro de téléphone invalide'),
  message: z.string().trim().max(2000).optional().or(z.literal('')),
});

export const appointmentSchema = appointmentStep1Schema.merge(appointmentStep2Schema).extend({
  company: z.string().max(0).optional().or(z.literal('')), // honeypot
});

export type AppointmentStep1 = z.infer<typeof appointmentStep1Schema>;
export type AppointmentStep2 = z.infer<typeof appointmentStep2Schema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
