import type { Testimonial } from "@/lib/types";
import { img } from "@/lib/images";

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Léa M.",
    role: "Prêt perso — Bordeaux",
    quote:
      "Simulation faite le soir depuis mon canapé, réponse dans la foulée, fonds reçus 3 jours après. Honnêtement je ne pensais pas que ce serait aussi simple.",
    avatar: img("person-lea.jpg"),
    rating: 5,
  },
  {
    name: "Karim B.",
    role: "Prêt auto — Lille",
    quote:
      "J'ai pu valider mon financement avant même d'aller chez le concessionnaire. Taux clair, zéro frais caché, tout en ligne.",
    avatar: img("person-karim.jpg"),
    rating: 5,
  },
  {
    name: "Manon D.",
    role: "Prêt travaux — Lyon",
    quote:
      "Interface hyper claire, on comprend tout de suite sa mensualité. Le parcours étape par étape m'a mise en confiance.",
    avatar: img("person-manon.jpg"),
    rating: 5,
  },
  {
    name: "Yanis R.",
    role: "Rachat de crédits — Marseille",
    quote:
      "Mes trois crédits regroupés en une seule mensualité, nettement plus légère. Un vrai bol d'air pour mon budget.",
    avatar: img("person-yanis.jpg"),
    rating: 5,
  },
  {
    name: "Chloé P.",
    role: "Prêt projets — Nantes",
    quote:
      "J'ai financé mon voyage de noces sans vider mon épargne. Rapide, transparent, je recommande les yeux fermés.",
    avatar: img("person-chloe.jpg"),
    rating: 5,
  },
];

export const RATING = { score: "4,9/5", basis: "Plus de 8 400 avis clients" };
