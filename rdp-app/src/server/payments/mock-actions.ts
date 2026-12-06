"use server";

import { notFound, redirect } from "next/navigation";
import type { PaymentEvent } from "@/domain/payment-events";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { getCurrentUser } from "@/server/session";
import { processPaymentEvent } from "./events";
import { randomId } from "./mock";

// Outcomes of the simulated payment page (PAYMENTS_MODE=mock only). Each
// scenario produces the events Stripe would send, processed exactly like
// Stripe webhooks.

const SCENARIOS = ["card_success", "card_declined", "crypto_success", "crypto_failed", "cancel", "expire"] as const;
type Scenario = (typeof SCENARIOS)[number];

export async function simulatePaymentAction(form: FormData): Promise<void> {
  if (env().PAYMENTS_MODE !== "mock") notFound();
  const sessionId = String(form.get("sessionId") ?? "");
  const scenario = String(form.get("scenario") ?? "") as Scenario;
  if (!SCENARIOS.includes(scenario)) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/connexion?callbackUrl=${encodeURIComponent(`/paiement-simule/${sessionId}`)}`);
  const payment = await prisma.payment.findUnique({
    where: { provider_providerRef: { provider: "mock", providerRef: sessionId } },
    include: { order: { select: { id: true, reference: true, userId: true } } },
  });
  if (!payment?.order || payment.order.userId !== user.id) notFound();
  const reference = payment.order.reference;
  // A renewal comes back to the RDP page, an order to its summary.
  const returnTo = (outcome: "annule" | "retour") =>
    payment.renewalId
      ? outcome === "annule"
        ? `/espace/rdp/${reference}/renouveler?annule=1`
        : `/espace/rdp/${reference}?renouvellement=retour`
      : `/commande/${reference}?paiement=${outcome}`;

  if (scenario === "cancel") redirect(returnTo("annule"));
  const open = payment.status === "pending" && (!payment.expiresAt || payment.expiresAt.getTime() > Date.now());
  if (!open) redirect(`/paiement-simule/${sessionId}`);
  if (scenario === "card_declined") redirect(`/paiement-simule/${sessionId}?refus=1`);
  if (scenario.startsWith("crypto") && payment.currency !== "USD") redirect(`/paiement-simule/${sessionId}`);

  const checkout = {
    sessionId,
    orderId: payment.order.id,
    paymentIntentId: randomId("mock_pi"),
    amount: payment.amount,
    currency: payment.currency.toLowerCase(),
  };
  const events: PaymentEvent[] =
    scenario === "card_success"
      ? [{ kind: "checkout.completed", id: randomId("mock_evt"), ...checkout, method: "card", paid: true }]
      : scenario === "crypto_success"
        ? [
            { kind: "checkout.completed", id: randomId("mock_evt"), ...checkout, method: "crypto", paid: false },
            { kind: "checkout.async_succeeded", id: randomId("mock_evt"), ...checkout, method: "crypto" },
          ]
        : scenario === "crypto_failed"
          ? [
              { kind: "checkout.completed", id: randomId("mock_evt"), ...checkout, method: "crypto", paid: false },
              { kind: "checkout.async_failed", id: randomId("mock_evt"), sessionId, orderId: payment.order.id, reason: "simulated_crypto_failure" },
            ]
          : [{ kind: "checkout.expired", id: randomId("mock_evt"), sessionId, orderId: payment.order.id }];

  for (const event of events) await processPaymentEvent("mock", event, { simulated: true, scenario });
  redirect(returnTo(scenario === "expire" ? "annule" : "retour"));
}
