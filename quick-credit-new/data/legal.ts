import type { LegalDoc } from "@/lib/types";

export const LEGAL: LegalDoc[] = [
  {
    slug: "mentions-legales",
    title: "Mentions légales",
    effectiveDate: "9 avril 2026",
    intro:
      "Les présentes mentions légales encadrent l'utilisation du site www.quickconfort.fr. En accédant au site, vous acceptez de vous conformer aux dispositions qui suivent.",
    sections: [
      {
        heading: "1. Éditeur du site",
        body: [
          "Le site QuickConfort est édité par la société QuickConfort SAS, au capital de 50 000 €, immatriculée au RCS de Paris sous le numéro 900 000 000, dont le siège social est situé 12 avenue de l'Opéra, 75001 Paris.",
          "Directeur de la publication : la représentante légale de QuickConfort. Contact : contact@quickconfort.fr — 01 86 76 12 34.",
        ],
      },
      {
        heading: "2. Statut d'intermédiaire",
        body: [
          "QuickConfort exerce l'activité de courtage en opérations de banque et en services de paiement (IOBSP). La société est immatriculée à l'ORIAS (Organisme pour le Registre unique des Intermédiaires en Assurance, Banque et Finance) sous le numéro 24 000 000, vérifiable sur www.orias.fr.",
          "En tant que courtier, QuickConfort présente, propose ou aide à la conclusion d'opérations de prêt sans jamais octroyer elle-même les crédits. L'octroi du prêt relève exclusivement de l'établissement bancaire prêteur.",
        ],
      },
      {
        heading: "3. Avertissement crédit",
        body: [
          "Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager. Aucun versement, de quelque nature que ce soit, ne peut être exigé d'un particulier avant l'obtention d'un ou plusieurs prêts d'argent.",
          "Les informations présentées sur ce site sont fournies à titre indicatif et ne constituent ni une offre de prêt, ni un engagement contractuel.",
        ],
      },
      {
        heading: "4. Propriété intellectuelle",
        body: [
          "L'ensemble des contenus de ce site (textes, visuels, logo, icônes, mise en page) est la propriété de QuickConfort ou de ses partenaires et est protégé par le droit de la propriété intellectuelle. Toute reproduction ou diffusion sans autorisation écrite préalable est interdite.",
        ],
      },
      {
        heading: "5. Hébergement",
        body: [
          "Le site est hébergé par un prestataire d'hébergement professionnel assurant la disponibilité et la sécurité des données conformément aux standards du secteur.",
        ],
      },
      {
        heading: "6. Liens externes",
        body: [
          "Le site peut contenir des liens vers des sites tiers. QuickConfort n'exerce aucun contrôle sur ces sites et décline toute responsabilité quant à leur contenu ou à leurs pratiques.",
        ],
      },
      {
        heading: "7. Droit applicable",
        body: [
          "Les présentes mentions sont régies par le droit français. Tout litige relatif à l'utilisation du site relève de la compétence des tribunaux français.",
        ],
      },
    ],
    footerNote: {
      heading: "Une question ?",
      body: "Pour toute question relative à ces mentions légales, écrivez-nous à contact@quickconfort.fr.",
    },
  },
  {
    slug: "confidentialite",
    title: "Politique de confidentialité",
    effectiveDate: "9 avril 2026",
    intro:
      "Chez QuickConfort, la protection de vos données personnelles est une priorité. Cette politique explique comment nous collectons, utilisons et protégeons vos informations, conformément au Règlement général sur la protection des données (RGPD).",
    sections: [
      {
        heading: "1. Données que nous collectons",
        body: ["Nous sommes susceptibles de collecter les informations suivantes :"],
        items: [
          "Données d'identité et de contact : nom, prénom, adresse e-mail, numéro de téléphone.",
          "Données relatives à votre projet : type de projet, montant, apport, situation professionnelle et revenus, communiqués via nos formulaires de simulation et de demande.",
          "Données de navigation : adresse IP, type de navigateur, pages consultées, via des outils de mesure d'audience.",
        ],
      },
      {
        heading: "2. Utilisation de vos données",
        body: ["Vos données sont utilisées pour :"],
        items: [
          "étudier votre projet et vous proposer des solutions de financement adaptées,",
          "vous recontacter et assurer le suivi de votre dossier,",
          "améliorer notre site et nos services,",
          "respecter nos obligations légales et réglementaires.",
        ],
      },
      {
        heading: "3. Base légale et partage",
        body: [
          "Le traitement repose sur votre consentement et sur l'exécution des démarches précontractuelles effectuées à votre demande. Vos données ne sont transmises qu'à nos partenaires bancaires et assureurs strictement nécessaires à l'étude de votre financement, et ne sont jamais revendues à des tiers.",
        ],
      },
      {
        heading: "4. Cookies",
        body: [
          "Nous utilisons des cookies pour assurer le bon fonctionnement du site et mesurer son audience. Vous pouvez configurer votre navigateur pour les refuser.",
        ],
      },
      {
        heading: "5. Sécurité et conservation",
        body: [
          "Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données. Elles sont conservées pour la durée nécessaire aux finalités décrites, puis supprimées ou anonymisées.",
        ],
      },
      {
        heading: "6. Vos droits",
        body: [
          "Conformément au RGPD, vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité de vos données. Vous pouvez exercer ces droits à tout moment en nous écrivant. Vous disposez également du droit d'introduire une réclamation auprès de la CNIL.",
        ],
      },
    ],
    footerNote: {
      heading: "Nous contacter",
      body: "Pour toute question sur cette politique ou pour exercer vos droits, écrivez-nous à contact@quickconfort.fr.",
    },
  },
];

export const getLegal = (slug: string) => LEGAL.find((l) => l.slug === slug);
