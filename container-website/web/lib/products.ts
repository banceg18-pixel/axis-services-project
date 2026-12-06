import { CATALOG } from "./catalog";
import type { CatalogProduct, Product } from "./types";

// Catalogue helpers shared by the shop, product sheets and the home page.

export const productHref = (slug: string) => `/nos-conteneurs/${slug}`;

export function toProduct(p: CatalogProduct): Product {
  return {
    name: p.name,
    price: p.price,
    regularPrice: p.regularPrice,
    image: p.image,
    images: p.images,
    href: productHref(p.slug),
    badge: p.regularPrice ? "Promo" : undefined,
  };
}

export const getProduct = (slug: string) => CATALOG.find((p) => p.slug === slug);

export const productsInCategory = (category: string) =>
  CATALOG.filter((p) => p.category === category);

// Selection of the "En stock" block of the original home page, plus two
// standard models so the 4-column grid fills two full rows.
const FEATURED = [
  "conteneurs-20-pieds-dry",
  "conteneurs-maritime-de-stockage-standard-40-pieds-dry-high-cube",
  "atelier-amenage-20-pieds",
  "sanitaire-autonome-amenage",
  "bureau-de-chantier-amenage-12m2",
  "conteneur-20-pieds-dry",
  "conteneur-maritime-de-stockage-specifique40-pieds-dry-double-door",
  "conteneur-maritime-de-stockage-specifique-40-pieds-open-top",
];

export function featuredProducts(): Product[] {
  return FEATURED.map(getProduct).filter((p): p is CatalogProduct => Boolean(p)).map(toProduct);
}

export const allProducts = (): Product[] => CATALOG.map(toProduct);
