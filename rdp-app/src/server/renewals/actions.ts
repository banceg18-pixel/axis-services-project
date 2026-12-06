"use server";

import { redirect } from "next/navigation";
import { localize } from "@/domain/localized";
import { isCurrency } from "@/domain/money";
import { prisma } from "@/lib/db";
import { appUrl } from "@/lib/env";
import { translator } from "@/i18n/translator";
import { getPaymentProvider } from "@/server/payments";
import { recordOrderEvent } from "@/server/order-state";
import { liveServer } from "@/server/servers/operations";
import { hit, LIMITS } from "@/server/rate-limit";
import { getCurrentUser } from "@/server/session";
import { renewalOptions } from "./pricing";

// Renewal of a delivered RDP (docs/RDPFLEX_SPEC.md §8): the customer picks a
// duration, the price is computed on the server, then the same hosted
// payment page as for an order opens. The server is extended when the
// payment is confirmed by webhook (src/server/renewals/apply.ts).

const SESSION_MINUTES = 35;

export async function startRenewalAction(form: FormData): Promise<void> {
  const reference = String(form.get("reference") ?? "");
  const durationId = String(form.get("durationId") ?? "");
  const currencyRaw = String(form.get("currency") ?? "");
  const page = `/espace/rdp/${reference}/renouveler`;
  const back: (error: string) => never = (error) => redirect(`${page}?erreur=${error}`);

  const user = await getCurrentUser();
  if (!user) redirect(`/connexion?callbackUrl=${encodeURIComponent(page)}`);
  const order = await prisma.order.findFirst({
    where: { reference, userId: user.id },
    include: { location: true, offer: { select: { name: true } }, user: { select: { blockedAt: true } } },
  });
  if (!order) redirect("/espace");
  if (!(await hit(LIMITS.renewal, user.id))) back("trop");
  if (order.status !== "active" && order.status !== "suspended") back("statut");
  if (!user.emailVerified) back("email");
  if (order.user.blockedAt) back("compte");
  if ((await prisma.payment.count({ where: { orderId: order.id, status: "disputed" } })) > 0) back("litige");
  const server = await liveServer(order.id);
  if (!server?.expiresAt) back("statut");

  const currency = isCurrency(currencyRaw) ? currencyRaw : isCurrency(order.currency) ? order.currency : "EUR";
  const option = (await renewalOptions(order, server, currency)).find((o) => o.duration.id === durationId);
  if (!option) back("duree");

  // A renewal page left open for the same choice is resumed; others are closed.
  const pending = await prisma.payment.findMany({ where: { orderId: order.id, renewalId: { not: null }, status: "pending" }, include: { renewal: true } });
  for (const p of pending) {
    const same = p.renewal?.durationId === durationId && p.currency === currency && p.amount === option.price.amount;
    if (same && p.checkoutUrl && p.expiresAt && p.expiresAt.getTime() > Date.now() + 60_000) redirect(p.checkoutUrl);
    await getPaymentProvider(p.provider)
      .expireCheckout(p.providerRef)
      .catch(() => undefined);
    await prisma.$transaction([
      prisma.payment.update({ where: { id: p.id }, data: { status: "expired" } }),
      ...(p.renewalId ? [prisma.renewal.update({ where: { id: p.renewalId }, data: { status: "expired" } })] : []),
    ]);
  }

  const renewal = await prisma.renewal.create({
    data: {
      orderId: order.id,
      serverId: server.id,
      userId: user.id,
      durationId: option.duration.id,
      durationDays: option.duration.days,
      currency,
      amount: option.price.amount,
      previousExpiry: server.expiresAt,
    },
  });

  const t = translator();
  const provider = getPaymentProvider();
  let session: Awaited<ReturnType<typeof provider.createCheckout>>;
  try {
    session = await provider.createCheckout({
      orderId: order.id,
      reference: order.reference,
      renewalId: renewal.id,
      amount: option.price.amount,
      currency,
      customerEmail: user.email,
      productName: t("payment.renewalName", { name: server.hostname, duration: t("common.durationDays", { days: option.duration.days }) }),
      productDescription: t("payment.renewalDescription", {
        offer: order.offer ? localize(order.offer.name) : t("order.custom"),
        city: localize(order.location.city),
        reference: order.reference,
      }),
      successUrl: appUrl(`/espace/rdp/${order.reference}?renouvellement=retour`),
      cancelUrl: appUrl(`${page}?annule=1`),
      expiresAt: new Date(Date.now() + SESSION_MINUTES * 60_000),
      idempotencyKey: `renewal_${renewal.id}`,
    });
  } catch (error) {
    console.error("[renewals] checkout creation failed:", error);
    await prisma.renewal.update({ where: { id: renewal.id }, data: { status: "expired" } });
    back("paiement");
    return;
  }

  await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        orderId: order.id,
        renewalId: renewal.id,
        provider: provider.name,
        providerRef: session.sessionId,
        amount: option.price.amount,
        currency,
        checkoutUrl: session.url,
        expiresAt: session.expiresAt,
      },
    });
    await recordOrderEvent(tx, {
      orderId: order.id,
      serverId: server.id,
      type: "renewal.checkout_created",
      actor: { type: "customer", id: user.id },
      data: { renewalId: renewal.id, paymentId: payment.id, days: option.duration.days, amount: option.price.amount, currency },
    });
  });

  redirect(session.url);
}
