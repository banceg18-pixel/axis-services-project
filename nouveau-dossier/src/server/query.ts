// Catalogue querying (filter / sort / paginate / full-text) shared by the REST
// endpoints and the server-rendered shop pages, so both always agree.
import { getProducts, getProductsInCategory, normalizePath } from "./data";
import type { Product } from "./types";

export type SortKey =
  | "relevance"
  | "price-asc"
  | "price-desc"
  | "name-asc"
  | "name-desc"
  | "stock-desc";

export const SORT_LABELS: Record<SortKey, string> = {
  relevance: "Pertinence",
  "price-desc": "Prix décroissants",
  "price-asc": "Prix croissants",
  "name-asc": "Nom (A-Z)",
  "name-desc": "Nom (Z-A)",
  "stock-desc": "En stock",
};

export interface ProductQuery {
  category?: string | null;
  recursive?: boolean;
  search?: string | null;
  /** One value, several comma-separated ("Or,Argent") or a list: any of them matches. */
  metal?: string | string[] | null;
  manufacturer?: string | string[] | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  inStock?: boolean;
  sort?: SortKey;
  page?: number;
  limit?: number;
}

export interface Paged<T> {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasPrevious: boolean;
    hasNext: boolean;
  };
}

export function isSortKey(value: string): value is SortKey {
  return value in SORT_LABELS;
}

function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/** A filter value as a normalised list: "Or,Argent" or ["Or", "Argent"]. */
export function filterValues(value: string | string[] | null | undefined): string[] {
  const raw = Array.isArray(value) ? value : value ? value.split(",") : [];
  return raw.map((entry) => normalise(entry.trim())).filter(Boolean);
}

function haystack(product: Product): string {
  return normalise(
    [
      product.name,
      product.reference,
      product.manufacturer,
      product.categoryName,
      product.metaTitle,
      Object.values(product.features || {}).filter(Boolean).join(" "),
    ]
      .filter(Boolean)
      .join(" ")
  );
}

function score(product: Product, terms: string[]): number {
  const text = haystack(product);
  const name = normalise(product.name ?? "");
  let total = 0;
  for (const term of terms) {
    if (!text.includes(term)) return 0;
    total += name.startsWith(term) ? 6 : name.includes(term) ? 4 : 1;
  }
  return total;
}

export function queryProducts(query: ProductQuery): Paged<Product> {
  const {
    category = null,
    recursive = true,
    search = null,
    metal = null,
    manufacturer = null,
    minPrice = null,
    maxPrice = null,
    inStock = false,
    sort = "relevance",
    page = 1,
    limit = 24,
  } = query;

  let items = category ? getProductsInCategory(category, recursive) : getProducts();
  items = items.filter((p) => p.active);

  const metals = filterValues(metal);
  if (metals.length) {
    items = items.filter((p) => metals.includes(normalise((p.features || {})["Métal précieux"] ?? "")));
  }
  const manufacturers = filterValues(manufacturer);
  if (manufacturers.length) {
    items = items.filter((p) => manufacturers.includes(normalise(p.manufacturer ?? "")));
  }
  if (minPrice != null) items = items.filter((p) => (p.price ?? 0) >= minPrice);
  if (maxPrice != null) items = items.filter((p) => (p.price ?? 0) <= maxPrice);
  if (inStock) items = items.filter((p) => p.quantity > 0);

  let scored: { product: Product; score: number }[] | null = null;
  if (search && search.trim()) {
    const terms = normalise(search).split(/\s+/).filter(Boolean);
    scored = items
      .map((product) => ({ product, score: score(product, terms) }))
      .filter((entry) => entry.score > 0);
    items = scored.map((entry) => entry.product);
  }

  const scoreOf = new Map(scored?.map((entry) => [entry.product.id, entry.score]) ?? []);
  const sorted = [...items].sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return (a.price ?? Infinity) - (b.price ?? Infinity);
      case "price-desc":
        return (b.price ?? -Infinity) - (a.price ?? -Infinity);
      case "name-asc":
        return (a.name ?? "").localeCompare(b.name ?? "", "fr");
      case "name-desc":
        return (b.name ?? "").localeCompare(a.name ?? "", "fr");
      case "stock-desc":
        return b.quantity - a.quantity;
      default: {
        const diff = (scoreOf.get(b.id) ?? 0) - (scoreOf.get(a.id) ?? 0);
        return diff !== 0 ? diff : (a.name ?? "").localeCompare(b.name ?? "", "fr");
      }
    }
  });

  const safeLimit = Math.min(Math.max(1, Math.trunc(limit)), 200);
  const pages = Math.max(1, Math.ceil(sorted.length / safeLimit));
  const safePage = Math.min(Math.max(1, Math.trunc(page)), pages);
  const start = (safePage - 1) * safeLimit;

  return {
    items: sorted.slice(start, start + safeLimit),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: sorted.length,
      pages,
      hasPrevious: safePage > 1,
      hasNext: safePage < pages,
    },
  };
}

/** Products sharing a category, used for the "vous aimerez aussi" strip. */
export function relatedProducts(product: Product, count = 4): Product[] {
  if (!product?.categoryPath) return [];
  return getProductsInCategory(product.categoryPath, false)
    .filter((p) => p && p.id !== product.id && p.active)
    .sort((a, b) => Math.abs((a.price ?? 0) - (product.price ?? 0)) - Math.abs((b.price ?? 0) - (product.price ?? 0)))
    .slice(0, count);
}

/** Distinct facet values available inside a category, for the filter rail. */
export function facetsFor(categoryPath: string | null): {
  metals: { value: string; count: number }[];
  manufacturers: { value: string; count: number }[];
  priceRange: { min: number; max: number };
} {
  const items = (categoryPath ? getProductsInCategory(categoryPath, true) : getProducts()).filter(
    (p) => p.active
  );
  const tally = (pick: (p: Product) => string | null | undefined) => {
    const counts = new Map<string, number>();
    for (const product of items) {
      const value = pick(product);
      if (!value) continue;
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, "fr"));
  };

  const prices = items.map((p) => p.price ?? 0).filter((p) => p > 0);
  return {
    metals: tally((p) => (p.features || {})["Métal précieux"]),
    manufacturers: tally((p) => p.manufacturer),
    priceRange: {
      min: prices.length ? Math.floor(Math.min(...prices)) : 0,
      max: prices.length ? Math.ceil(Math.max(...prices)) : 0,
    },
  };
}

export function categoryPathFromParam(value: string | null): string | null {
  if (!value) return null;
  return normalizePath(value.startsWith("/") ? value : `/boutique/${value}`);
}
