import Stripe from "stripe";
import { CURRENCY, getOffer, offerPrice, PICKUP_NOTE, promoApplies, SHIPPING_COUNTRIES } from "@/content/offers";

/**
 * Creates a Stripe Checkout Session shown *inside* the site (embedded page).
 * Prices never come from the browser: the client only sends the offer id, the
 * delivery choice and whether the 5 % pop-up offer was accepted; everything
 * else is computed from src/content/offers.ts.
 *
 * Env (host panel — Hostinger: Deployments → Settings → Environment variables):
 *   STRIPE_SECRET_KEY                    sk_live_… / sk_test_…
 *   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY   pk_live_… / pk_test_…
 */
export const dynamic = "force-dynamic";

type Body = { offerId?: string; deliveryId?: string; promo?: boolean; adultAndTerms?: boolean };

function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  return key ? new Stripe(key) : null;
}

export async function POST(req: Request) {
  const stripe = stripeClient();
  if (!stripe) return Response.json({ error: "not_configured" }, { status: 503 });

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  const offer = body.offerId ? getOffer(body.offerId) : undefined;
  if (!offer) return Response.json({ error: "unknown_offer" }, { status: 400 });
  const delivery = offer.deliveries.find((d) => d.id === body.deliveryId) ?? offer.deliveries[0]!;
  if (body.adultAndTerms !== true) return Response.json({ error: "terms_required" }, { status: 400 });

  const promo = promoApplies(offer, body.promo === true);
  const origin = req.headers.get("origin") ?? new URL(req.url).origin;

  try {
    const session = await stripe.checkout.sessions.create({
      ui_mode: "embedded_page",
      mode: "payment",
      locale: "fr",
      allowed_payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: offerPrice(offer, promo),
            product_data: {
              name: `Kingsman Candy — ${offer.name} (${offer.title})`,
              description: promo ? `${offer.description} Remise de bienvenue −5 % incluse.` : offer.description,
            },
          },
        },
      ],
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: delivery.label,
            fixed_amount: { amount: delivery.amount, currency: CURRENCY },
            ...(delivery.days
              ? {
                  delivery_estimate: {
                    minimum: { unit: "business_day" as const, value: delivery.days[0] },
                    maximum: { unit: "business_day" as const, value: delivery.days[1] },
                  },
                }
              : {}),
          },
        },
      ],
      ...(delivery.needsAddress ? { shipping_address_collection: { allowed_countries: [...SHIPPING_COUNTRIES] } } : {}),
      phone_number_collection: { enabled: true },
      custom_text: delivery.needsAddress ? undefined : { submit: { message: PICKUP_NOTE } },
      metadata: { offer: offer.id, delivery: delivery.id, promo: promo ? "5%" : "none" },
      return_url: `${origin}/merci/?session_id={CHECKOUT_SESSION_ID}`,
    });
    return Response.json({ clientSecret: session.client_secret });
  } catch (err) {
    console.error("[checkout] stripe error", err instanceof Error ? err.message : err);
    return Response.json({ error: "stripe_error" }, { status: 502 });
  }
}

/** Order status for the thank-you page. */
export async function GET(req: Request) {
  const stripe = stripeClient();
  if (!stripe) return Response.json({ error: "not_configured" }, { status: 503 });
  const id = new URL(req.url).searchParams.get("session_id");
  if (!id || !/^cs_[A-Za-z0-9_]+$/.test(id)) return Response.json({ error: "bad_request" }, { status: 400 });
  try {
    const s = await stripe.checkout.sessions.retrieve(id);
    return Response.json({
      status: s.status,
      paid: s.payment_status === "paid",
      email: s.customer_details?.email ?? null,
      total: s.amount_total,
    });
  } catch {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
}
