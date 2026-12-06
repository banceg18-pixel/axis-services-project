// Site configuration (no customer-facing text here: texts live in
// messages/<locale>.json so the site is ready for English).

export const site = {
  /** Brand name, also used outside React (metadata, emails). */
  name: "RDPFlex",
  url: "https://rdpflex.com",
  contactEmail: "contact@rdpflex.com",
  supportEmail: "support@rdpflex.com",
  abuseEmail: "abuse@rdpflex.com",
} as const;

export type NavKey = "features" | "process" | "locations" | "pricing" | "faq" | "support";

export const navLinks: Array<{ key: NavKey; href: string }> = [
  { key: "features", href: "/#features" },
  { key: "process", href: "/#process" },
  { key: "locations", href: "/#locations" },
  { key: "pricing", href: "/#pricing" },
  { key: "faq", href: "/#faq" },
  { key: "support", href: `mailto:${site.supportEmail}` },
];

export const headerCtas = {
  login: "/connexion",
  space: "/espace",
  order: "/commander",
};

export type LegalKey = "cgv" | "aup" | "privacy" | "refund";

export const legalLinks: Array<{ key: LegalKey; href: string }> = [
  { key: "cgv", href: "/cgv" },
  { key: "aup", href: "/utilisation-acceptable" },
  { key: "privacy", href: "/confidentialite" },
  { key: "refund", href: "/remboursement" },
];
