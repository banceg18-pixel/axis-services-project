import { NextResponse } from "next/server";
import { getProduct, productHref } from "@/lib/products";
import { sendToBackoffice, type BackofficeRequest } from "@/lib/backoffice";
import { parsePriceToCents } from "@/lib/price";

interface CheckoutItem {
  slug: string;
  qty: number;
}

/**
 * Starts checkout for the cart.
 * - If Bridge credentials are set, creates a real Bridge payment link
 *   (https://docs.bridgeapi.io/docs/create-your-first-payment-api) and returns its URL.
 * - Otherwise falls back to the in-app simulated payment flow so the workflow
 *   can be reviewed end-to-end without live credentials.
 * Prices are always resolved server-side — client amounts are never trusted.
 */
export async function POST(req: Request) {
  const clientId = process.env.BRIDGE_CLIENT_ID;
  const clientSecret = process.env.BRIDGE_CLIENT_SECRET;
  const version = process.env.BRIDGE_API_VERSION || "2025-01-15";
  const baseUrl = process.env.BRIDGE_BASE_URL || "https://api.bridgeapi.io";

  let body: { items?: CheckoutItem[]; customer?: { firstName?: string; lastName?: string; email?: string } };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const reqItems = Array.isArray(body?.items) ? body.items : [];
  const firstName = String(body?.customer?.firstName ?? "").trim();
  const lastName = String(body?.customer?.lastName ?? "").trim();
  const email = String(body?.customer?.email ?? "").trim().slice(0, 200);
  if (!firstName || !lastName) {
    return NextResponse.json({ error: "Prénom et nom requis." }, { status: 400 });
  }
  // The back office files the order under the customer's e-mail.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Adresse e-mail valide requise." }, { status: 400 });
  }
  if (reqItems.length === 0) {
    return NextResponse.json({ error: "Panier vide." }, { status: 400 });
  }

  // Resolve authoritative prices server-side, from the full catalogue (not just
  // the home-page selection). "Sur devis" items (no price) count for 0.
  let totalCents = 0;
  const lines: NonNullable<BackofficeRequest["items"]> = [];
  for (const it of reqItems) {
    const product = getProduct(String(it?.slug));
    if (!product) continue;
    const qty = Math.max(1, Math.min(99, Number(it?.qty) || 1));
    const unitCents = parsePriceToCents(product.price);
    totalCents += unitCents * qty;
    lines.push({ name: product.name, sku: product.slug, quantity: qty, unitPrice: unitCents / 100 });
  }
  if (totalCents <= 0) {
    return NextResponse.json({ error: "Aucun article valide dans le panier." }, { status: 400 });
  }

  // Configured site URL first: the Origin header is client-controlled.
  const origin = process.env.NEXT_PUBLIC_SITE_URL || req.headers.get("origin") || "http://localhost:3000";
  const orderRef = `ST-${Date.now()}`;
  const amount = Number((totalCents / 100).toFixed(2));
  for (const l of lines) l.url = `${origin}${productHref(l.sku!)}`;

  // Files the order in the back office once a payment link exists. A back-office
  // outage never blocks the sale: Bridge still records the payment.
  const record = (note: string) =>
    sendToBackoffice({ type: "order", ref: orderRef, customer: { firstName, lastName, email }, items: lines, note });

  // Simulation fallback — no live Bridge credentials.
  if (!clientId || !clientSecret) {
    await record("Paiement SIMULÉ (clés Bridge non configurées) : aucun argent reçu.");
    return NextResponse.json({ url: `/commande/paiement?ref=${orderRef}`, simulated: true });
  }

  const payload = {
    user: { first_name: firstName, last_name: lastName },
    callback_url: `${origin}/commande/confirmation?ref=${orderRef}`,
    client_reference: orderRef,
    transactions: [
      {
        amount,
        currency: "EUR",
        label: `Commande Simon Transit ${orderRef}`,
        end_to_end_id: orderRef,
      },
    ],
  };

  try {
    const res = await fetch(`${baseUrl}/v3/payment/payment-links`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Client-Id": clientId,
        "Client-Secret": clientSecret,
        "Bridge-Version": version,
      },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as {
      url?: string;
      id?: string;
      message?: string;
      errors?: Array<{ message?: string }>;
    };
    if (!res.ok || !data?.url) {
      // Surface Bridge's own message to help configure the sandbox.
      console.error("Bridge payment-link error", res.status, data);
      const detail = data?.message || data?.errors?.[0]?.message || null;
      return NextResponse.json(
        { error: detail ? `Bridge : ${detail}` : "Le paiement a échoué. Réessayez plus tard." },
        { status: 502 }
      );
    }
    await record(`Paiement par virement Bridge en attente (lien ${data.id ?? "?"}) : vérifier la réception dans Bridge.`);
    return NextResponse.json({ url: data.url, id: data.id ?? null });
  } catch (e) {
    console.error("Bridge request failed", e);
    return NextResponse.json({ error: "Service de paiement indisponible." }, { status: 502 });
  }
}
