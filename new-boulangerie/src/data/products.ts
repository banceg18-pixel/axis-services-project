// Products (Framer Commerce CMS ⇄ Shopify). Order of the array = CMS order used on /framer-commerce.
// Extended fields (gallery, nutrition, description, related) are filled from reference/data/products.json.
import type { CategorySlug } from "./categories";

export type Product = {
  slug: string;
  name: string;
  category: CategorySlug;
  price: number;
  compareAtPrice?: number;
  cardImage: string; // IMAGES key
  shopifyVariantId: string; // TODO: remplacer — gid://shopify/ProductVariant/… of the final store
};

// Menu (charte p.14) — prix indicatifs 1 000 F CFA, à remplacer par les prix réels.
export const products: Product[] = [
  { slug: "croissant", name: "Croissant", category: "viennoiseries", price: 1000, cardImage: "products/croissant-card", shopifyVariantId: "" },
  { slug: "pain-au-chocolat", name: "Pain au chocolat", category: "viennoiseries", price: 1000, cardImage: "products/pain-au-chocolat-card", shopifyVariantId: "" },
  { slug: "pain-suisse", name: "Pain suisse strié", category: "viennoiseries", price: 1000, cardImage: "products/pain-suisse-card", shopifyVariantId: "" },
  { slug: "pain-aux-raisins", name: "Pain aux raisins", category: "viennoiseries", price: 1000, cardImage: "products/pain-aux-raisins-card", shopifyVariantId: "" },
  { slug: "brioche-au-sucre", name: "Brioche au sucre", category: "viennoiseries", price: 1000, cardImage: "products/brioche-au-sucre-card", shopifyVariantId: "" },
  { slug: "noeud-cajou", name: "Nœud cajou", category: "viennoiseries", price: 1000, cardImage: "products/noeud-cajou-card", shopifyVariantId: "" },
  { slug: "baguette-classique", name: "Baguette classique", category: "pains", price: 1000, cardImage: "products/baguette-classique-card", shopifyVariantId: "" },
  { slug: "baguette-tradition", name: "Baguette tradition", category: "pains", price: 1000, cardImage: "products/baguette-tradition-card", shopifyVariantId: "" },
  { slug: "paris-brest", name: "Paris-Brest", category: "patisseries", price: 1000, cardImage: "products/paris-brest-card", shopifyVariantId: "" },
  { slug: "tarte-citron", name: "Tarte citron", category: "patisseries", price: 1000, cardImage: "products/tarte-citron-card", shopifyVariantId: "" },
  { slug: "cake-marbre", name: "Cake marbré", category: "patisseries", price: 1000, cardImage: "products/cake-marbre-card", shopifyVariantId: "" },
  { slug: "cookie", name: "Cookie", category: "patisseries", price: 1000, cardImage: "products/cookie-card", shopifyVariantId: "" },
  { slug: "cro-dog", name: "Cro-dog", category: "snacking", price: 1000, cardImage: "products/cro-dog-card", shopifyVariantId: "" },
  { slug: "quiche", name: "Quiche", category: "snacking", price: 1000, cardImage: "products/quiche-card", shopifyVariantId: "" },
  { slug: "friand", name: "Friand", category: "snacking", price: 1000, cardImage: "products/friand-card", shopifyVariantId: "" },
  { slug: "sandwich-poulet", name: "Sandwich au poulet", category: "snacking", price: 1000, cardImage: "products/sandwich-poulet-card", shopifyVariantId: "" },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);

/** Category pages list products in menu order. */
export const productsInCategory = (c: CategorySlug) => products.filter((p) => p.category === c);
