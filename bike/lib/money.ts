/** Currency helpers for the (mock) checkout. All amounts are USD whole-dollar
 * unit prices from `priceValue` in data/products.ts. */

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Euro formatting for the bank-transfer (Bridge) step — SEPA is EUR. */
export function formatEUR(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Bridge amounts are sent as a decimal string, e.g. "1099.00". */
export function toAmountString(amount: number): string {
  return amount.toFixed(2);
}

/** Flat demo shipping fee. Free over the threshold. */
export const SHIPPING_THRESHOLD = 1000;
export const SHIPPING_FEE = 25;

export function shippingFor(subtotal: number): number {
  if (subtotal === 0) return 0;
  return subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}
