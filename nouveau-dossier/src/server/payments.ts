// Payment methods the shop can genuinely honour.
//
// When WordPress + WooCommerce are configured, the source of truth is
// WooCommerce ▸ Settings ▸ Payments: whatever gateway the client enables or
// disables there is reflected here immediately, with no redeploy — that
// screen *is* the "remove a payment method" control.
//
// Without WooCommerce, the same three-tier fallback as before applies:
//   virement       only when the shop's IBAN is configured
//   especes        only for a pickup, and only when a location exists
//   a-confirmer    the fallback: the order is recorded and the shop follows up
import { getShopIdentity } from "./shop-identity";
import { getLocations } from "./locations";
import { isWordPressConfigured, wpPublic } from "./wp";

const CONFIRM_LATER: PaymentOption = { value: "a-confirmer", label: "À confirmer avec la boutique" };

export type DeliveryMethod = "shipping" | "pickup";

export interface PaymentOption {
  value: string;
  label: string;
}

/** A pickup needs at least one location that welcomes customers. */
export function pickupAvailable(): boolean {
  return getLocations().some((location) => !location.disabled);
}

interface WpGateway {
  id: string;
  title: string;
  description: string;
}

export async function availablePaymentMethods(delivery: DeliveryMethod): Promise<PaymentOption[]> {
  if (isWordPressConfigured()) {
    const gateways = await wpPublic<WpGateway[]>("/mj/v1/payment-methods");
    if (gateways && gateways.length > 0) {
      return gateways
        .filter((g) => g.id !== "cod" || delivery === "pickup") // "Cash on delivery" only makes sense at pickup
        .map((g) => ({ value: g.id, label: g.title }));
    }
  }

  const options: PaymentOption[] = [];
  const shop = await getShopIdentity();
  if (shop.iban) {
    options.push({ value: "virement", label: "Virement bancaire" });
  }
  if (delivery === "pickup" && pickupAvailable()) {
    options.push({ value: "especes", label: "Espèces au retrait" });
  }
  // Always available: without this, a shop with no IBAN configured yet and no
  // pickup location would offer zero payment methods, and checkout could
  // never complete — this is the guaranteed fallback the comment above
  // describes ("the order is recorded and the shop follows up").
  options.push(CONFIRM_LATER);
  return options;
}
