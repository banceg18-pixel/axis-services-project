export type LegalSection = {
  id: string;
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type LegalDoc = {
  slug: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

export const legalDocs: Record<string, LegalDoc> = {
  "privacy-policy": {
    slug: "privacy-policy",
    title: "Politique de confidentialité",
    updated: "1 mai 2026",
    intro:
      "Votre vie privée compte pour nous. Cette politique de confidentialité explique quelles informations nous collectons, comment nous les utilisons, comment nous les protégeons, et les choix dont vous disposez concernant vos données personnelles.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        paragraphs: [
          "Cette politique de confidentialité décrit comment Pacrau (« Pacrau », « nous ») collecte, utilise, stocke et protège les informations lorsque vous utilisez notre site, nos produits et nos services.",
          "En utilisant Pacrau, vous acceptez la collecte et l'utilisation des informations décrites dans cette politique.",
        ],
      },
      {
        id: "information-collectee",
        heading: "Informations que nous collectons",
        paragraphs: ["Nous collectons les informations que vous fournissez, celles collectées automatiquement et celles liées à votre activité de paiement."],
        bullets: [
          "Nom et coordonnées",
          "Adresse e-mail professionnelle",
          "Informations sur votre activité commerciale",
          "Adresse publique du portefeuille que vous connectez",
          "Données de transaction et de commande (montants, statuts, références on-chain)",
          "Informations sur l'appareil et le navigateur, adresse IP et données d'usage",
        ],
      },
      {
        id: "utilisation",
        heading: "Comment nous utilisons vos informations",
        bullets: [
          "Fournir et améliorer les services Pacrau",
          "Créer, suivre et confirmer vos paiements en cryptomonnaie",
          "Maintenir la sécurité de votre compte marchand",
          "Envoyer des notifications de service et des mises à jour produit",
          "Détecter la fraude et les activités suspectes",
          "Respecter nos obligations légales et réglementaires",
        ],
      },
      {
        id: "fonds",
        heading: "Fonds et portefeuilles",
        paragraphs: [
          "Pacrau est non-custodial : nous ne détenons jamais vos cryptomonnaies ni vos clés privées. Les paiements de vos clients sont versés directement dans le portefeuille que vous connectez. Nous n'avons pas la capacité de déplacer ou de bloquer vos fonds.",
        ],
      },
      {
        id: "partage",
        heading: "Partage des informations",
        paragraphs: ["Nous ne vendons jamais vos données personnelles. Nous ne les partageons que lorsque c'est nécessaire, avec :"],
        bullets: [
          "Nos prestataires d'infrastructure et de services de confiance",
          "Les applications tierces que vous choisissez de connecter",
          "Les autorités légales lorsque la loi applicable l'exige",
          "Votre organisation lorsque le compte est géré par une entreprise",
        ],
      },
      {
        id: "conservation",
        heading: "Conservation des données",
        paragraphs: [
          "Nous conservons les données personnelles uniquement le temps nécessaire à la fourniture de nos services et au respect de nos obligations légales et réglementaires. Vous pouvez demander l'export ou la suppression de vos données à tout moment.",
        ],
      },
      {
        id: "vos-droits",
        heading: "Vos droits",
        bullets: [
          "Accéder à vos données personnelles, les corriger ou les supprimer",
          "Vous opposer à certains traitements ou les limiter",
          "Demander une copie portable de vos données",
          "Retirer votre consentement lorsque le traitement repose sur celui-ci",
        ],
      },
      {
        id: "securite",
        heading: "Sécurité",
        paragraphs: [
          "Nous protégeons vos données avec un chiffrement en transit et au repos, des contrôles d'accès stricts et une surveillance continue. Pour en savoir plus, consultez notre page Sécurité.",
        ],
      },
    ],
  },
  "terms-of-service": {
    slug: "terms-of-service",
    title: "Conditions d'utilisation",
    updated: "1 mai 2026",
    intro:
      "Ces conditions d'utilisation régissent votre accès et votre utilisation de Pacrau. Veuillez les lire attentivement avant d'utiliser nos produits et services.",
    sections: [
      {
        id: "acceptation",
        heading: "Acceptation des conditions",
        paragraphs: [
          "En accédant à Pacrau ou en l'utilisant, vous acceptez d'être lié par ces conditions. Si vous utilisez Pacrau au nom d'une organisation, vous déclarez avoir le pouvoir d'engager cette organisation.",
        ],
      },
      {
        id: "service",
        heading: "Utilisation du service",
        bullets: [
          "Utilisez Pacrau uniquement à des fins commerciales licites",
          "Gardez les identifiants de votre compte en sécurité",
          "Ne tentez pas de perturber ou de rétro-concevoir la plateforme",
          "Respectez toutes les réglementations financières et de protection des données applicables",
        ],
      },
      {
        id: "nature-du-service",
        heading: "Nature du service (non-custodial)",
        paragraphs: [
          "Pacrau fournit une infrastructure permettant de créer, suivre et confirmer des paiements en cryptomonnaie. Pacrau ne détient pas les fonds des marchands, n'exerce aucun contrôle sur vos clés privées et n'agit pas comme un établissement de dépôt. Les paiements sont effectués directement entre votre client et le portefeuille que vous connectez.",
        ],
      },
      {
        id: "comptes",
        heading: "Comptes et responsabilités",
        paragraphs: [
          "Vous êtes responsable de toute activité réalisée sous votre compte et du maintien d'informations exactes. Vous devez nous informer rapidement de toute utilisation non autorisée.",
        ],
      },
      {
        id: "facturation",
        heading: "Facturation et paiement",
        paragraphs: [
          "Les offres payantes sont facturées selon les tarifs en vigueur au moment de la souscription. Les frais d'abonnement ne sont pas remboursables, sauf lorsque la loi l'exige. Vous pouvez modifier ou résilier votre offre à tout moment.",
        ],
      },
      {
        id: "resiliation",
        heading: "Résiliation",
        paragraphs: [
          "Vous pouvez cesser d'utiliser Pacrau à tout moment. Nous pouvons suspendre ou résilier l'accès en cas de violation de ces conditions. Après résiliation, vos données restent disponibles à l'export pendant 30 jours.",
        ],
      },
      {
        id: "responsabilite",
        heading: "Limitation de responsabilité",
        paragraphs: [
          "Pacrau est fourni « en l'état ». Dans la mesure maximale permise par la loi, Pacrau ne saurait être tenu responsable des dommages indirects, accessoires ou consécutifs liés à l'utilisation du service, ni des pertes résultant d'erreurs dans l'adresse de votre portefeuille ou de la volatilité des cryptomonnaies.",
        ],
      },
      {
        id: "modifications",
        heading: "Modification des conditions",
        paragraphs: [
          "Nous pouvons mettre à jour ces conditions de temps à autre. Nous vous informerons des changements importants, et la poursuite de l'utilisation après leur entrée en vigueur vaut acceptation.",
        ],
      },
    ],
  },
  "cookie-policy": {
    slug: "cookie-policy",
    title: "Politique relative aux cookies",
    updated: "1 mai 2026",
    intro:
      "Cette politique explique comment Pacrau utilise les cookies et technologies similaires pour vous reconnaître, mémoriser vos préférences et améliorer votre expérience.",
    sections: [
      {
        id: "definition",
        heading: "Qu'est-ce qu'un cookie ?",
        paragraphs: [
          "Les cookies sont de petits fichiers texte stockés sur votre appareil lorsque vous visitez un site. Ils aident le site à fonctionner, à mémoriser vos préférences et à comprendre comment il est utilisé.",
        ],
      },
      {
        id: "types",
        heading: "Types de cookies que nous utilisons",
        bullets: [
          "Cookies essentiels, nécessaires au fonctionnement de la plateforme",
          "Cookies de préférence, qui mémorisent vos réglages",
          "Cookies de mesure d'audience, qui nous aident à comprendre l'usage",
          "Cookies de sécurité, qui aident à détecter les activités frauduleuses",
        ],
      },
      {
        id: "gestion",
        heading: "Gérer les cookies",
        paragraphs: [
          "Vous pouvez contrôler et supprimer les cookies via les paramètres de votre navigateur. Désactiver les cookies essentiels peut affecter le fonctionnement de la plateforme.",
        ],
      },
      {
        id: "tiers",
        heading: "Cookies tiers",
        paragraphs: [
          "Certains cookies sont déposés par des tiers de confiance avec lesquels nous travaillons, par exemple des prestataires de mesure d'audience ou d'infrastructure. Ces prestataires traitent les données selon leurs propres politiques de confidentialité.",
        ],
      },
      {
        id: "mises-a-jour",
        heading: "Mises à jour de cette politique",
        paragraphs: [
          "Nous pouvons mettre à jour cette politique périodiquement. Toute modification sera publiée sur cette page avec une date de révision actualisée.",
        ],
      },
    ],
  },
};
