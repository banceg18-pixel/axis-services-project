import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { Notice } from "@/components/ui/Notice";
import { localize } from "@/domain/localized";
import { formatMoney, isCurrency } from "@/domain/money";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { simulatePaymentAction } from "@/server/payments/mock-actions";
import { requireUser } from "@/server/session";

// Simulated hosted payment page (PAYMENTS_MODE=mock): stands in for Stripe
// Checkout until the Stripe keys are available. Test-only texts.

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Paiement simulé — RDPFlex", robots: { index: false } };

/** The simulated page accepts payments until the session expires. */
function isOpen(payment: { status: string; expiresAt: Date | null }): boolean {
  return payment.status === "pending" && (!payment.expiresAt || payment.expiresAt.getTime() > Date.now());
}

const button =
  "type-button flex w-full cursor-pointer items-center justify-center px-6 py-3 text-[12px] transition-colors disabled:cursor-not-allowed disabled:opacity-50";

function Scenario({ sessionId, scenario, label, primary, disabled }: { sessionId: string; scenario: string; label: string; primary?: boolean; disabled?: boolean }) {
  return (
    <form action={simulatePaymentAction}>
      <input type="hidden" name="sessionId" value={sessionId} />
      <input type="hidden" name="scenario" value={scenario} />
      <button
        type="submit"
        disabled={disabled}
        className={`${button} ${primary ? "bg-night text-white hover:bg-ink-90" : "border-[0.5px] border-line bg-white text-ink hover:bg-surface-2"}`}
      >
        {label}
      </button>
    </form>
  );
}

export default async function SimulatedCheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ session: string }>;
  searchParams: Promise<{ refus?: string }>;
}) {
  if (env().PAYMENTS_MODE !== "mock") notFound();
  const { session } = await params;
  const { refus } = await searchParams;
  const user = await requireUser(`/paiement-simule/${session}`);
  const payment = await prisma.payment.findUnique({
    where: { provider_providerRef: { provider: "mock", providerRef: session } },
    include: { order: { include: { location: true, offer: { select: { name: true } } } }, renewal: { select: { durationDays: true } } },
  });
  if (!payment?.order || payment.order.userId !== user.id) notFound();

  const order = payment.order;
  const currency = isCurrency(payment.currency) ? payment.currency : "EUR";
  const amount = formatMoney(payment.amount, currency);
  const open = isOpen(payment);
  const usd = currency === "USD";

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-surface-2 px-4 py-10">
      <div className="flex w-full max-w-[880px] flex-col gap-6">
        <div className="bg-warning-bg px-4 py-2 text-center">
          <p className="type-label text-warning-fg">Mode test · paiement simulé · aucun débit réel</p>
        </div>
        <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
          <section className="flex flex-col gap-4 p-2">
            <Logo href={`/commande/${order.reference}`} />
            <p className="type-body text-subtle">
              {payment.renewal ? "Renouvellement de la commande" : "Commande"} {order.reference}
            </p>
            <p className="type-display text-ink">{amount}</p>
            <p className="type-body text-muted">
              Serveur RDP Windows · {order.offer ? localize(order.offer.name) : "Configuration libre"} · {order.vcpu} vCPU · {order.ramGb} Go ·{" "}
              {order.diskGb} Go · {localize(order.location.city)} · {payment.renewal ? `prolongation de ${payment.renewal.durationDays}` : order.durationDays} jours
            </p>
          </section>
          <section className="flex flex-col gap-5 border-[0.5px] border-line bg-white p-6">
            {!open ? (
              <Notice tone="warning" title="Cette page de paiement n'est plus active">
                Revenez à votre commande pour relancer le paiement.
              </Notice>
            ) : (
              <>
                {refus && <Notice tone="danger">Votre carte a été refusée (simulation). Essayez un autre moyen de paiement.</Notice>}
                <div className="flex flex-col gap-3">
                  <h2 className="type-title text-ink">Carte bancaire</h2>
                  <Scenario sessionId={session} scenario="card_success" label={`Payer ${amount}`} primary />
                  <Scenario sessionId={session} scenario="card_declined" label="Simuler un refus de carte" />
                </div>
                <div className="flex flex-col gap-3 border-t-[0.5px] border-line pt-5">
                  <h2 className="type-title text-ink">USDC (stablecoin)</h2>
                  {!usd && <p className="type-caption text-subtle">Disponible uniquement pour un paiement en dollars (USD).</p>}
                  <Scenario sessionId={session} scenario="crypto_success" label="Payer en USDC (confirmé)" disabled={!usd} />
                  <Scenario sessionId={session} scenario="crypto_failed" label="Simuler un échec du paiement USDC" disabled={!usd} />
                </div>
                <div className="flex flex-col gap-3 border-t-[0.5px] border-line pt-5">
                  <Scenario sessionId={session} scenario="expire" label="Simuler l'expiration de la page" />
                </div>
              </>
            )}
            <Scenario sessionId={session} scenario="cancel" label="Annuler et revenir à la commande" />
          </section>
        </div>
      </div>
    </div>
  );
}
