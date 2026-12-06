import { lineFor, quoteShipping, recalculate, totalsFor } from "@/server/cart";
import { badRequest, handler, json, readJson, Validator, validationResponse } from "@/server/http";
import { getLocationById } from "@/server/locations";
import { availablePaymentMethods, pickupAvailable } from "@/server/payments";
import { insert, list, newReference } from "@/server/store";
import { clearCartCookie, getCart } from "@/server/session";
import { isMailerConfigured, sendOrderConfirmation } from "@/server/mailer";
import { getProductById } from "@/server/data";
import { reserveStock } from "@/server/products-store";
import { wpAuth, wpForm, isWordPressConfigured } from "@/server/wp";
import type { Order } from "@/server/types";

/** Push a confirmed order to WordPress (mj_order CPT) — fire-and-forget. */
async function syncOrderToWordPress(order: Order): Promise<void> {
  if (!isWordPressConfigured()) return;
  try {
    const items = order.cart.lines
      .map((l) => `${l.quantity}x ${l.name} (${l.lineTotal.toFixed(2)} EUR)`)
      .join(" | ");
    const address = [
      order.customer.address,
      order.customer.postalCode,
      order.customer.city,
      order.customer.country,
    ]
      .filter(Boolean)
      .join(", ");
    await wpAuth("/mj/v1/orders", {
      ...wpForm({
        mj_title: order.reference,
        mj_reference: order.reference,
        mj_status: order.status,
        mj_first_name: order.customer.firstName,
        mj_last_name: order.customer.lastName,
        mj_email: order.customer.email,
        mj_phone: order.customer.phone ?? "",
        mj_address: address,
        mj_total: String(order.cart.totals.total),
        mj_items: items,
        mj_payment: order.payment.method,
        mj_delivery: order.delivery.method === "pickup"
          ? `Retrait bureau ${order.delivery.pickupLocationId ?? ""}`
          : "Livraison",
      }),
    });
  } catch {
    // Non-blocking — order already saved locally
  }
}


export const dynamic = "force-dynamic";

const METHODS = ["shipping", "pickup"] as const;

/** GET /api/orders?email=… — the orders placed with that address. */
export const GET = handler(async (request: Request) => {
  const email = new URL(request.url).searchParams.get("email");
  if (!email) return badRequest("Paramètre « email » requis.");
  const items = list<Order>("orders").filter(
    (o) => o.customer.email === email.trim().toLowerCase()
  );
  return json({ items, total: items.length });
});

/**
 * POST /api/orders — turns the current cart into an order, exactly like the
 * online shop's checkout: stock and prices are re-read from the catalogue, the
 * shipping grid is re-applied server-side, then the cart is released.
 */
