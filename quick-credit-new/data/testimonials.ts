import type { Testimonial } from "@/lib/types";
import { img } from "@/lib/images";

// Un témoignage principal, une carte de note, et un témoignage secondaire.

export const PRIMARY_TESTIMONIAL: Testimonial = {
  name: "Camille & Damien R.",
  role: "Primo-accédants — Nantes",
  quote:
    "Nous pensions que notre dossier serait compliqué pour un premier achat. QuickConfort a tout pris en main, négocié un taux que notre banque n'aurait jamais proposé, et nous a expliqué chaque étape simplement. Nous avons signé en six semaines.",
  avatar: img("person-sarah.jpg"),
};

export const RATING = {
  name: "Thomas B.",
  role: "Investisseur locatif",
  score: "4,9/5",
  basis: "Sur la base de 640+ avis clients",
  avatar: img("person-thomas.jpg"),
};

export const SECONDARY_TESTIMONIAL: Testimonial = {
  name: "Sophie L.",
  role: "Rachat de crédits — Lyon",
  quote:
    "Grâce au regroupement de mes crédits, j'ai réduit mes mensualités de près de 40 %. Un vrai soulagement, et un conseiller toujours disponible.",
  avatar: img("person-aicha.jpg"),
};
