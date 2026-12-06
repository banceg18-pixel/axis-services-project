export const siteConfig = {
  name: "Pacrau",
  tagline: "Encaissez en crypto, gardez le contrôle de vos fonds.",
  description:
    "L'infrastructure de paiement crypto non-custodiale pour les commerçants. Acceptez l'USDT, suivez chaque paiement on-chain et recevez vos fonds directement dans votre wallet.",
  url: "https://pacrau.com",
  email: "hello@pacrau.com",
  social: {
    x: "https://x.com",
    linkedin: "https://www.linkedin.com",
    github: "https://github.com",
    telegram: "https://telegram.org",
  },
} as const;

export type ProductKey = "paiements" | "suivi" | "checkout" | "non-custodial";

export interface ProductItem {
  slug: ProductKey;
  href: string;
  name: string;
  nav: string;
  tagline: string;
  summary: string;
}

export const products: ProductItem[] = [
  {
    slug: "paiements",
    href: "/produit/paiements",
    nav: "Accepter les paiements",
    name: "Paiements crypto",
    tagline: "Encaissez l'USDT en quelques minutes.",
    summary:
      "Ajoutez le paiement crypto à votre site via un simple lien ou notre plugin. Vos clients paient en USDT, vous êtes notifié à la confirmation.",
  },
  {
    slug: "suivi",
    href: "/produit/suivi",
    nav: "Suivi & confirmations",
    name: "Suivi on-chain",
    tagline: "Chaque transaction, reliée à la bonne commande.",
    summary:
      "Pacrau surveille la blockchain en continu, confirme les paiements et rapproche automatiquement chaque transaction de sa commande.",
  },
  {
    slug: "checkout",
    href: "/produit/checkout",
    nav: "Checkout & facturation",
    name: "Checkout & factures",
    tagline: "Des pages de paiement prêtes à l'emploi.",
    summary:
      "Pages de paiement hébergées, montant exact, QR code et compte à rebours. Factures et reçus générés automatiquement.",
  },
  {
    slug: "non-custodial",
    href: "/produit/non-custodial",
    nav: "Fonds non-custodiaux",
    name: "Non-custodial",
    tagline: "Vos fonds, jamais les nôtres.",
    summary:
      "Les cryptos arrivent directement dans votre wallet. Pacrau fournit l'infrastructure, mais ne détient jamais vos fonds.",
  },
];

export interface NavLink {
  label: string;
  href: string;
}

export const mainNav: NavLink[] = [
  { label: "Tarifs", href: "/tarifs" },
  { label: "Intégrations", href: "/integrations" },
  { label: "Sécurité", href: "/securite" },
  { label: "Clients", href: "/clients" },
];

export interface FooterColumn {
  title: string;
  links: NavLink[];
}

export const footerNav: FooterColumn[] = [
  {
    title: "Produit",
    links: [
      ...products.map((p) => ({ label: p.nav, href: p.href })),
      { label: "Tarifs", href: "/tarifs" },
      { label: "Intégrations", href: "/integrations" },
    ],
  },
  {
    title: "Entreprise",
    links: [
      { label: "À propos", href: "/a-propos" },
      { label: "Clients", href: "/clients" },
      { label: "Carrières", href: "/carrieres" },
      { label: "Changelog", href: "/changelog" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { label: "Documentation", href: "/#" },
      { label: "Sécurité", href: "/securite" },
      { label: "Statut", href: "/#" },
      { label: "FAQ", href: "/tarifs#faq" },
    ],
  },
  {
    title: "Légal",
    links: [
      { label: "Confidentialité", href: "/confidentialite" },
      { label: "Conditions", href: "/conditions" },
      { label: "Cookies", href: "/cookies" },
    ],
  },
];
