/**
 * Global site data: navigation and footer.
 * Pacrau — crypto (USDT) payment gateway for merchants. The landing page is a
 * single scrolling page, so the primary nav points to in-page anchors.
 */

export type NavLink = {
  label: string;
  href: string;
  description?: string;
};

export type NavColumn = {
  heading: string;
  links: NavLink[];
};

export type MegaMenu = {
  label: string;
  columns: NavColumn[];
  feature?: {
    kind: "promo" | "story" | "blog";
    eyebrow: string;
    title: string;
    body: string;
    cta: { label: string; href: string };
  };
};

// The Pacrau landing page is a single page: the header uses plain anchor links
// rather than mega-menus. Kept as an (empty) typed export so the header and
// mobile nav keep working and mega-menus can be reintroduced later.
export const mainNav: MegaMenu[] = [];

export const simpleNav: NavLink[] = [
  { label: "Produit", href: "/#produit" },
  { label: "Fonctionnement", href: "/#fonctionnement" },
  { label: "Sécurité", href: "/#securite" },
  { label: "Tarifs", href: "/#tarifs" },
];

export const footerColumns: NavColumn[] = [
  {
    heading: "Produit",
    links: [
      { label: "Page de paiement", href: "/product/page-de-paiement" },
      { label: "Suivi on-chain", href: "/product/suivi-on-chain" },
      { label: "Tableau de bord", href: "/product/tableau-de-bord" },
      { label: "Portefeuille non-custodial", href: "/product/portefeuille-non-custodial" },
      { label: "Tarifs", href: "/pricing" },
      { label: "Sécurité", href: "/security" },
    ],
  },
  {
    heading: "Entreprise",
    links: [
      { label: "À propos", href: "/about" },
      { label: "Nous contacter", href: "/contact" },
      { label: "Créer un compte", href: "/contact" },
    ],
  },
  {
    heading: "Légal",
    links: [
      { label: "Confidentialité", href: "/privacy-policy" },
      { label: "Conditions d'utilisation", href: "/terms-of-service" },
      { label: "Cookies", href: "/cookie-policy" },
    ],
  },
];

export const siteConfig = {
  name: "Pacrau",
  tagline:
    "L'infrastructure de paiement en cryptomonnaies pour les commerçants. Encaissez en USDT, directement dans votre portefeuille.",
  trustLine:
    "100 % non-custodial — vos cryptomonnaies arrivent directement dans votre portefeuille, jamais sur nos comptes.",
  copyright: "© 2026 Pacrau. Tous droits réservés.",
};
