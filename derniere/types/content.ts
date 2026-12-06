/**
 * TYPES DU DOMAINE — MISSION §34.4.
 * Les composants consomment CES types, jamais la forme brute de WordPress.
 * Les mappers (lib/content/) convertissent WP REST / WPGraphQL / local vers ces types.
 */

export interface MenuItem {
  label: string;
  href: string;
  /** Lien externe (nouvel onglet + rel noopener) */
  external?: boolean;
  /** Sous-liens (méga-menu) regroupés en colonnes */
  columns?: MenuColumn[];
  /** Icône gwk-icons (classe sans le préfixe, ex. "cart") */
  icon?: string;
}

export interface MenuColumn {
  heading?: string;
  headingHref?: string;
  links: { label: string; href: string; external?: boolean; more?: boolean }[];
}

export interface Menu {
  location: string;
  items: MenuItem[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Horaires : un créneau par jour de la semaine (0 = lundi … 6 = dimanche). */
export interface OpeningDay {
  day: number;
  label: string;
  closed: boolean;
  from?: string; // "09:30"
  to?: string; // "17:30"
  text: string; // rendu tel qu'affiché, ex. "9 h 30 - 17 h 30" ou "Fermé"
}

export interface Bureau {
  id: string;
  slug: string;
  name: string;
  city: string;
  address: string;
  address2?: string;
  zipcode: string;
  country: 'BE' | 'DE' | 'NL' | string;
  province: string;
  phone: string;
  phoneE164?: string;
  lat: number;
  lon: number;
  thumbnail?: string;
  openingHours: OpeningDay[];
  disabled?: boolean;
  disabledNotice?: string;
}

export interface Province {
  slug: string;
  name: string;
  country: string;
  bureauSlugs: string[];
}

export interface NewsArticle {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // ISO
  dateDisplay: string; // "01-09-2026"
  image?: string;
  imageAlt?: string;
  contentHtml?: string;
  category?: string;
}

export interface FaqItem {
  question: string;
  answer: string; // HTML assaini
  category?: string;
}

export interface Review {
  author: string;
  rating: number;
  text: string;
  date?: string;
}

/** Blocs composables (LazyBlocks du source) — MISSION §34.5. */
export type Block =
  | { type: 'pageHeader'; title: string; intro?: string; image?: string; imageAlt?: string; ctas?: { label: string; href: string; variant?: string }[] }
  | { type: 'textMedia'; title?: string; html: string; image?: string; imageAlt?: string; mediaSide?: 'left' | 'right' }
  | { type: 'services'; title?: string; items: { icon: string; label: string; href: string }[] }
  | { type: 'locations'; title?: string }
  | { type: 'latestNews'; title?: string; limit?: number }
  | { type: 'form'; formId: string; title?: string }
  | { type: 'richText'; html: string }
  | { type: 'faq'; title?: string; items: FaqItem[] }
  | { type: 'cta'; title?: string; text?: string; buttons: { label: string; href: string; variant?: string }[] };

export interface Page {
  slug: string;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  breadcrumb?: { label: string; href: string }[];
  blocks: Block[];
}

export interface SiteSettings {
  name: string;
  phone: string;
  email: string;
  locationsCount: number;
}

/** Page de contenu générique extraite de la source (rendu via PageHeader + RichText). */
export interface ContentPage {
  slug: string; // chemin avec slash final, ex. "/vendre/or/bijoux/"
  title: string;
  intro?: string;
  headerImage?: string | null;
  seoTitle?: string;
  seoDescription?: string;
  body: string; // HTML assaini
}
