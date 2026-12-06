export type ProductStatCard = {
  title: string;
  body: string;
  stat: { value: string; label: string };
};

export type ProductFeatureRow = {
  title: string;
  body: string;
  points: string[];
  visual: "transactions" | "invoice" | "budget" | "connections" | "notifications" | "receipt";
};

export type Product = {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  sectionEyebrow: string;
  sectionTitle: string;
  sectionSubtitle: string;
  cards: ProductStatCard[];
  featuresEyebrow: string;
  featuresTitle: string;
  featuresSubtitle: string;
  features: ProductFeatureRow[];
};

export const products: Product[] = [
  {
    slug: "page-de-paiement",
    eyebrow: "Page de paiement",
    title: "Encaissez en crypto, sans développer.",
    subtitle:
      "Une page de paiement prête à l'emploi ou une intégration à votre site : vos clients paient en USDT en quelques clics.",
    sectionEyebrow: "Page de paiement",
    sectionTitle: "Tout ce qu'il faut pour être payé en crypto.",
    sectionSubtitle:
      "De la génération du montant à l'adresse de réception, Pacrau prend en charge toute la mécanique du paiement crypto à votre place.",
    cards: [
      {
        title: "Page hébergée",
        body: "Générez une page de paiement Pacrau pour chaque commande, sans écrire une ligne de code. Le client y trouve le montant exact, l'adresse et les instructions.",
        stat: { value: "< 5 min", label: "pour commencer à encaisser" },
      },
      {
        title: "Intégration e-commerce",
        body: "Branchez Pacrau à votre boutique via notre API et proposez le paiement crypto directement dans votre tunnel de commande existant.",
        stat: { value: "API", label: "pour votre site e-commerce" },
      },
      {
        title: "Montant & adresse automatiques",
        body: "Pour chaque commande, Pacrau calcule le montant exact à envoyer et fournit l'adresse de réception liée à votre portefeuille.",
        stat: { value: "USDT", label: "montant exact par commande" },
      },
    ],
    featuresEyebrow: "Fonctionnalités",
    featuresTitle: "Une expérience de paiement claire pour vos clients.",
    featuresSubtitle:
      "De la page de paiement jusqu'à la confirmation, chaque étape est pensée pour être simple côté client comme côté commerçant.",
    features: [
      {
        title: "Une page de paiement prête en quelques clics",
        body: "Créez une page de paiement par commande ou intégrez le paiement à votre site. Le client obtient le montant exact à envoyer, l'adresse et les instructions nécessaires.",
        points: [
          "Page de paiement hébergée, sans développement",
          "Montant exact et adresse générés automatiquement",
          "Instructions claires pour payer depuis n'importe quel portefeuille",
        ],
        visual: "invoice",
      },
      {
        title: "Intégrez le paiement à votre boutique",
        body: "Branchez Pacrau à votre site e-commerce via une API simple et proposez le paiement crypto comme n'importe quel autre moyen de paiement.",
        points: [
          "API pour votre tunnel de commande",
          "Compatible avec une boutique existante",
          "Documentation claire pour vos développeurs",
        ],
        visual: "connections",
      },
      {
        title: "Le client est guidé jusqu'au paiement",
        body: "Pacrau affiche le statut du paiement en temps réel et notifie le client comme le marchand dès que la transaction est confirmée.",
        points: [
          "Statut du paiement en temps réel",
          "Notification à la confirmation",
          "Expérience claire, même pour les non-initiés",
        ],
        visual: "notifications",
      },
    ],
  },
  {
    slug: "suivi-on-chain",
    eyebrow: "Suivi on-chain",
    title: "Chaque paiement, vérifié sur la blockchain.",
    subtitle:
      "Pacrau surveille la blockchain, confirme les paiements et les rapproche automatiquement de vos commandes.",
    sectionEyebrow: "Suivi on-chain",
    sectionTitle: "Fini la vérification manuelle des transactions.",
    sectionSubtitle:
      "Pacrau détecte les paiements, vérifie les montants et vous informe dès qu'une transaction est confirmée — automatiquement.",
    cards: [
      {
        title: "Détection automatique",
        body: "Pacrau surveille la blockchain en continu et détecte chaque paiement entrant lié à vos commandes, sans intervention de votre part.",
        stat: { value: "24/7", label: "surveillance de la blockchain" },
      },
      {
        title: "Rapprochement des commandes",
        body: "Chaque paiement reçu est automatiquement associé à la bonne commande, pour éviter les erreurs et les oublis.",
        stat: { value: "Auto", label: "rapprochement paiement / commande" },
      },
      {
        title: "Statuts clairs",
        body: "Visualisez d'un coup d'œil les paiements en attente, confirmés et échoués, avec un statut mis à jour en temps réel.",
        stat: { value: "Temps réel", label: "statut de chaque paiement" },
      },
    ],
    featuresEyebrow: "Fonctionnalités",
    featuresTitle: "La blockchain surveillée pour vous.",
    featuresSubtitle:
      "Détection, vérification et notification : Pacrau automatise tout le suivi de vos paiements crypto.",
    features: [
      {
        title: "Détection et vérification automatiques",
        body: "Pacrau surveille la blockchain, détecte les paiements entrants et vérifie que le montant reçu correspond bien à la commande avant de le marquer comme confirmé.",
        points: [
          "Surveillance continue de la blockchain",
          "Vérification du montant reçu",
          "Confirmation on-chain, pas à l'aveugle",
        ],
        visual: "transactions",
      },
      {
        title: "Des notifications en temps réel",
        body: "Dès qu'un paiement change de statut, Pacrau vous informe — et prévient aussi votre système via des webhooks pour déclencher la suite automatiquement.",
        points: [
          "Alertes en attente, confirmé, échoué",
          "Webhooks vers votre système",
          "Notifications par e-mail",
        ],
        visual: "notifications",
      },
      {
        title: "Un historique complet et fiable",
        body: "Chaque transaction est enregistrée avec son statut et ses détails, pour un historique clair, exportable et vérifiable sur la blockchain.",
        points: [
          "Historique complet des transactions",
          "Export à tout moment",
          "Références on-chain vérifiables",
        ],
        visual: "receipt",
      },
    ],
  },
  {
    slug: "tableau-de-bord",
    eyebrow: "Tableau de bord",
    title: "Tous vos paiements crypto, au même endroit.",
    subtitle:
      "Suivez vos encaissements, vos paiements en attente, confirmés et échoués depuis un tableau de bord clair.",
    sectionEyebrow: "Tableau de bord",
    sectionTitle: "Le contrôle de vos encaissements crypto.",
    sectionSubtitle:
      "Pacrau réunit tous vos paiements, statuts et volumes dans une interface pensée pour les commerçants.",
    cards: [
      {
        title: "Vue d'ensemble",
        body: "Visualisez en un coup d'œil vos encaissements, le nombre de paiements confirmés et votre volume sur la période de votre choix.",
        stat: { value: "Temps réel", label: "vue sur vos encaissements" },
      },
      {
        title: "Paiements par statut",
        body: "Retrouvez instantanément les paiements en attente, confirmés et échoués, pour savoir exactement où en est chaque commande.",
        stat: { value: "3 statuts", label: "en attente, confirmé, échoué" },
      },
      {
        title: "Historique & export",
        body: "Consultez l'historique complet de vos transactions et exportez vos données quand vous le souhaitez pour votre comptabilité.",
        stat: { value: "Export", label: "de tout votre historique" },
      },
    ],
    featuresEyebrow: "Fonctionnalités",
    featuresTitle: "Un tableau de bord fait pour les commerçants.",
    featuresSubtitle:
      "Volumes, statuts et historique : pilotez vos paiements crypto comme une solution de paiement classique.",
    features: [
      {
        title: "Suivez vos volumes en temps réel",
        body: "Visualisez vos encaissements et vos volumes sur la période de votre choix, avec des indicateurs mis à jour à chaque paiement confirmé.",
        points: [
          "Volume encaissé par période",
          "Nombre de paiements confirmés",
          "Taux de confirmation",
        ],
        visual: "budget",
      },
      {
        title: "Chaque commande, suivie de bout en bout",
        body: "Retrouvez chaque paiement avec son montant, son statut et sa commande associée, pour un suivi clair de toute votre activité.",
        points: [
          "Liste des paiements reçus",
          "Statut et montant par commande",
          "Recherche et filtres",
        ],
        visual: "transactions",
      },
      {
        title: "Votre portefeuille, toujours sous vos yeux",
        body: "Visualisez le portefeuille connecté et les derniers paiements reçus, en gardant la certitude que les fonds vous reviennent directement.",
        points: [
          "Portefeuille connecté visible",
          "Derniers paiements confirmés",
          "Réseaux pris en charge",
        ],
        visual: "connections",
      },
    ],
  },
  {
    slug: "portefeuille-non-custodial",
    eyebrow: "Portefeuille non-custodial",
    title: "Vos fonds, directement dans votre portefeuille.",
    subtitle:
      "Connectez votre propre portefeuille crypto : Pacrau ne détient jamais vos fonds et ne touche jamais à vos clés.",
    sectionEyebrow: "Non-custodial",
    sectionTitle: "Vous gardez le contrôle, toujours.",
    sectionSubtitle:
      "Pacrau fournit l'infrastructure de paiement, mais les fonds restent à chaque instant sous le contrôle du marchand.",
    cards: [
      {
        title: "Vos clés, vos fonds",
        body: "Connectez votre portefeuille, par exemple Trust Wallet. Pacrau ne conserve ni vos fonds ni vos clés privées.",
        stat: { value: "100 %", label: "non-custodial" },
      },
      {
        title: "Paiement direct",
        body: "Les paiements de vos clients arrivent directement dans votre portefeuille, sans transiter par un compte Pacrau.",
        stat: { value: "0", label: "fonds détenus par Pacrau" },
      },
      {
        title: "USDT & réseaux majeurs",
        body: "Encaissez en USDT sur les principaux réseaux et recevez vos paiements dans le portefeuille de votre choix.",
        stat: { value: "USDT", label: "sur les réseaux majeurs" },
      },
    ],
    featuresEyebrow: "Fonctionnalités",
    featuresTitle: "Une infrastructure, pas un intermédiaire.",
    featuresSubtitle:
      "Pacrau crée, suit et confirme les paiements — sans jamais se substituer à votre portefeuille.",
    features: [
      {
        title: "Connectez votre propre portefeuille",
        body: "Associez votre portefeuille crypto à votre compte marchand pour recevoir directement les paiements de vos clients, sans intermédiaire.",
        points: [
          "Compatible avec Trust Wallet et les portefeuilles courants",
          "USDT sur les réseaux majeurs",
          "Pacrau n'a jamais accès à vos clés",
        ],
        visual: "connections",
      },
      {
        title: "Les fonds arrivent directement chez vous",
        body: "Chaque paiement confirmé crédite directement votre portefeuille. Pacrau ne conserve jamais les fonds des commerçants.",
        points: [
          "Aucun dépôt sur un compte Pacrau",
          "Paiement direct de client à marchand",
          "Contrôle total de vos cryptomonnaies",
        ],
        visual: "invoice",
      },
      {
        title: "Un abonnement, pas de commission",
        body: "Pacrau se rémunère par un abonnement, pas en prélevant vos paiements. Ce que vos clients envoient, vous le recevez en entier.",
        points: [
          "Aucune commission sur les paiements",
          "Un abonnement simple et prévisible",
          "Les fonds restent intégralement à vous",
        ],
        visual: "budget",
      },
    ],
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}
