// Builds the invoice model for an order — the data the PDF and the e-mail both
// render. It reports the order's real state factually (paid / to be settled);
// it is not a payment-pressure notice.
import type { Order } from "./types";
import { getLocationById } from "./locations";
import { getProductById } from "./data";
import { getShopIdentity, type ShopIdentity } from "./shop-identity";

export interface InvoiceLine {
  quantity: number;
  description: string;
  reference: string | null;
  taxLabel: string;
  unitPrice: number;
  lineTotal: number;
}

export interface Invoice {
  number: string;
  orderReference: string;
  orderDate: string;
  shop: ShopIdentity;
  customer: {
    name: string;
    firstName?: string;
    lastName?: string;
    addressLines: string[];
    email: string;
    phone: string | null;
  };
  delivery: { method: string; detail: string | null };
  paymentMethod: string;
  paid: boolean;
  lines: InvoiceLine[];
  shipping: number;
  total: number;
  amountDue: number;
  currency: string;
}

const PAYMENT_LABELS: Record<string, string> = {
  bancontact: "Bancontact",
  ideal: "iDEAL",
  virement: "Virement bancaire",
  carte: "Carte bancaire",
  especes: "Espèces au retrait",
  "a-confirmer": "À confirmer avec la boutique",
};

const DELIVERY_LABELS: Record<string, string> = {
  shipping: "Livraison à domicile",
  pickup: "Retrait en bureau",
};

/** FCT-2026-000042 from the order reference's own numeric tail. */
export function invoiceNumberFor(order: Order): string {
  const year = new Date(order.createdAt).getFullYear();
  const tail = (order.reference.match(/(\d+)\s*$/)?.[1] ?? "").padStart(6, "0").slice(-6);
  const serial = tail || String(Math.abs(hash(order.reference)) % 1_000_000).padStart(6, "0");
  return `FCT-${year}-${serial}`;
}

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0;
  return h;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fr-BE", { dateStyle: "short" }).format(date);
}

export async function buildInvoice(order: Order): Promise<Invoice> {
  const shop = await getShopIdentity();
  const round2 = (n: number) => Math.round(n * 100) / 100;

  const lines: InvoiceLine[] = order.cart.lines.map((line) => ({
    quantity: line.quantity,
    description: line.name,
    // The catalogue reference (e.g. "PROD-59") when the product is still known,
    // otherwise nothing rather than a raw slug.
    reference: getProductById(line.productId)?.reference ?? null,
    taxLabel: line.taxRate ? `TVA ${line.taxRate} %` : "Exonéré de TVA",
    unitPrice: line.unitPrice,
    lineTotal: line.lineTotal,
  }));

  const pickup =
    order.delivery.method === "pickup" && order.delivery.pickupLocationId
      ? getLocationById(order.delivery.pickupLocationId)
      : null;

  const paid = order.status === "paid";

  return {
    number: invoiceNumberFor(order),
    orderReference: order.reference,
    orderDate: formatDate(order.createdAt),
    shop,
    customer: {
      name: `${order.customer.firstName} ${order.customer.lastName}`.trim(),
      firstName: order.customer.firstName,
      lastName: order.customer.lastName,
      addressLines: [
        order.customer.address,
        [order.customer.postalCode, order.customer.city].filter(Boolean).join(" "),
        order.customer.country,
      ].filter((line): line is string => Boolean(line && line.trim())),
      email: order.customer.email,
      phone: order.customer.phone,
    },
    delivery: {
      method: DELIVERY_LABELS[order.delivery.method] ?? order.delivery.method,
      detail: pickup ? `${pickup.title} — ${pickup.zipcode} ${pickup.city}` : null,
    },
    paymentMethod: PAYMENT_LABELS[order.payment.method] ?? order.payment.method,
    paid,
    lines,
    shipping: round2(order.cart.totals.shipping),
    total: round2(order.cart.totals.total),
    amountDue: paid ? 0 : round2(order.cart.totals.total),
    currency: order.cart.totals.currency || "EUR",
  };
}
