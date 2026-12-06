import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { VerifyEmailNotice } from "@/components/auth/AccountActions";
import { AutoRefresh } from "@/components/funnel/AutoRefresh";
import { QuoteCountdown } from "@/components/funnel/QuoteCountdown";
import { Stepper } from "@/components/funnel/Stepper";
import { SiteShell } from "@/components/layout/SiteShell";
import { Flag } from "@/components/ui/Flag";
import { Notice } from "@/components/ui/Notice";
import { DeliveryTracker } from "@/components/order/DeliveryTracker";
import { FUNNEL_STEPS, funnelHref } from "@/domain/funnel";
import { localize } from "@/domain/localized";
import { CURRENCIES, formatMoney, isCurrency } from "@/domain/money";
import { type OrderStatus } from "@/domain/order-state";
import { DELIVERY_STEPS, deliveryStepIndex, IN_FLIGHT_STATUSES } from "@/domain/provisioning";
import { prisma } from "@/lib/db";
import { orderFunnelState } from "@/server/funnel";
import { startCheckoutAction } from "@/server/payments/checkout-actions";
import { requoteAction } from "@/server/quotes";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("order");
  return { title: t("metaTitle"), robots: { index: false } };
}

const ERRORS = ["email", "devis", "maintenance", "limite", "paiement", "compte", "trop"] as const;

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-t-[0.5px] border-line py-3 first:border-t-0 md:flex-row md:items-start md:justify-between md:gap-6">
      <dt className="type-body text-subtle">{label}</dt>
      <dd className="type-body text-ink md:text-right">{children}</dd>
    </div>
  );
}

const payButton =
  "type-button flex w-full cursor-pointer items-center justify-center bg-night px-8 py-3.5 text-white transition-colors hover:bg-ink-90 disabled:cursor-not-allowed disabled:opacity-60";

/** The customer's order with its quote and latest payment. */
async function loadOrder(reference: string, userId: string) {
  const order = await prisma.order.findFirst({
    where: { reference, userId },
    include: {
      quote: true,
      location: true,
      offer: { select: { slug: true, name: true } },
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
      servers: { orderBy: { attempt: "desc" }, take: 1, include: { location: true } },
    },
  });
  if (!order) return null;
  const now = Date.now();
  return {
    order,
    payment: order.payments[0] ?? null,
    expired: !order.quote || order.quote.expiresAt.getTime() <= now,
    endsOn: new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(now + order.durationDays * 86_400_000)),
  };
}

