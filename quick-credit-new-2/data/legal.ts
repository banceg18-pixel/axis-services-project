import type { LegalDoc } from "@/lib/types";

export const LEGAL: LegalDoc[] = [
  {
    slug: "mentions-legales",
    title: "Mentions légales",
    updated: "9 avril 2026",
    intro:
      "Les présentes mentions légales encadrent l'utilisation du site www.quickconso.fr. En y accédant, vous acceptez les dispositions qui suivent.",
    sections: [
      {
        heading: "1. Éditeur",
        body: [
          "Le site QuickConso est édité par QuickConso SAS, au capital de 50 000 €, immatriculée au RCS de Paris sous le numéro 900 000 000, dont le siège est situé 24 rue du Faubourg Saint-Antoine, 75012 Paris.",
          "Contact : bonjour@quickconso.fr — 01 84 80 10 10.",
        ],
      },
      {
        heading: "2. Statut d'intermédiaire",
        body: [
          "QuickConso exerce une activité d'intermédiaire en opérations de banque et en services de paiement (IOBSP), immatriculée à l'ORIAS sous le numéro 24 000 000, vérifiable sur www.orias.fr.",
          "QuickConso présente, propose ou aide à la conclusion d'opérations de crédit à la consommation sans jamais octroyer elle-même les crédits : l'octroi relève exclusivement du prêteur.",
        ],
      },
      {
        heading: "3. Avertissement crédit",
        body: [
          "Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager. Aucun versement ne peut être exigé d'un particulier avant l'obtention d'un prêt.",
          "Les informations du site sont fournies à titre indicatif et ne constituent ni une offre de prêt, ni un engagement contractuel.",
        ],
      },
      {
        heading: "4. Propriété intellectuelle",
        body: [
          "L'ensemble des contenus (textes, visuels, logo, mise en page) est la propriété de QuickConso ou de ses partenaires. Toute reproduction sans autorisation écrite est interdite.",
        ],
      },
      {
        heading: "5. Hébergement",
        body: [
          "Le site est hébergé par un prestataire professionnel assurant la disponibilité et la sécurité des données selon les standards du secteur.",
        ],
      },
      {
        heading: "6. Droit applicable",
        body: [
          "Les présentes mentions sont régies par le droit français. Tout litige relève de la compétence des tribunaux français.",
        ],
      },
    ],
    footerNote: {
      heading: "Une question ?",
      body: "Pour toute question relative à ces mentions, écrivez-nous à bonjour@quickconso.fr.",
    },
  },
  {
    slug: "confidentialite",
    title: "Politique de confidentialité",
    updated: "9 avril 2026",
    intro:
      "La protection de vos données est une priorité. Cette politique explique comment nous collectons, utilisons et protégeons vos informations, conformément au RGPD.",
    sections: [
      {
        heading: "1. Données collectées",
        body: ["Nous collectons notamment :"],
        items: [
          "Identité et contact : nom, prénom, e-mail, téléphone.",
          "Données projet : montant, objet du prêt, situation professionnelle et revenus, via nos formulaires de simulation et de demande.",
          "Données de navigation : adresse IP, type de navigateur, pages consultées.",
        ],
      },
      {
        heading: "2. Utilisation",
        body: ["Vos données servent à :"],
        items: [
          "étudier votre demande et vous proposer une offre adaptée,",
          "vous recontacter et suivre votre dossier,",
          "améliorer nos services,",
          "respecter nos obligations légales.",
        ],
      },
      {
        heading: "3. Base légale et partage",
        body: [
          "Le traitement repose sur votre consentement et sur les démarches précontractuelles effectuées à votre demande. Vos données ne sont transmises qu'aux partenaires prêteurs nécessaires à l'étude, et ne sont jamais revendues.",
        ],
      },
      {
        heading: "4. Cookies",
        body: [
          "Nous utilisons des cookies pour le bon fonctionnement du site et la mesure d'audience. Vous pouvez les refuser via votre navigateur.",
        ],
      },
      {
        heading: "5. Sécurité et conservation",
        body: [
          "Des mesures techniques et organisationnelles protègent vos données, conservées le temps nécessaire aux finalités décrites, puis supprimées ou anonymisées.",
        ],
      },
      {
        heading: "6. Vos droits",
        body: [
          "Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité, ainsi que du droit d'introduire une réclamation auprès de la CNIL.",
        ],
      },
    ],
    footerNote: {
      heading: "Nous contacter",
      body: "Pour exercer vos droits ou toute question, écrivez-nous à bonjour@quickconso.fr.",
    },
  },
];

export const getLegal = (slug: string) => LEGAL.find((l) => l.slug === slug);
