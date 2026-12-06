// Content model for the Simon Transit site. These shapes are CMS-agnostic: the
// WordPress adapter (lib/wordpress.ts) maps WP data into them, and the local
// content (lib/content.ts, lib/catalog.ts) provides the same shapes for
// design/offline work.

export interface NavItem {
  label: string;
  href: string;
}

export interface Feature {
  index: string; // "01"
  title: string;
  description: string;
  image: string;
}

// Card / cart view of a product. `price` is empty for "sur devis" items.
export interface Product {
  name: string;
  price: string;
  regularPrice?: string;
  image: string; // primary image (cards, cart)
  images?: string[]; // full gallery shown on the product page (incl. the primary)
  href: string;
  badge?: string;
}

export type CategorySlug =
  | "stockage-standard"
  | "stockage-frigorifique"
  | "stockage-specifique"
  | "conteneurs-amenages";

export interface ProductBlock {
  type: "h" | "p" | "li";
  text: string;
}

// Full product sheet, as imported from the WooCommerce catalogue.
export interface CatalogProduct {
  slug: string;
  name: string;
  category: CategorySlug | string;
  price: string;
  regularPrice?: string;
  image: string;
  images: string[];
  features: string[];
  specs: { label: string; value: string }[];
  states: string[]; // "Comme neuf (1er voyage)", "Location", "Occasion"
  body: ProductBlock[];
}

export interface Category {
  slug: CategorySlug;
  title: string;
  description: string;
  image: string;
  intro: string; // longer presentation (type page, guide)
  highlights: string[]; // short key facts shown as chips
  specs: [string, string][];
  uses: string;
}

export interface Step {
  index: string;
  title: string;
  description: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
  company: string;
  legalForm: string;
  siren: string;
  vat: string;
  hours: string;
}

export interface FooterColumn {
  title: string;
  links: NavItem[];
}

export interface HomeContent {
  siteName: string;
  nav: NavItem[];
  hero: { title: string; subtitle: string; ctaLabel: string; ctaHref: string; image: string };
  features: Feature[];
  about: { title: string; paragraphs: string[]; image: string };
  products: { title: string; subtitle: string; items: Product[] };
  steps: { title: string; items: Step[] };
  contact: ContactInfo;
  stats: Stat[];
  cta: { title: string; subtitle: string; ctaLabel: string; ctaHref: string; image: string };
  footer: { tagline: string; columns: FooterColumn[]; legal: string };
}
