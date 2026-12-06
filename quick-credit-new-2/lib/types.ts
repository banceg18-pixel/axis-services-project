export type NavLink = { label: string; href: string };

export type Stat = { value: number; suffix?: string; label: string };

export type Step = { num: string; title: string; body: string };

export type Pret = {
  slug: string;
  title: string;
  short: string;
  tagline: string;
  excerpt: string;
  icon: string;
  image: string;
  amountRange: string;
  sections: { heading: string; body: string[] }[];
};

export type Testimonial = {
  name: string;
  role: string;
  quote: string;
  avatar: string;
  rating: number;
};

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string };

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  iso: string;
  category: "Actualités" | "Conseils";
  image: string;
  body: BlogBlock[];
};

export type FaqItem = { q: string; a: string };

export type LegalDoc = {
  slug: string;
  title: string;
  updated: string;
  intro: string;
  sections: { heading?: string; body: string[]; items?: string[] }[];
  footerNote?: { heading: string; body: string };
};
