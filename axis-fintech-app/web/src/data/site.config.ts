// Généré par scripts/data.mjs depuis src/generated/pages/*.json (variante desktop). Ne pas éditer à la main : relancer le script.
// Contenu de démonstration du template Saro (`demo: true`) : à remplacer avant publication (voir npm run check:launch).

export const siteConfig = {
  name: "Saro", // TODO: remplacer
  url: "https://sarofinance.framer.website", // TODO: remplacer (URL de production)
  contactEmail: "viyako.designs@gmail.com", // TODO: remplacer (e-mail de l'auteur du template)
  socials: {
    "X": "https://x.com/ViyakoDesigns", // TODO: remplacer
    "LinkedIn": "https://www.linkedin.com", // TODO: remplacer
    "Instagram": "https://www.instagram.com/viyako.design", // TODO: remplacer
    "Dribbble": "https://dribbble.com", // TODO: remplacer
  },
  // Crédit requis par la licence du template (Framer Marketplace) : à conserver.
  credit: { label: "Built by Viyako" },
  // Point d'envoi des formulaires (contact, newsletter). Vide = formulaires désactivés.
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "",
  demo: true,
} as const;
