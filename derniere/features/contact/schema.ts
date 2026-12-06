import { z } from 'zod';

export const contactTypes = [
  { value: 'general', label: "J'ai une question d'ordre général" },
  { value: 'encheres', label: "J'ai une question concernant la vente aux enchères" },
] as const;

/** Schéma unique client/serveur (MISSION §31). */
export const contactSchema = z.object({
  type: z.enum(['general', 'encheres'], { message: 'Sélectionnez un type de question' }),
  location: z.string().trim().min(1, 'Sélectionnez une agence'),
  firstName: z.string().trim().min(1, 'Votre prénom est requis').max(80),
  lastName: z.string().trim().min(1, 'Votre nom est requis').max(80),
  email: z.string().trim().min(1, 'Adresse e-mail requise').email('Adresse e-mail invalide'),
  phone: z
    .string()
    .trim()
    .min(6, 'Numéro de téléphone invalide')
    .max(30)
    .regex(/^[+()/\d\s.-]+$/, 'Numéro de téléphone invalide'),
  message: z.string().trim().min(10, 'Votre message doit contenir au moins 10 caractères').max(3000),
  // honeypot
  company: z.string().max(0).optional().or(z.literal('')),
});

export type ContactInput = z.infer<typeof contactSchema>;
