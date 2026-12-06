import { z } from 'zod';

/** Schéma unique partagé client/serveur (MISSION §31). */
export const newsletterSchema = z.object({
  email: z.string().trim().min(1, 'Adresse e-mail requise').email('Adresse e-mail invalide'),
  // honeypot : doit rester vide
  company: z.string().max(0).optional().or(z.literal('')),
});

export type NewsletterInput = z.infer<typeof newsletterSchema>;
