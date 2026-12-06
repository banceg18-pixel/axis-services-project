import type { NavLink } from "@/lib/types";

export const SITE = {
  name: "QuickConso",
  tagline: "Crédit à la consommation",
  description:
    "QuickConso finance tous vos projets avec un prêt simple, rapide et 100 % en ligne.",
};

export const NAV: NavLink[] = [
  { label: "Nos prêts", href: "/prets" },
  { label: "Simulation", href: "/simulation" },
  { label: "Comment ça marche", href: "/comment-ca-marche" },
  { label: "FAQ", href: "/faq" },
  { label: "Blog", href: "/blog" },
];

export const CONTACT = {
  address: "24 rue du Faubourg Saint-Antoine, 75012 Paris",
  phone: "01 84 80 10 10",
  phoneHref: "tel:+33184801010",
  email: "bonjour@quickconso.fr",
  emailHref: "mailto:bonjour@quickconso.fr",
};

export const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/", icon: "instagram" as const },
  { label: "TikTok", href: "https://www.tiktok.com/", icon: "tiktok" as const },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: "linkedin" as const },
  { label: "X", href: "https://x.com/", icon: "x" as const },
];

export const FOOTER = {
  quickLinks: [
    { label: "Accueil", href: "/" },
    { label: "Nos prêts", href: "/prets" },
    { label: "Comment ça marche", href: "/comment-ca-marche" },
    { label: "À propos", href: "/a-propos" },
    { label: "Contact", href: "/contact" },
  ],
  prets: [
    { label: "Prêt personnel", href: "/prets/pret-personnel" },
    { label: "Prêt auto", href: "/prets/pret-auto" },
    { label: "Prêt travaux", href: "/prets/pret-travaux" },
    { label: "Rachat de crédits", href: "/prets/rachat-credits-conso" },
    { label: "Prêt trésorerie", href: "/prets/pret-tresorerie" },
  ],
  legal: [
    { label: "Mentions légales", href: "/legal/mentions-legales" },
    { label: "Confidentialité", href: "/legal/confidentialite" },
    { label: "Page 404", href: "/404" },
  ],
  copyright: "© 2026 QuickConso — Crédit à la consommation",
  sub: "Intermédiaire en opérations de banque (IOBSP) — ORIAS n° 24 000 000",
};

// Conversion principale : la demande (wizard pleine page).
export const CONSULT_HREF = "/demande";