export const POST = handler(async (request: Request) => {
  const payload = await readJson(request);
  const validator = new Validator(payload);

  if (validator.honeypot()) return badRequest("Requête refusée.");

  const firstName = validator.string("firstName", { required: true, max: 80 });
  const lastName = validator.string("lastName", { required: true, max: 80 });
  const email = validator.email("email");
  const phone = validator.string("phone", { max: 40 });
  const method = validator.oneOf("deliveryMethod", METHODS, "shipping");
  const requestedPayment = validator.string("paymentMethod", { max: 20 });
  const pickupLocationId = validator.string("pickupLocationId", { max: 20 });

  const address = validator.string("address", { required: method === "shipping", max: 200 });
  const postalCode = validator.string("postalCode", { required: method === "shipping", max: 20 });
  const city = validator.string("city", { required: method === "shipping", max: 100 });
  const country = validator.string("country", { required: method === "shipping", max: 2 });

  if (method === "pickup" && !pickupAvailable()) {
    return badRequest("Le retrait en bureau n’est pas disponible.", {
      deliveryMethod: "Choisissez la livraison.",
    });
  }
  if (method === "pickup" && !pickupLocationId) {
    return badRequest("Choisissez un bureau pour le retrait.", {
      pickupLocationId: "Ce champ est obligatoire.",
    });
  }
  if (method === "pickup" && pickupLocationId && !getLocationById(pickupLocationId)) {
    return badRequest("Bureau de retrait inconnu.", { pickupLocationId: "Bureau inconnu." });
  }

  try {
    validator.throwIfInvalid();
  } catch (error) {
    return validationResponse(error) ?? badRequest("Formulaire invalide.");
  }

  const paymentOptions = await availablePaymentMethods(method);
  const paymentMethod = requestedPayment ?? paymentOptions[0].value;
  if (!paymentOptions.some((option) => option.value === paymentMethod)) {
    return badRequest("Ce moyen de paiement n’est pas disponible.", {
      paymentMethod: "Choisissez un moyen de paiement proposé.",
    });
  }

  let cart = recalculate(await getCart(), { method, country });
  if (cart.lines.length === 0) {
    return badRequest("Votre panier est vide.");
  }

  // Reserve stock now, atomically — this is the moment an item leaves the
  // shelf, not when it was added to a cart. Re-reading `cart.lines` here (not
  // trusting the client) means a line can only ever shrink, never grow.
  const adjustments = await reserveStock(
    cart.lines.map((line) => ({ productId: line.productId, quantity: line.quantity }))
  );
  const shortfalls = adjustments.filter((a) => a.reserved < a.requested);
  if (shortfalls.length > 0) {
    // Extremely rare (two orders for the last unit within the same instant):
    // shrink the affected lines to what was actually reserved instead of
    // silently overselling, and recompute totals from the adjusted lines.
    const reservedByProduct = new Map(adjustments.map((a) => [a.productId, a.reserved]));
    const adjustedLines = cart.lines
      .map((line) => {
        const reserved = reservedByProduct.get(line.productId) ?? line.quantity;
        if (reserved === line.quantity) return line;
        if (reserved <= 0) return null;
        const product = getProductById(line.productId);
        return product ? lineFor(product, reserved) : null;
      })
      .filter((line): line is NonNullable<typeof line> => line !== null);

    if (adjustedLines.length === 0) {
      return badRequest(
        "Les articles de votre panier viennent d'être vendus. Merci de revenir à la boutique.",
        {}
      );
    }
    cart = { ...cart, lines: adjustedLines, totals: totalsFor(adjustedLines, { method, country }) };
  }

  const goods = Math.round(cart.lines.reduce((sum, l) => sum + l.lineTotal, 0) * 100) / 100;
  const shipping = quoteShipping(goods, method, country);

  const order = await insert<Order>("orders", {
    id: "",
    reference: newReference("MJ"),
    createdAt: new Date().toISOString(),
    status: "awaiting_payment",
    cart,
    customer: {
      firstName: firstName as string,
      lastName: lastName as string,
      email: email as string,
      phone,
      address,
      postalCode,
      city,
      country: country ? country.toUpperCase() : null,
    },
    delivery: { method, pickupLocationId: method === "pickup" ? pickupLocationId : null },
    payment: { method: paymentMethod, status: "pending" },
  });

  // Order placed — mirror to WordPress for admin visibility (fire-and-forget)
  void syncOrderToWordPress(order);

  // The cart is consumed by the order; the visitor starts a fresh one.
  await clearCartCookie();

  // Order confirmation e-mail with the invoice attached. A mail failure must
  // not fail the order, so it is awaited but its outcome is only reported.
  let mail: { sent: boolean; skipped?: string; error?: string } = {
    sent: false,
    skipped: "SMTP non configuré",
  };
  if (isMailerConfigured()) {
    try {
      const result = await sendOrderConfirmation(order);
      mail = { sent: result.sent, skipped: result.skipped };
    } catch (error) {
      mail = { sent: false, error: error instanceof Error ? error.message : "envoi impossible" };
      console.error("[orders] confirmation e-mail échouée", error);
    }
  }

  return json(
    {
      order,
      shipping,
      email: mail,
      // Only present when the last-instant stock check shrank a line — lets
      // the confirmation screen tell the customer their order was adjusted
      // instead of silently differing from what they saw in the cart.
      stockAdjustments: shortfalls.length > 0 ? shortfalls : undefined,
      invoiceUrl: `/api/orders/${encodeURIComponent(order.reference)}/invoice/`,
      nextStep: {
        label: "Paiement",
        href: `/commande/confirmation/?reference=${encodeURIComponent(order.reference)}`,
      },
    },
    { status: 201 }
  );
});
