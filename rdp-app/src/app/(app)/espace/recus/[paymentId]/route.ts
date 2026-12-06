import { countryName, localize } from "@/domain/localized";
import { formatMoney, isCurrency } from "@/domain/money";
import { prisma } from "@/lib/db";
import { buildReceiptPdf } from "@/lib/receipt-pdf";
import { translator } from "@/i18n/translator";
import { getCurrentUser } from "@/server/session";
import { getSetting } from "@/server/settings";

// Payment receipt (PDF) of one of the customer's payments.

const PAID = ["succeeded", "refunded", "partially_refunded", "disputed"];

export async function GET(_request: Request, { params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const payment = await prisma.payment.findFirst({
    where: { id: paymentId, order: { userId: user.id }, status: { in: PAID as never } },
    include: {
      order: { include: { location: true, offer: { select: { name: true } }, user: { select: { name: true, email: true, billingCountry: true } } } },
      renewal: { select: { durationDays: true } },
    },
  });
  if (!payment?.order) return new Response("Not found", { status: 404 });

  const t = translator();
  const { order } = payment;
  const currency = isCurrency(payment.currency) ? payment.currency : "EUR";
  const number = `R-${payment.id.slice(-8).toUpperCase()}`;
  const days = payment.renewal?.durationDays ?? order.durationDays;
  const offer = order.offer ? t("order.offer", { name: localize(order.offer.name) }) : t("order.custom");
  const seller = await getSetting("billing.seller");
  const method = t(`order.methods.${payment.method === "card" || payment.method === "crypto" ? payment.method : "other"}`);

  const pdf = await buildReceiptPdf({
    number,
    paidAt: payment.renewal ? payment.updatedAt : (order.paidAt ?? payment.updatedAt),
    seller,
    customer: { name: order.user.name, email: order.user.email, country: order.user.billingCountry ? countryName(order.user.billingCountry) : null },
    lines: [
      {
        label: payment.renewal ? `Renouvellement du serveur RDP Windows — ${offer}` : `Serveur RDP Windows — ${offer}`,
        detail: `${order.vcpu} vCPU · ${order.ramGb} Go · ${order.diskGb} Go · Windows Server ${order.windowsVersion} · ${localize(order.location.city)} · ${t("common.durationDays", { days })} · commande ${order.reference}`,
        amount: formatMoney(payment.amount, currency),
      },
    ],
    total: formatMoney(payment.amount, currency),
    method,
    refunded: payment.refundedAmount > 0 ? formatMoney(payment.refundedAmount, currency) : null,
    footer: `Reçu de paiement émis par ${seller.name}. Conservez-le avec vos justificatifs.`,
  });

  return new Response(Buffer.from(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="recu-${order.reference}-${number}.pdf"`,
      "cache-control": "private, no-store",
    },
  });
}
