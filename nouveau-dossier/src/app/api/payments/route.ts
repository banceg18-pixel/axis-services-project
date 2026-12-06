import { handler, json } from "@/server/http";
import { availablePaymentMethods, pickupAvailable } from "@/server/payments";

export const dynamic = "force-dynamic";

/**
 * GET /api/payments — what the checkout can offer right now, per delivery method.
 * It is derived from the shop's configuration (IBAN, locations), so the checkout
 * page, the order API and any client always agree.
 */
export const GET = handler(async () => {
  const canPickup = pickupAvailable();
  const [shipping, pickup] = await Promise.all([
    availablePaymentMethods("shipping"),
    canPickup ? availablePaymentMethods("pickup") : Promise.resolve([]),
  ]);
  return json({ pickupAvailable: canPickup, methods: { shipping, pickup } });
});
