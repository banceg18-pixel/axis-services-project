// Cart maths and shipping rules for the local shop backend.
//
// The shipping/administration grid below is transcribed from the source shop's
// own /boutique/info/livraison/ page so a local order totals exactly what the
// online shop would charge.
//
// Lines are keyed by product *path*, not by the PrestaShop id: the shop serves
// the same article under a French and a Dutch URL (e.g. .../achat-argent/
// lingots/lingot-umicore-1-kilo-argent/ and .../zilver-kopen/baren/
// zilverbaar-umicore-1000-gram/) that share id 65086 but carry different names
// and prices. Keying on the path keeps a cart consistent with the page the
// visitor actually bought from.
import { getProductByPath, getProductById, isStockManaged, normalizePath } from "./data";
import type { Cart, CartLine, Product } from "./types";
import { newId } from "./store";

export type DeliveryMethod = "shipping" | "pickup";

const HOME_COUNTRIES = new Set(["BE", "NL", "DE", "LU"]);

/** Countries served at the "Europe" tariff. */
const EUROPE_COUNTRIES = new Set([
  "AT", "CZ", "DK", "FI", "FR", "GR", "HU", "IE", "IT", "SK", "NO", "PL", "PT", "ES", "SE",
]);

const ADMIN_FEE = 4.95;
const ADMIN_FEE_THRESHOLD = 1000; // fee applies to orders up to 1 000 €
const FREE_FROM = 5000;

export interface ShippingQuote {
  method: DeliveryMethod;
  carrier: string;
  shipping: number;
  adminFee: number;
  total: number;
  /** Goods total from which shipping is free; null where it never is (Europe tariff). */
  freeFrom: number | null;
}

export function quoteShipping(
  goodsTotal: number,
  method: DeliveryMethod,
  countryCode: string | null
): ShippingQuote {
  const country = (countryCode ?? "BE").toUpperCase();
  const adminFee = goodsTotal <= ADMIN_FEE_THRESHOLD ? ADMIN_FEE : 0;

  if (method === "pickup") {
    const free = goodsTotal >= FREE_FROM;
    return {
      method,
      carrier: "Retrait en bureau",
      shipping: free ? 0 : 5.95,
      adminFee: free ? 0 : adminFee,
      total: free ? 0 : 5.95 + adminFee,
      freeFrom: FREE_FROM,
    };
  }

  if (HOME_COUNTRIES.has(country)) {
    if (goodsTotal >= FREE_FROM) {
      return {
        method,
        carrier: "Livraison assurée",
        shipping: 0,
        adminFee: 0,
        total: 0,
        freeFrom: FREE_FROM,
      };
    }
    const shipping = goodsTotal <= 200 ? 5.95 : 15;
    const carrier =
      goodsTotal <= 200
        ? "Livraison recommandée"
        : country === "DE" || country === "LU"
          ? "Livraison assurée"
          : "Livraison assurée";
    return { method, carrier, shipping, adminFee, total: shipping + adminFee, freeFrom: FREE_FROM };
  }

  const shipping = EUROPE_COUNTRIES.has(country) ? 20 : 20;
  return { method, carrier: "Livraison assurée", shipping, adminFee, total: shipping + adminFee, freeFrom: null };
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** A cart line's identity: the product's own route. */
export function lineKey(line: Pick<CartLine, "path">): string {
  return normalizePath(line.path);
}

/** Resolves the article a request points at: by route first, then by id. */
export function resolveProduct(
  reference: { path?: string | null; productId?: number | null }
): Product | null {
  if (reference.path) {
    const byPath = getProductByPath(reference.path);
    if (byPath) return byPath;
  }
  if (typeof reference.productId === "number" && Number.isFinite(reference.productId)) {
    return getProductById(reference.productId);
  }
  return null;
}

export function lineFor(product: Product, quantity: number): CartLine {
  const unitPrice = product.price ?? 0;
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    path: product.path,
    // The line shows a small photo: the 480 px WebP copy when there is one.
    image: product.images[0]?.cardWebp ?? product.coverImage,
    unitPrice,
    unitPriceTaxExcluded: product.priceTaxExcluded,
    taxRate: product.taxRate,
    quantity,
    lineTotal: round2(unitPrice * quantity),
  };
}

export function emptyCart(id: string = newId()): Cart {
  const now = new Date().toISOString();
  return {
    id,
    createdAt: now,
    updatedAt: now,
    lines: [],
    totals: {
      itemCount: 0,
      subtotalTaxExcluded: 0,
      tax: 0,
      shipping: 0,
      total: 0,
      currency: "EUR",
    },
  };
}

/** Totals for a given set of lines — shared by `recalculate()` and, after an
 *  order's stock reservation adjusts a line, by the order route directly. */
export function totalsFor(
  lines: CartLine[],
  options: { method?: DeliveryMethod; country?: string | null } = {}
): Cart["totals"] {
  const goodsTotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
  const subtotalTaxExcluded = round2(
    lines.reduce((sum, l) => sum + (l.unitPriceTaxExcluded ?? l.unitPrice) * l.quantity, 0)
  );
  const quote = quoteShipping(goodsTotal, options.method ?? "shipping", options.country ?? null);

  return {
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    subtotalTaxExcluded,
    tax: round2(goodsTotal - subtotalTaxExcluded),
    shipping: round2(quote.total),
    total: round2(goodsTotal + quote.total),
    currency: "EUR",
  };
}

/**
 * Recomputes every line against the live catalogue (prices and stock can have
 * changed since the item was added) and returns a consistent cart.
 */
export function recalculate(
  cart: Cart,
  options: { method?: DeliveryMethod; country?: string | null } = {}
): Cart {
  const lines: CartLine[] = [];

  for (const line of cart.lines) {
    const product = resolveProduct({ path: line.path, productId: line.productId });
    if (!product || !product.active) continue;

    const wanted = Math.max(product.minimalQuantity || 1, Math.floor(line.quantity));
    // A "sur commande" product (never stock-tracked) has no ceiling. A
    // tracked one is clamped to what's left — including 0 once it has sold
    // out, so it drops out of the cart instead of looking unlimited.
    const quantity = isStockManaged(product.id) ? Math.min(wanted, Math.max(0, product.quantity)) : wanted;
    if (quantity <= 0) continue;

    lines.push(lineFor(product, quantity));
  }

  return {
    ...cart,
    lines,
    updatedAt: new Date().toISOString(),
    totals: totalsFor(lines, options),
  };
}

export function addLine(cart: Cart, product: Product, quantity: number): Cart {
  const key = normalizePath(product.path);
  const existing = cart.lines.find((l) => lineKey(l) === key);
  const nextQuantity = (existing?.quantity ?? 0) + Math.max(1, Math.floor(quantity));
  const lines = existing
    ? cart.lines.map((l) => (lineKey(l) === key ? { ...l, quantity: nextQuantity } : l))
    : [...cart.lines, lineFor(product, nextQuantity)];

  return recalculate({ ...cart, lines });
}

export function setLineQuantity(cart: Cart, path: string, quantity: number): Cart {
  const key = normalizePath(path);
  const wanted = Math.floor(quantity);
  const lines =
    wanted <= 0
      ? cart.lines.filter((l) => lineKey(l) !== key)
      : cart.lines.map((l) => (lineKey(l) === key ? { ...l, quantity: wanted } : l));
  return recalculate({ ...cart, lines });
}

export function removeLine(cart: Cart, path: string): Cart {
  const key = normalizePath(path);
  return recalculate({ ...cart, lines: cart.lines.filter((l) => lineKey(l) !== key) });
}
