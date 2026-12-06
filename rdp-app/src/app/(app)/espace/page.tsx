import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Countdown } from "@/components/account/Countdown";
import { VerifyEmailNotice } from "@/components/auth/AccountActions";
import { Button } from "@/components/ui/Button";
import { LoopVideo } from "@/components/ui/LoopVideo";
import { Flag } from "@/components/ui/Flag";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CUSTOMER_TONE, customerStatus, isCurrentRdp } from "@/domain/customer-status";
import { localize } from "@/domain/localized";
import { formatMoney, isCurrency } from "@/domain/money";
import { customerOrders } from "@/server/account/queries";
import { currentTime } from "@/server/clock";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("space.dashboard");
  return { title: t("metaTitle"), robots: { index: false } };
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
const linkClass = "type-caption-regular text-navy underline underline-offset-2 hover:text-badge";

/** Dashboard: current RDPs with their countdown, orders to finish, ended RDPs. */
export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ verified?: string }> }) {
  const user = await requireUser("/espace");
  const [t, tspace, ta, ts, tc, orders, now] = await Promise.all([
    getTranslations("space.dashboard"),
    getTranslations("space"),
    getTranslations("account"),
    getTranslations("space.status"),
    getTranslations("common"),
    customerOrders(user.id),
    currentTime(),
  ]);
  const { verified } = await searchParams;

  const current = orders.filter((o) => isCurrentRdp(o.status));
  const pending = orders.filter((o) => o.status === "quoted" || o.status === "awaiting_payment").slice(0, 5);
  const ended = orders.filter((o) => ["deleted", "failed", "refunded"].includes(o.status)).slice(0, 10);

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="type-heading text-ink">{t("title")}</h1>
        <p className="type-body text-subtle">{t("greeting", { name: user.name })}</p>
      </header>

      {verified === "1" && user.emailVerified && <Notice tone="success">{ta("verified")}</Notice>}
      {!user.emailVerified && <VerifyEmailNotice email={user.email} callbackURL="/espace?verified=1" />}

      {current.length === 0 ? (
        <section className="grid items-center gap-8 border-[0.5px] border-line bg-white p-8 md:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col items-start gap-4">
            <h2 className="type-title text-ink">{t("emptyTitle")}</h2>
            <p className="type-body max-w-[520px] text-subtle">{t("emptyBody")}</p>
            <Button href="/commander" variant="primary" size="small">
              {tspace("newOrder")}
            </Button>
          </div>
          <div className="relative w-full">
            <LoopVideo name="space" label={t("videoLabel")} sizes="(min-width: 810px) 560px, 100vw" />
            <span aria-hidden className="pointer-events-none absolute inset-0 border-[0.5px] border-line" />
          </div>
        </section>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2" aria-label={t("title")}>
          {current.map((order) => {
            const status = customerStatus(order.status);
            const server = order.servers[0];
            const expiresAt = order.expiresAt ?? server?.expiresAt ?? null;
            return (
              <li key={order.id} className="flex flex-col gap-4 border-[0.5px] border-line bg-white p-6" data-testid="rdp-card">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="type-title truncate text-ink">{server?.hostname ?? order.serverName ?? order.reference}</span>
                    {(server?.hostname ?? order.serverName ?? order.reference) !== order.reference && <span className="type-label text-subtle">{order.reference}</span>}
                  </div>
                  <StatusBadge tone={CUSTOMER_TONE[status]}>{ts(status)}</StatusBadge>
                </div>
                <dl className="type-body flex flex-col gap-1 text-ink">
                  <div className="flex items-center gap-2">
                    <Flag countryCode={order.location.countryCode} />
                    <dd>{localize(order.location.city)}</dd>
                  </div>
                  <dd className="text-muted">
                    {order.vcpu} vCPU · {order.ramGb} Go · {order.diskGb} Go · Windows Server {order.windowsVersion}
                  </dd>
                  {expiresAt && (
                    <dd className="text-muted">
                      {t("expires", { date: dateFormat.format(expiresAt) })} · <Countdown expiresAt={expiresAt.toISOString()} nowMs={now.getTime()} />
                    </dd>
                  )}
                </dl>
                <div className="mt-auto flex flex-wrap gap-x-5 gap-y-2">
                  {status === "delivering" ? (
                    <Link href={`/commande/${order.reference}`} className={linkClass}>
                      {t("track")}
                    </Link>
                  ) : (
                    <>
                      <Link href={`/espace/rdp/${order.reference}`} className={linkClass}>
                        {t("open")}
                      </Link>
                      {order.payments.length === 0 && (
                        <Link href={`/espace/rdp/${order.reference}/renouveler`} className={linkClass}>
                          {t("renew")}
                        </Link>
                      )}
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {pending.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="type-title text-ink">{t("pendingTitle")}</h2>
            <p className="type-body text-subtle">{t("pendingBody")}</p>
          </div>
          <ul className="flex flex-col border-[0.5px] border-line bg-white">
            {pending.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 border-t-[0.5px] border-line px-5 py-4 first:border-t-0">
                <span className="type-body text-ink">
                  {order.reference} · {localize(order.location.city)} · {tc("durationDays", { days: order.durationDays })}
                </span>
                <span className="flex items-center gap-4">
                  <span className="type-body text-ink tabular-nums">{formatMoney(order.amount, isCurrency(order.currency) ? order.currency : "EUR")}</span>
                  <Link href={`/commande/${order.reference}`} className={linkClass}>
                    {t("resume")}
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ended.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="type-title text-ink">{t("endedTitle")}</h2>
          <ul className="flex flex-col border-[0.5px] border-line bg-white">
            {ended.map((order) => {
              const status = customerStatus(order.status);
              return (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 border-t-[0.5px] border-line px-5 py-4 first:border-t-0">
                  <span className="type-body text-ink">
                    {order.servers[0]?.hostname ?? order.reference} · {localize(order.location.city)}
                  </span>
                  <span className="flex items-center gap-4">
                    <span className="type-caption text-subtle">{t("ended", { date: dateFormat.format(order.updatedAt) })}</span>
                    <StatusBadge tone={CUSTOMER_TONE[status]}>{ts(status)}</StatusBadge>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
