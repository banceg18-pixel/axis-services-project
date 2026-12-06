import { EMAIL } from "./kingsman";

/**
 * Legal pages — TEMPLATES. Every "[À compléter …]" must be filled in by
 * Kingsman (and ideally reviewed by a lawyer) before going live.
 */
export type LegalPageContent = {
  slug: string;
  /** short label used in the document switcher */
  short: string;
  title: string;
  description: string;
  updated: string;
  sections: { id?: string; heading: string; body: string[] }[];
};

const TODO = (what: string) => `[À compléter : ${what}]`;

export const legalPages: Record<"mentions" | "privacy" | "terms", LegalPageContent> = {
  mentions: {
    slug: "mentions-legales",
    short: "Mentions légales",
    title: "Mentions légales",
    description: "Éditeur, hébergement et contact du site Kingsman.",
    updated: "Version provisoire — octobre 2026",
    sections: [
      {
        id: "editeur",
        heading: "Éditeur du site",
        body: [
          `Raison sociale : ${TODO("dénomination de la société")}`,
          `Adresse : ${TODO("adresse du siège, Bénin")}`,
          `IFU / RCCM : ${TODO("numéros d'immatriculation")}`,
          `Directeur de la publication : ${TODO("nom")}`,
        ],
      },
      {
        id: "contact",
        heading: "Contact",
        body: [
          "WhatsApp (messages uniquement) : +33 6 40 87 07 40.",
          `E-mail : ${EMAIL}`,
        ],
      },
      {
        id: "hebergement",
        heading: "Hébergement",
        body: ["Le site est hébergé par Hostinger International Limited, 61 Lordou Vironos str., 6023 Larnaca, Chypre — hostinger.fr."],
      },
      {
        heading: "Propriété intellectuelle",
        body: ["La marque Kingsman, son logo, les photographies des produits et les textes de ce site sont la propriété de leurs titulaires respectifs. Toute reproduction sans autorisation est interdite."],
      },
    ],
  },
  privacy: {
    slug: "confidentialite",
    short: "Confidentialité",
    title: "Politique de confidentialité",
    description: "Comment le site Kingsman traite vos données.",
    updated: "Version provisoire — octobre 2026",
    sections: [
      {
        heading: "Données collectées par ce site",
        body: [
          "Ce site ne comporte ni compte client, ni outil de mesure d'audience, ni cookie publicitaire.",
          "Quelques informations techniques sont enregistrées uniquement dans votre navigateur (stockage local) : animation d'ouverture déjà vue, avertissement « 18+ » fermé, offre de bienvenue affichée ou acceptée. Elles ne sont jamais transmises.",
        ],
      },
      {
        heading: "Commandes et paiement",
        body: [
          "Le paiement par carte est assuré par Stripe Payments Europe Ltd. Les données de carte bancaire sont saisies dans le formulaire sécurisé de Stripe et ne transitent jamais par les serveurs de Kingsman.",
          "Pour traiter votre commande, Kingsman reçoit de Stripe : nom, e-mail, téléphone, adresse de livraison (si livraison), offre choisie et montant payé.",
          `Durée de conservation et responsable du traitement : ${TODO("à préciser")}`,
          "Si vous nous contactez sur WhatsApp, les échanges sont soumis à la politique de confidentialité de WhatsApp (Meta).",
        ],
      },
      {
        heading: "Vos droits",
        body: [
          `Vous pouvez demander l'accès à vos données, leur rectification ou leur suppression en écrivant à ${EMAIL}. Nous vous répondons dans un délai d'un mois.`,
          `Cadre légal applicable et responsable du traitement : ${TODO("à préciser")}`,
        ],
      },
    ],
  },
  terms: {
    slug: "conditions-de-vente",
    short: "Conditions de vente",
    title: "Conditions générales de vente",
    description: "Conditions applicables aux commandes Kingsman.",
    updated: "Version provisoire — octobre 2026",
    sections: [
      { heading: "Produit", body: ["Kingsman Candy est un complément alimentaire réservé aux adultes (18 ans et plus). Il ne s'agit pas d'un médicament. La commande implique de certifier avoir 18 ans ou plus."] },
      {
        heading: "Offres et prix",
        body: [
          "Découverte — 3 sachets : 20,00 € TTC, livraison 5,00 € ou retrait gratuit.",
          "La Boîte — 1 boîte de 12 bonbons : 53,99 € TTC, livraison offerte.",
          "Le Trio — 3 boîtes : 144,99 € TTC, livraison gratuite en 24 h.",
          "Offre de bienvenue : une remise de 5 % sur la Boîte peut être proposée pendant la visite ; elle est appliquée automatiquement au paiement et n'est pas cumulable.",
        ],
      },
      {
        heading: "Paiement",
        body: [
          "Le paiement s'effectue en ligne par carte bancaire (Visa, Mastercard, CB) via le prestataire sécurisé Stripe. La commande est ferme dès la confirmation du paiement ; un récapitulatif est envoyé par e-mail.",
        ],
      },
      {
        heading: "Livraison et retrait",
        body: [
          "Livraison en France : offerte pour La Boîte et Le Trio, 5,00 € pour la Découverte (ou retrait gratuit). Colis neutre et discret.",
          "Hors de France : les frais de livraison sont facturés en supplément selon la destination. La commande se fait sur WhatsApp ; le montant exact vous est indiqué avant le paiement.",
          `Délais : 2 à 3 jours ouvrés pour la Découverte, 24 h pour le Trio, ${TODO("délai de La Boîte")} pour La Boîte.`,
          "Retrait gratuit (offre Découverte) : à la gare d'Enghien-les-Bains (95880). L'heure et le point de rendez-vous sont convenus avec vous sur WhatsApp après la commande.",
        ],
      },
      {
        heading: "Rétractation, retours et réclamations",
        body: [
          `Vous disposez de 14 jours à compter de la réception de votre commande pour exercer votre droit de rétractation, sans avoir à vous justifier : écrivez-nous à ${EMAIL}. Pour des raisons d'hygiène et de protection de la santé, ce droit ne s'applique pas aux sachets ouverts après la livraison (article L221-28 du Code de la consommation).`,
          `Les produits non ouverts sont à retourner à : ${TODO("adresse de retour")}. Le remboursement intervient au plus tard 14 jours après votre demande (il peut être différé jusqu'à la réception du retour), par le même moyen de paiement.`,
          `Pour toute réclamation (colis endommagé, erreur de commande) : ${EMAIL} ou WhatsApp.`,
        ],
      },
    ],
  },
};
