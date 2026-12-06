// Delivery choices shared by the cart and the checkout (client side).

export type DeliveryMethod = "shipping" | "pickup";

/** The countries the cart and checkout offer (server/cart.ts prices them). */
export const DELIVERY_COUNTRIES = [
  { code: "BE", name: "Belgique" },
  { code: "NL", name: "Pays-Bas" },
  { code: "DE", name: "Allemagne" },
  { code: "LU", name: "Luxembourg" },
  { code: "FR", name: "France" },
  { code: "ES", name: "Espagne" },
  { code: "IT", name: "Italie" },
] as const;

export const DEFAULT_COUNTRY = "BE";

const STORAGE_KEY = "mj_delivery_country";

/** The country picked in the cart, so the checkout opens on the same quote. */
export function readDeliveryCountry(): string | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value && DELIVERY_COUNTRIES.some((country) => country.code === value) ? value : null;
  } catch {
    return null;
  }
}

export function saveDeliveryCountry(code: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Private mode or blocked storage: the choice simply isn't remembered.
  }
}
