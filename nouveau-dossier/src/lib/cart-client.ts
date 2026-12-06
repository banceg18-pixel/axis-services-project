"use client";

import type { Cart } from "@/server/types";
import type { ShippingQuote } from "@/server/cart";

export interface CartResponse {
  cart: Cart;
  shipping: ShippingQuote;
}

export const CART_EVENT = "cdo:cart";
/** Units on their way to the cart: the header counts them before the server answers. */
export const CART_PENDING_EVENT = "cdo:cart-pending";

/** Broadcasts a cart change so every mounted widget (badge, cart page) refreshes. */
export function publishCart(payload: CartResponse): void {
  window.dispatchEvent(new CustomEvent<CartResponse>(CART_EVENT, { detail: payload }));
}

export function onCartChange(listener: (payload: CartResponse) => void): () => void {
  const handler = (event: Event) => listener((event as CustomEvent<CartResponse>).detail);
  window.addEventListener(CART_EVENT, handler);
  return () => window.removeEventListener(CART_EVENT, handler);
}

/** +n when an add is sent, −n once it has been answered (either way). */
function announcePending(delta: number): void {
  window.dispatchEvent(new CustomEvent<number>(CART_PENDING_EVENT, { detail: delta }));
}

export function onCartPending(listener: (delta: number) => void): () => void {
  const handler = (event: Event) => listener((event as CustomEvent<number>).detail);
  window.addEventListener(CART_PENDING_EVENT, handler);
  return () => window.removeEventListener(CART_PENDING_EVENT, handler);
}

// Cart requests leave one after the other: the server reads, changes and saves
// the whole cart, so two quick clicks sent in parallel would each save their
// own copy and one unit would be lost (or, on a first visit, two carts made).
let queue: Promise<unknown> = Promise.resolve();

function request(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  url: string,
  body?: unknown
): Promise<CartResponse> {
  const next = queue.then(() => send(method, url, body));
  queue = next.catch(() => undefined);
  return next;
}

async function send(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  url: string,
  body?: unknown
): Promise<CartResponse> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // The browser's own message ("Failed to fetch") means nothing to a customer.
    throw new Error("Connexion impossible. Vérifiez votre réseau puis réessayez.");
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload?.error?.message ?? "Le panier n'a pas pu être mis à jour.");
  }
  publishCart(payload as CartResponse);
  return payload as CartResponse;
}

/**
 * Lines are addressed by product path: the shop publishes the same PrestaShop
 * id under a French and a Dutch URL, at different prices.
 */
export const cartApi = {
  fetch: (method: "shipping" | "pickup" = "shipping", country?: string) =>
    request(
      "GET",
      `/api/cart/?method=${method}${country ? `&country=${encodeURIComponent(country)}` : ""}`
    ),
  /** The header counter moves at once; the server's answer then confirms it. */
  add: async (path: string, quantity = 1) => {
    announcePending(quantity);
    try {
      return await request("POST", "/api/cart/", { path, quantity });
    } finally {
      announcePending(-quantity);
    }
  },
  setQuantity: (
    path: string,
    quantity: number,
    options: { method?: "shipping" | "pickup"; country?: string } = {}
  ) => request("PATCH", "/api/cart/", { path, quantity, ...options }),
  remove: (path: string, options: { method?: "shipping" | "pickup"; country?: string } = {}) =>
    request(
      "DELETE",
      `/api/cart/?path=${encodeURIComponent(path)}` +
        (options.method ? `&method=${options.method}` : "") +
        (options.country ? `&country=${encodeURIComponent(options.country)}` : "")
    ),
  clear: () => request("DELETE", "/api/cart/"),
};
