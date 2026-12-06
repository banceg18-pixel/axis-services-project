// Cart session: an opaque id in an httpOnly cookie, the cart itself living in
// data/runtime/carts.json. Mirrors the online shop, where the PrestaShop cart
// also survives page loads without asking the visitor to sign in.
import { cookies } from "next/headers";
import { emptyCart, recalculate } from "./cart";
import { find, newId, upsert } from "./store";
import type { Cart } from "./types";

export const CART_COOKIE = "cdo_cart";
const CART_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export async function readCartId(): Promise<string | null> {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}

/** The visitor's cart, or a fresh (unpersisted) one when there is none yet. */
export async function getCart(): Promise<Cart> {
  const id = await readCartId();
  if (!id) return emptyCart(newId());
  const stored = find<Cart>("carts", id);
  if (!stored) return emptyCart(id);
  return recalculate(stored);
}

export async function saveCart(cart: Cart): Promise<Cart> {
  const saved = await upsert<Cart>("carts", cart);
  const store = await cookies();
  store.set(CART_COOKIE, saved.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: CART_MAX_AGE,
  });
  return saved;
}

export async function clearCartCookie(): Promise<void> {
  const store = await cookies();
  store.delete(CART_COOKIE);
}
