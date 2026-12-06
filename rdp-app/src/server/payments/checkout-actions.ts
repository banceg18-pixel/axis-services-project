"use server";

import { redirect } from "next/navigation";
import { localize } from "@/domain/localized";
import { PAID_STATUSES } from "@/domain/order-state";
import { prisma } from "@/lib/db";
import { appUrl } from "@/lib/env";
import { translator } from "@/i18n/translator";
import { loadPricingContext } from "@/server/catalog";
import { recordOrderEvent, transitionOrder } from "@/server/order-state";
import { getCurrentUser } from "@/server/session";
import { hit, LIMITS } from "@/server/rate-limit";
import { getPaymentProvider } from "./index";

// Step 6: opens the hosted payment page for an order's frozen quote.
// Every precondition is checked here, on the server (the button state in
// the browser is only a convenience).

/** Stripe requires a checkout session to stay open at least 30 minutes. */
const SESSION_MINUTES = 35;

export async function startCheckoutAction(form: FormData): Promise<void> {
  const reference = String(form.get("reference") ?? "");
  const back: (error?: string) => never = (error) => redirect(`/commande/${reference}${error ? `?erreur=${error}` : ""}`);
  const user = await getCurrentUser();
  if (!user) redirect(`/connexion?callbackUrl=${encodeURIComponent(`/commande/${reference}`)}`);

  const order = await prisma.order.findFirst({
    where: { reference, userId: user.id },
    include: {
      quote: true,
      location: true,
      offer: { select: { name: true } },
      payments: { where: { status: "pending" }, orderBy: { createdAt: "desc" }, take: 1 },
      user: { select: { createdAt: true, blockedAt: true } },
    },
  });
  if (!order) redirect("/espace");
  if (!(await hit(LIMITS.checkout, user.id))) back("trop");

  // A payment page is already open: resume it, or close it if it expired.
  if (order.status === "awaiting_payment") {
    const open = order.payments[0];
    if (open?.checkoutUrl && open.expiresAt && open.expiresAt.getTime() > Date.now() + 60_000) redirect(open.checkoutUrl);
    if (open) await getPaymentProvider(open.provider).expireCheckout(open.providerRef);
    await prisma.$transaction(async (tx) => {
      if (open) await tx.payment.update({ where: { id: open.id }, data: { status: "expired" } });
      await transitionOrder(tx, {
        orderId: order.id,
        from: "awaiting_payment",
        to: "quoted",
        actor: { type: "customer", id: user.id },
        message: "Payment page expired; new attempt",
      });
    });
    order.status = "quoted";
  }

  if (order.status !== "quoted") back();
  if (!user.emailVerified) back("email");
  if (order.user.blockedAt) back("compte");
  if (!order.quote || order.quote.expiresAt.getTime() <= Date.now()) back("devis");

  const ctx = await loadPricingContext();
  if (ctx.settings["site.maintenance"]) back("maintenance");
  const { maxActiveServers, accountAgeDays } = ctx.settings["abuse.newAccount"];
  if ((Date.now() - order.user.createdAt.getTime()) / 86_400_000 < accountAgeDays) {
    const active = await prisma.order.count({ where: { userId: user.id, status: { in: [...PAID_STATUSES] } } });
    if (active >= maxActiveServers) back("limite");
  }

  const t = translator();
  const provider = getPaymentProvider();
  const expiresAt = new Date(Date.now() + SESSION_MINUTES * 60_000);
  const attempt = await prisma.payment.count({ where: { orderId: order.id } });

  let session: Awaited<ReturnType<typeof provider.createCheckout>>;
  try {
    session = await provider.createCheckout({
      orderId: order.id,
      reference: order.reference,
      amount: order.amount,
      currency: order.currency,
      customerEmail: user.email,
      productName: t("payment.productName", {
        resources: t("order.resources", { vcpu: order.vcpu, ram: order.ramGb, disk: order.diskGb }),
        duration: t("common.durationDays", { days: order.durationDays }),
      }),
      productDescription: t("payment.productDescription", {
        offer: order.offer ? localize(order.offer.name) : t("order.custom"),
        city: localize(order.location.city),
        version: order.windowsVersion,
        reference: order.reference,
      }),
      successUrl: appUrl(`/commande/${order.reference}?paiement=retour`),
      cancelUrl: appUrl(`/commande/${order.reference}?paiement=annule`),
      expiresAt,
      idempotencyKey: `checkout_${order.id}_${order.quote.id}_${attempt}`,
    });
  } catch (error) {
    console.error("[payments] checkout creation failed:", error);
    back("paiement");
    return;
  }

  await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.create({
      data: {
        orderId: order.id,
        provider: provider.name,
        providerRef: session.sessionId,
        amount: order.amount,
        currency: order.currency,
        checkoutUrl: session.url,
        expiresAt: session.expiresAt,
      },
    });
    await transitionOrder(tx, {
      orderId: order.id,
      from: "quoted",
      to: "awaiting_payment",
      actor: { type: "customer", id: user.id },
      data: { paymentId: payment.id, provider: provider.name },
    });
    await recordOrderEvent(tx, {
      orderId: order.id,
      type: "payment.checkout_created",
      actor: { type: "customer", id: user.id },
      data: { paymentId: payment.id, provider: provider.name, expiresAt: session.expiresAt.toISOString() },
    });
  });

  redirect(session.url);
}
