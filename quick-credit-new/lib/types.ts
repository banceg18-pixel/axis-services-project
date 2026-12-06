export type NavLink = { label: string; href: string };

export type Testimonial = {
  name: string;
  role: string;
  quote: string;
  avatar: string;
};

export type Stat = { value: number; suffix: string; label: string };

export type Step = { num: string; title: string; body: string };

export type TeamMember = {
  slug: string;
  name: string;
  role: string;
  portrait: string;
  bio: string[];
};

export type ContentSection = { heading: string; body: string[] };

export type Expertise = {
  slug: string;
  title: string;
  shortTitle: string;
  excerpt: string;
  image: string;
  sections: ContentSection[];
};

export type NewsBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "list"; items: string[] }
  | { type: "quote"; text: string };

export type NewsPost = {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string; // display form, e.g. "Mar 12, 2025"
  iso: string; // sortable
  category: "Actualités" | "Conseils";
  image: string;
  body: NewsBlock[];
};

export type LegalDoc = {
  slug: string;
  title: string;
  effectiveDate: string;
  intro: string;
  sections: { heading?: string; body: string[]; items?: string[] }[];
  footerNote?: { heading: string; body: string };
};
