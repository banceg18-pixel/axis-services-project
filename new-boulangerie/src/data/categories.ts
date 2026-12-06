// Categories (= /style/<slug> pages). Brand rule: Marine + Or for premium communication (charte p.7).
export type CategorySlug = "viennoiseries" | "pains" | "patisseries" | "snacking";

export type Category = {
  slug: CategorySlug;
  label: string;
  title: string; // <title> of the /style page
  color: string; // card bg, tag bg, filter label color
  accent: string; // CTA under-layer color
};

export const categories: Category[] = [
  { slug: "viennoiseries", label: "VIENNOISERIES", title: "Viennoiseries — La Boulangerie de Paris", color: "var(--c-navy)", accent: "var(--c-gold)" },
  { slug: "pains", label: "PAINS", title: "Pains — La Boulangerie de Paris", color: "var(--c-navy)", accent: "var(--c-gold)" },
  { slug: "patisseries", label: "PÂTISSERIES", title: "Pâtisseries — La Boulangerie de Paris", color: "var(--c-navy)", accent: "var(--c-gold)" },
  { slug: "snacking", label: "SALÉ", title: "Salé — La Boulangerie de Paris", color: "var(--c-navy)", accent: "var(--c-gold)" },
];

export const categoryBySlug = (slug: string) => categories.find((c) => c.slug === slug);

/** Filter bar entries in display order ("TOUT" links to the shop). */
export const filters = [
  { key: "all", label: "TOUT", href: "/framer-commerce", color: "var(--c-navy)" },
  ...categories.map((c) => ({ key: c.slug, label: c.label, href: `/style/${c.slug}`, color: c.color })),
] as const;
