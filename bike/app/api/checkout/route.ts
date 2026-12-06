import { NextResponse } from "next/server";
import { shippingFor } from "@/lib/money";
import { generateOrderId, type Customer, type Order, type OrderItem } from "@/lib/orders";
import { getProduct } from "@/data/products";
import { createOrder, patchOrder } from "@/lib/orderStore.server";
import { createPaymentRequest, isLiveBridge } from "@/lib/bridge.server";
import { signToken } from "@/lib/token.server";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface IncomingItem {
  slug?: string;
  qty?: number;
}

function originOf(request: Request): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) return `${proto}://${host}`;
  return new URL(request.url).origin;
}

/**
 * Creates an order and initiates payment.
 *
 * Prices are resolved SERVER-SIDE from the catalogue (client sends slug + qty).
 * - Live Bridge mode: persist order + create a Bridge payment request (webhook
 *   updates status later). Requires a real DB in production.
 * - Sandbox/serverless mode: carry the order in a server-signed token so the
 *   flow is stateless and works on read-only serverless (Vercel).
 */
export async function POST(request: Request) {
  let body: { items?: IncomingItem[]; customer?: Partial<Customer> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request body." }, { status: 400 });
  }

  const c = body.customer ?? {};
  const errors: Record<string, string> = {};
  if (!c.name?.trim()) errors.name = "Required";
  if (!c.email?.trim()) errors.email = "Required";
  else if (!EMAIL_RE.test(c.email.trim())) errors.email = "Invalid email";
  if (!c.address?.trim()) errors.address = "Required";
  if (!c.city?.trim()) errors.city = "Required";
  if (!c.zip?.trim()) errors.zip = "Required";
  if (!c.country?.trim()) errors.country = "Required";

  const incoming = body.items ?? [];
  if (incoming.length === 0) {
    return NextResponse.json({ ok: false, message: "Your cart is empty." }, { status: 422 });
  }
  const items: OrderItem[] = [];
  for (const i of incoming) {
    const product = i.slug ? getProduct(i.slug) : undefined;
    const qty = Math.floor(Number(i.qty));
    if (!product || !Number.isFinite(qty) || qty <= 0) {
      return NextResponse.json({ ok: false, message: "Invalid cart contents." }, { status: 422 });
    }
    items.push({ slug: product.slug, name: product.name, image: product.image, unitPrice: product.priceValue, qty });
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, message: "Please complete the required fields.", errors }, { status: 422 });
  }

  const subtotal = items.reduce((n, i) => n + i.unitPrice * i.qty, 0);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const customer: Customer = {
    name: c.name!.trim(),
    email: c.email!.trim(),
    address: c.address!.trim(),
    city: c.city!.trim(),
    zip: c.zip!.trim(),
    country: c.country!.trim(),
    phone: (c.phone ?? "").trim(),
  };

  const now = new Date().toISOString();
  const orderId = generateOrderId();
  const order: Order = {
    id: orderId,
    items,
    customer,
    subtotal,
    shipping,
    total,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  const origin = originOf(request);
  const [firstName, ...rest] = customer.name.split(" ");

  // --- Live Bridge: persist + create a real payment request ------------------
  if (isLiveBridge()) {
    try {
      await createOrder(order);
      const pr = await createPaymentRequest({
        orderId,
        amount: total,
        label: `FoxBike ${orderId}`,
        callbackUrl: `${origin}/checkout/return?order=${orderId}`,
        user: { firstName: firstName || customer.name, lastName: rest.join(" ") || "-" },
        appOrigin: origin,
      });
      await patchOrder(orderId, { paymentRequestId: pr.id, status: "processing" });
      return NextResponse.json({ ok: true, orderId, redirectUrl: pr.url });
    } catch {
      return NextResponse.json({ ok: false, message: "Could not initiate the bank payment. Please try again." }, { status: 502 });
    }
  }

  // --- Sandbox / serverless: stateless signed-token flow ---------------------
  const orderToken = signToken(order);
  return NextResponse.json({
    ok: true,
    orderId,
    redirectUrl: `${origin}/bank-sim?o=${encodeURIComponent(orderToken)}`,
  });
}
