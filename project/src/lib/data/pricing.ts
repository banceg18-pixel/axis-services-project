export type Plan = {
  name: string;
  description: string;
  price: string;
  priceNote?: string;
  features: string[];
  popular?: boolean;
  cta: string;
};

export const plans: Plan[] = [
  {
    name: "Découverte",
    description:
      "Pour tester Pacrau et accepter vos premiers paiements en crypto, sans vous engager.",
    price: "Gratuit",
    features: ["1 portefeuille connecté", "Page de paiement hébergée", "USDT (TRC-20)", "Tableau de bord", "Jusqu'à 25 paiements / mois"],
    cta: "Commencer",
  },
  {
    name: "Pro",
    description:
      "Pour les boutiques en ligne qui encaissent régulièrement en cryptomonnaies.",
    price: "29€",
    priceNote: "/mois",
    features: ["Paiements illimités", "Intégration e-commerce (API)", "Multi-réseaux (TRC-20, ERC-20, BEP-20)", "Webhooks & notifications", "Historique exportable", "Support prioritaire"],
    popular: true,
    cta: "Commencer",
  },
  {
    name: "Entreprise",
    description:
      "Pour les volumes importants et les besoins d'intégration sur mesure.",
    price: "Sur mesure",
    features: ["Portefeuilles multiples", "Intégration dédiée", "SLA & disponibilité garantie", "Gestionnaire de compte dédié", "Sécurité renforcée"],
    cta: "Nous contacter",
  },
];

/** Feature comparison matrix for the pricing page. "" = not included. */
export type CompareRow = { label: string; starter: string | boolean; growth: string | boolean; enterprise: string | boolean };

export const compareRows: CompareRow[] = [
  { label: "Prix", starter: "Gratuit", growth: "29€ /mois", enterprise: "Sur mesure" },
  { label: "Portefeuilles connectés", starter: "1", growth: "Illimités", enterprise: "Illimités" },
  { label: "Paiements par mois", starter: "Jusqu'à 25", growth: "Illimités", enterprise: "Illimités" },
  { label: "Page de paiement hébergée", starter: true, growth: true, enterprise: true },
  { label: "Intégration e-commerce (API)", starter: false, growth: true, enterprise: true },
  { label: "Réseaux supportés", starter: "TRC-20", growth: "TRC-20, ERC-20, BEP-20", enterprise: "Tous + sur mesure" },
  { label: "Webhooks", starter: false, growth: true, enterprise: true },
  { label: "Notifications", starter: "E-mail", growth: "E-mail + webhooks", enterprise: "E-mail + webhooks" },
  { label: "Historique exportable", starter: "30 jours", growth: "12 mois", enterprise: "Illimité" },
  { label: "Multi-utilisateurs", starter: false, growth: true, enterprise: true },
  { label: "Commission sur les paiements", starter: "Aucune", growth: "Aucune", enterprise: "Aucune" },
  { label: "Support", starter: "E-mail", growth: "Prioritaire", enterprise: "Dédié" },
  { label: "Gestionnaire de compte dédié", starter: false, growth: false, enterprise: true },
  { label: "SLA & disponibilité garantie", starter: false, growth: false, enterprise: true },
];

export const pricingFaq = [
  {
    q: "L'offre gratuite est-elle vraiment gratuite ?",
    a: "Oui. L'offre Découverte est gratuite pour accepter vos premiers paiements en crypto, sans carte bancaire. Vous ne payez que si vous passez à une offre supérieure.",
  },
  {
    q: "Prélevez-vous une commission sur mes paiements ?",
    a: "Non. Pacrau ne prélève aucune commission sur vos paiements. Vous payez uniquement un abonnement : ce que vos clients envoient, vous le recevez en entier.",
  },
  {
    q: "Est-ce que Pacrau détient mes fonds ?",
    a: "Non. Pacrau est 100 % non-custodial : les paiements arrivent directement dans le portefeuille que vous connectez. Nous ne conservons jamais vos fonds ni vos clés privées.",
  },
  {
    q: "Quelles cryptomonnaies sont supportées ?",
    a: "Pacrau se concentre sur l'USDT, le stablecoin le plus utilisé, disponible selon votre offre sur les réseaux TRC-20, ERC-20 et BEP-20.",
  },
  {
    q: "Quels portefeuilles puis-je connecter ?",
    a: "Vous pouvez connecter votre propre portefeuille crypto, par exemple Trust Wallet, ainsi que les portefeuilles compatibles avec les réseaux pris en charge.",
  },
  {
    q: "Puis-je changer d'offre plus tard ?",
    a: "Oui. Vous pouvez passer à une offre supérieure ou revenir en arrière à tout moment, selon l'évolution de votre volume de paiements.",
  },
  {
    q: "Y a-t-il un engagement ?",
    a: "Non. Les offres Découverte et Pro sont sans engagement, résiliables à tout moment. L'offre Entreprise est adaptée aux besoins spécifiques de votre organisation.",
  },
  {
    q: "Comment se passe l'intégration ?",
    a: "Vous pouvez utiliser une page de paiement hébergée, prête en quelques minutes, ou intégrer Pacrau à votre site e-commerce via notre API. Une documentation claire accompagne vos développeurs.",
  },
];
