import { pickupAvailable } from "@/server/payments";
import {
  addLine,
  emptyCart,
  quoteShipping,
  recalculate,
  removeLine,
  resolveProduct,
  setLineQuantity,
} from "@/server/cart";
import { badRequest, handler, json, readJson, Validator, validationResponse } from "@/server/http";
import { clearCartCookie, getCart, saveCart } from "@/server/session";
import { newId } from "@/server/store";
import type { Cart } from "@/server/types";

export const dynamic = "force-dynamic";

const METHODS = ["shipping", "pickup"] as const;

/** Cart plus the shipping breakdown the checkout page displays. */
function withQuote(cart: Cart, method: "shipping" | "pickup", country: string | null) {
  const goods = Math.round(cart.lines.reduce((sum, l) => sum + l.lineTotal, 0) * 100) / 100;
  return { cart, shipping: quoteShipping(goods, method, country) };
}

/** GET /api/cart — the visitor's current cart (never 404s). */
export const GET = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  // A pickup needs a location; without one every quote is a home delivery.
  const method = params.get("method") === "pickup" && pickupAvailable() ? "pickup" : "shipping";
  const country = params.get("country");
  const cart = recalculate(await getCart(), { method, country });
  return json(withQuote(cart, method, country));
});

/**
 * POST /api/cart — add an article: { path, quantity } (or { productId }).
 * `path` is preferred: the shop publishes the same id under a French and a
 * Dutch URL, at different prices.
 */
export const POST = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);
  const path = validator.string("path", { max: 512 });
  const productId = validator.integer("productId", { min: 1 });
  const quantity = validator.integer("quantity", { min: 1, max: 999 }) ?? 1;

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Requête invalide.");
  }
  if (!path && !productId) {
    return badRequest("Indiquez « path » ou « productId ».", {
      path: "Ce champ est obligatoire.",
    });
  }

  const product = resolveProduct({ path, productId });
  if (!product) return badRequest(`Produit introuvable : ${path ?? productId}.`);
  if (!product.active || !product.availableForOrder) {
    return badRequest(`« ${product.name} » n'est pas disponible à la commande.`);
  }

  const saved = await saveCart(addLine(await getCart(), product, quantity));
  return json(withQuote(saved, "shipping", null), { status: 201 });
});

/** PATCH /api/cart — set a line quantity: { path | productId, quantity, method, country } */
export const PATCH = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);
  const path = validator.string("path", { max: 512 });
  const productId = validator.integer("productId", { min: 1 });
  const quantity = validator.integer("quantity", { required: true, min: 0, max: 999 });
  const requested = validator.oneOf("method", METHODS, "shipping");
  const method = requested === "pickup" && !pickupAvailable() ? "shipping" : requested;
  const country = validator.string("country", { max: 2 });

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Requête invalide.");
  }

  const target = path ?? resolveProduct({ productId })?.path;
  if (!target) return badRequest("Ligne de panier introuvable.");

  const updated = recalculate(setLineQuantity(await getCart(), target, quantity as number), {
    method,
    country,
  });
  const saved = await saveCart(updated);
  return json(withQuote(saved, method, country));
});

/**
 * DELETE /api/cart?path=… (or ?productId=) — remove one line; without it, empty
 * the cart.  and  price the remaining lines like GET does.
 */
export const DELETE = handler(async (request: Request) => {
  const params = new URL(request.url).searchParams;
  const path = params.get("path");
  const productId = Number(params.get("productId"));
  const target =
    path ??
    (Number.isFinite(productId) && productId > 0
      ? (resolveProduct({ productId })?.path ?? null)
      : null);

  if (target) {
    const method = params.get("method") === "pickup" && pickupAvailable() ? "pickup" : "shipping";
    const country = params.get("country");
    const saved = await saveCart(recalculate(removeLine(await getCart(), target), { method, country }));
    return json(withQuote(saved, method, country));
  }

  await clearCartCookie();
  return json(withQuote(emptyCart(newId()), "shipping", null));
});
