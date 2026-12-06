// Shared shapes for the local backend. These mirror the records produced by
// scripts/build-shop-data.mjs, scripts/import-catalog.mjs and
// scripts/build-page-index.mjs.

export interface ProductImage {
  /** PrestaShop image id — the key that pairs a thumbnail with its master. */
  id: string;
  /** The 1000 px master when the crawl captured it, else the thumbnail. */
  src: string;
  webp: string | null;
  /** 480 px WebP copy of the master, for cards and cart lines (see data.ts). */
  cardWebp?: string | null;
  /** The 125 px strip thumbnail. */
  thumb: string;
  thumbWebp: string | null;
  /** False when only the thumbnail exists locally (see scripts/fetch-shop-images.mjs). */
  hasMaster: boolean;
  /** Master URL on the source shop, for the asset downloader. */
  remoteMaster: string | null;
  alt: string | null;
}

export interface Product {
  id: number;
  slug: string;
  /** Local route, e.g. "/boutique/achat-or/lingots/lingot-umicore-50-gr-or/" */
  path: string;
  name: string;
  reference: string | null;
  manufacturer: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  categoryPath: string;
  price: number | null;
  priceTaxExcluded: number | null;
  priceWithoutReduction: number | null;
  reduction: number;
  currency: string;
  taxRate: number | null;
  quantity: number;
  minimalQuantity: number;
  availableForOrder: boolean;
  active: boolean;
  condition: string | null;
  deliveryInStock: string | null;
  deliveryOutStock: string | null;
  weightUnit: string | null;
  description: string | null;
  descriptionShort: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  features: Record<string, string | null>;
  reviews: { rating: number; count: number | null } | null;
  breadcrumbs: { label: string; href: string | null }[];
  images: ProductImage[];
  coverImage: string | null;
  sourceUrl: string | null;
}

export interface Category {
  path: string;
  slug: string;
  title: string | null;
  description: string | null;
  breadcrumbs: { label: string; href: string | null }[];
  productCount: number;
  childPaths: string[];
}

export interface CategoryListingPage {
  path: string;
  basePath: string;
  page: number;
  title: string | null;
  description: string | null;
  breadcrumbs: { label: string; href: string | null }[];
  productIds: number[];
}

export interface CatalogImage {
  src: string;
  width: number | null;
  height: number | null;
  sourceUrl: string | null;
  sha256: string | null;
  alt: string;
}

/** A record imported from the standalone crawler catalogue. */
export interface CatalogItem {
  id: string;
  slug: string;
  name: string;
  title: string | null;
  path: string;
  query: string | null;
  sourceUrl: string | null;
  description: string | null;
  shortDescription: string | null;
  price: number | null;
  oldPrice: number | null;
  currency: string | null;
  sku: string | null;
  brand: string | null;
  category: string | null;
  subcategory: string | null;
  breadcrumbs: string[];
  availability: string | null;
  features: Record<string, unknown>;
  specs: Record<string, unknown>;
  variants: unknown[];
  pageType: string | null;
  language: string;
  platform: string | null;
  confidence: number;
  images: CatalogImage[];
  coverImage: string | null;
}

export interface PageEntry {
  route: string;
  rawRoute: string;
  slug: string;
  title: string;
  kind: string;
  blocks: number;
  bytes: number;
}

export interface CartLine {
  productId: number;
  slug: string;
  name: string;
  path: string;
  image: string | null;
  unitPrice: number;
  unitPriceTaxExcluded: number | null;
  taxRate: number | null;
  quantity: number;
  lineTotal: number;
}

export interface Cart {
  id: string;
  createdAt: string;
  updatedAt: string;
  lines: CartLine[];
  totals: {
    itemCount: number;
    subtotalTaxExcluded: number;
    tax: number;
    shipping: number;
    total: number;
    currency: string;
  };
}

export interface Order {
  id: string;
  reference: string;
  createdAt: string;
  status: "awaiting_payment" | "paid" | "cancelled";
  cart: Cart;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    address: string | null;
    postalCode: string | null;
    city: string | null;
    country: string | null;
  };
  delivery: { method: "shipping" | "pickup"; pickupLocationId: string | null };
  payment: { method: string; status: "pending" | "captured" };
}

/* ---------------------------------------------------- editorial content */

export interface FaqItem {
  id: string;
  question: string;
  /** Plain text; blank lines separate paragraphs. */
  answer: string;
  order: number;
}

export interface NewsPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  /** Plain text; blank lines separate paragraphs. */
  body: string;
  /** AAAA-MM-JJ */
  date: string;
  image: string | null;
  published: boolean;
}

export interface JobOffer {
  id: string;
  slug: string;
  title: string;
  contract: string;
  location: string;
  summary: string;
  missions: string[];
  profile: string[];
  /** AAAA-MM-JJ */
  date: string;
  published: boolean;
}
