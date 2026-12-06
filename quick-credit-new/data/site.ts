import type { NavLink } from "@/lib/types";

export const SITE = {
  name: "QuickConfort",
  tagline: "Courtier en prêt immobilier",
  description:
    "QuickConfort négocie votre prêt immobilier au meilleur taux auprès de ses banques partenaires. Un accompagnement clair, de l'étude du projet à la signature.",
};

export const NAV: NavLink[] = [
  { label: "Nos solutions", href: "/solutions" },
  { label: "À propos", href: "/a-propos" },
  { label: "Nos conseillers", href: "/conseillers" },
  { label: "Actualités", href: "/actualites" },
  { label: "Contact", href: "/contact" },
];

export const CONTACT = {
  address: "12 avenue de l'Opéra, 75001 Paris",
  phone: "01 86 76 12 34",
  phoneHref: "tel:+33186761234",
  email: "contact@quickconfort.fr",
  emailHref: "mailto:contact@quickconfort.fr",
};

export const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/", icon: "facebook" as const },
  { label: "Instagram", href: "https://www.instagram.com/", icon: "instagram" as const },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: "linkedin" as const },
  { label: "X", href: "https://x.com/", icon: "x" as const },
];

export const FOOTER = {
  quickLinks: [
    { label: "Accueil", href: "/" },
    { label: "À propos", href: "/a-propos" },
    { label: "Nos conseillers", href: "/conseillers" },
    { label: "Actualités", href: "/actualites" },
    { label: "Contact", href: "/contact" },
  ],
  solutions: [
    { label: "Prêt immobilier", href: "/solutions/pret-immobilier" },
    { label: "Primo-accédant", href: "/solutions/primo-accedant" },
    { label: "Investissement locatif", href: "/solutions/investissement-locatif" },
    { label: "Rachat de crédits", href: "/solutions/rachat-de-credits" },
    { label: "Assurance emprunteur", href: "/solutions/assurance-emprunteur" },
  ],
  legal: [
    { label: "Mentions légales", href: "/legal/mentions-legales" },
    { label: "Confidentialité", href: "/legal/confidentialite" },
    { label: "Page 404", href: "/404" },
  ],
  copyright: "© 2026 QuickConfort — Courtier en prêt immobilier",
  sub: "Intermédiaire en opérations de banque (IOBSP) — ORIAS n° 24 000 000",
};

// Destination principale de conversion : la simulation / demande de financement.
export const CONSULT_HREF = "/simulation";