/** Steps 5 to 7: frozen quote, payment, then delivery (detailed tracking in phase 4). */
export default async function OrderSummaryPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ indisponible?: string; paiement?: string; erreur?: string }>;
}) {
  const { reference } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/commande/${reference}`);
  const [t, tf, tc] = await Promise.all([getTranslations("order"), getTranslations("funnel"), getTranslations("common")]);

  const loaded = await loadOrder(reference, user.id);
  if (!loaded) notFound();
  const { order, payment, expired, endsOn } = loaded;

  const state = orderFunnelState(order);
  const currency = isCurrency(order.currency) ? order.currency : "EUR";
  const status = order.status as OrderStatus;
  const quoted = status === "quoted";
  const awaiting = status === "awaiting_payment";
  const inDelivery = IN_FLIGHT_STATUSES.includes(status);
  const server = order.servers[0] ?? null;
  const deliveryIndex = deliveryStepIndex(status) ?? 0;
  const longDate = (d: Date) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" }).format(d);
  const error = ERRORS.find((e) => e === sp.erreur);
  const amount = formatMoney(order.amount, currency);

  const stepper = [
    ...FUNNEL_STEPS.map((step) => ({ key: step, label: tf(`steps.${step}`), href: quoted ? funnelHref(state, { step }) : undefined })),
    { key: "recap", label: tf("steps.recap") },
    { key: "paiement", label: tf("steps.paiement") },
    { key: "livraison", label: tf("steps.livraison") },
  ];
  const current = quoted ? 4 : awaiting ? 5 : 6;

  return (
    <SiteShell hideCta>
      {awaiting && <AutoRefresh />}
      {inDelivery && <AutoRefresh intervalMs={4000} maxSeconds={3600} />}
      <div className="w-full px-4 pt-[120px] pb-24 md:px-8">
        <div className="mx-auto flex w-full max-w-[860px] flex-col gap-8">
          <header className="flex flex-col gap-2">
            <h1 className="type-heading text-ink">{t("title")}</h1>
            <p className="type-label text-subtle">{t("reference", { reference: order.reference })}</p>
          </header>
          <Stepper items={stepper} current={current} label={tf("stepper")} />

          {sp.indisponible && <Notice tone="danger">{t("unavailable")}</Notice>}
          {error && <Notice tone="danger">{t(`errors.${error}`)}</Notice>}
          {sp.paiement === "annule" && quoted && <Notice tone="info">{t("cancelled")}</Notice>}

          {awaiting && (
            <Notice tone="info" title={t("awaitingTitle")}>
              <p>
                {payment?.method === "crypto" ? t("cryptoPending") : sp.paiement === "retour" ? t("confirming") : t("awaitingBody")}
              </p>
              {payment?.method !== "crypto" && (
                <form action={startCheckoutAction} className="mt-2">
                  <input type="hidden" name="reference" value={order.reference} />
                  <button type="submit" className="cursor-pointer underline underline-offset-2">
                    {t("resume")}
                  </button>
                </form>
              )}
            </Notice>
          )}
          {inDelivery && (
            <section className="flex flex-col gap-5 border-[0.5px] border-line bg-white p-6" aria-live="polite">
              <div className="flex flex-col gap-1">
                <h2 className="type-title text-ink">{t("tracker.title")}</h2>
                <p className="type-body text-subtle">{t("tracker.body")}</p>
              </div>
              <DeliveryTracker
                label={t("tracker.label")}
                current={deliveryIndex}
                steps={DELIVERY_STEPS.map((step) => ({
                  key: step,
                  label: t(`tracker.${step}`),
                  hint: step === "creating" || step === "configuring" || step === "verifying" ? t(`tracker.${step}Hint`) : undefined,
                }))}
              />
              {server && server.attempt > 1 && (
                <p className="type-caption text-subtle">
                  {server.locationId === order.locationId
                    ? t("tracker.retrySameCity", { city: localize(order.location.city) })
                    : t("tracker.retryOtherCity", { city: localize(order.location.city), other: localize(server.location.city) })}
                </p>
              )}
            </section>
          )}
          {status === "active" && server?.status === "ready" && (
            <Notice tone="success" title={t("ready.title")}>
              <p>{t("ready.body")}</p>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                <dt>{t("ready.address")}</dt>
                <dd className="font-mono" data-testid="server-ip">
                  {server.ipv4}
                </dd>
                <dt>{t("ready.username")}</dt>
                <dd className="font-mono">{server.username}</dd>
              </dl>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                <Link href={`/espace/rdp/${order.reference}`} className="underline underline-offset-2">
                  {t("ready.open")}
                </Link>
                <Link href="/guide" className="underline underline-offset-2">
                  {t("ready.guide")}
                </Link>
              </p>
            </Notice>
          )}
          {status === "failed" && (
            <Notice tone="danger" title={t("failedTitle")}>
              {t("failedBody")}
            </Notice>
          )}
          {status === "suspended" && (
            <Notice tone="warning" title={t("suspendedTitle")}>
              {t("suspendedBody")}
            </Notice>
          )}
          {status === "deleted" && <Notice tone="info" title={t("deletedTitle")}>{t("deletedBody")}</Notice>}
          {status === "refunded" && (
            <Notice tone="info" title={t("refundedTitle")}>
              {t("refundedBody")}
            </Notice>
          )}

          <section className="flex flex-col border-[0.5px] border-line bg-surface p-6">
            <dl className="flex flex-col">
              <Row label={t("configuration")}>
                <span className="flex flex-col gap-1 md:items-end">
                  <span>{order.offer ? t("offer", { name: localize(order.offer.name) }) : t("custom")}</span>
                  <span>{t("resources", { vcpu: order.vcpu, ram: order.ramGb, disk: order.diskGb })}</span>
                  <span>{t("windows", { version: order.windowsVersion })}</span>
                  <span className="type-caption text-subtle">{t("minimumNote")}</span>
                </span>
              </Row>
              <Row label={t("city")}>
                <Flag countryCode={order.location.countryCode} className="mr-1.5" />
                {localize(order.location.city)}
              </Row>
              <Row label={t("duration")}>{tc("durationDays", { days: order.durationDays })}</Row>
              {order.expiresAt ? (
                <Row label={t("expiresOn")}>{longDate(order.expiresAt)}</Row>
              ) : (
                <Row label={t("endsOn")}>{t("endsOnValue", { date: endsOn })}</Row>
              )}
              <Row label={t("serverName")}>{order.serverName ?? (server?.status === "ready" || server?.status === "suspended" ? server.hostname : t("serverNameDefault"))}</Row>
              {order.paidAt && (
                <Row label={t("payment")}>
                  {t("paidOn", {
                    date: new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" }).format(order.paidAt),
                    method: t(`methods.${order.paymentMethod === "card" || order.paymentMethod === "crypto" ? order.paymentMethod : "other"}`),
                  })}
                </Row>
              )}
            </dl>
            <div className="mt-2 flex items-end justify-between gap-4 border-t-[0.5px] border-line pt-4">
              <span className="type-body text-subtle">{order.paidAt ? t("totalPaid") : t("total")}</span>
              <span className="type-heading text-ink" data-testid="order-total">
                {amount}
              </span>
            </div>
            {!order.paidAt && <p className="type-caption mt-3 text-subtle">{t("delivery")}</p>}
          </section>

          {quoted && (
            <section className="flex flex-col gap-4">
              {expired ? (
                <Notice tone="warning" title={t("expired")}>
                  <form action={requoteAction} className="mt-2">
                    <input type="hidden" name="reference" value={order.reference} />
                    <input type="hidden" name="currency" value={currency} />
                    <button type="submit" className="cursor-pointer underline underline-offset-2">
                      {t("refresh")}
                    </button>
                  </form>
                </Notice>
              ) : (
                order.quote && <QuoteCountdown expiresAt={order.quote.expiresAt.toISOString()} />
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {CURRENCIES.filter((c) => c !== currency).map((c) => (
                  <form key={c} action={requoteAction}>
                    <input type="hidden" name="reference" value={order.reference} />
                    <input type="hidden" name="currency" value={c} />
                    <button type="submit" className="type-caption-regular cursor-pointer text-navy underline underline-offset-2">
                      {t("switchCurrency", { currency: c })}
                    </button>
                  </form>
                ))}
                <span className="type-caption text-subtle">{t("currencyNote")}</span>
              </div>

              {!user.emailVerified && <VerifyEmailNotice email={user.email} callbackURL={`/commande/${order.reference}`} />}

              <form action={startCheckoutAction}>
                <input type="hidden" name="reference" value={order.reference} />
                <button type="submit" disabled={!user.emailVerified || expired} aria-describedby={!user.emailVerified ? "pay-locked" : undefined} className={payButton}>
                  {t("pay", { amount })}
                </button>
              </form>
              {!user.emailVerified && (
                <p id="pay-locked" className="type-caption text-center text-subtle">
                  {t("payLocked")}
                </p>
              )}
            </section>
          )}

          <div className="flex flex-col items-center gap-3 md:flex-row md:justify-between">
            {quoted && (
              <Link href={funnelHref(state, { step: "configuration" })} className="type-caption-regular text-navy underline underline-offset-2">
                {t("modify")}
              </Link>
            )}
            <Link href="/espace" className="type-caption-regular text-navy underline underline-offset-2">
              {t("mySpace")}
            </Link>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
