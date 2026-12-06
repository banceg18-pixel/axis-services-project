import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { RenewalForm } from "@/components/account/RenewalForm";
import { Notice } from "@/components/ui/Notice";
import { canRenew } from "@/domain/customer-status";
import { CURRENCIES, formatMoney, isCurrency } from "@/domain/money";
import { customerOrder } from "@/server/account/queries";
import { currentTime } from "@/server/clock";
import { renewalOptions } from "@/server/renewals/pricing";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ reference: string }> }): Promise<Metadata> {
  const { reference } = await params;
  const t = await getTranslations("space.renew");
  return { title: t("metaTitle", { name: reference }), robots: { index: false } };
}

const ERRORS = ["statut", "email", "compte", "litige", "duree", "paiement", "trop"] as const;
const longDate = (d: Date) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(d);

/** Renewal: pick a duration, see the new end date and price, pay on the hosted page. */
export default async function RenewPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ devise?: string; erreur?: string; annule?: string }>;
}) {
  const { reference } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/espace/rdp/${reference}/renouveler`);
  const order = await customerOrder(user.id, reference);
  if (!order) notFound();
  const server = order.servers[0];
  if (!server?.expiresAt || !canRenew(order.status, order.payments.length > 0)) redirect(`/espace/rdp/${reference}`);

  const t = await getTranslations("space.renew");
  const currency = isCurrency(sp.devise ?? "") ? (sp.devise as "EUR" | "USD") : isCurrency(order.currency) ? order.currency : "EUR";
  const [options, now] = await Promise.all([renewalOptions(order, server, currency), currentTime()]);
  const suspended = order.status === "suspended";
  const base = server.expiresAt.getTime() > now.getTime() ? server.expiresAt : now;
  const error = ERRORS.find((e) => e === sp.erreur);

  return (
    <>
      <div className="flex flex-col gap-3">
        <Link href={`/espace/rdp/${reference}`} className="type-caption-regular text-navy underline underline-offset-2">
          ← {server.hostname}
        </Link>
        <h1 className="type-heading break-all text-ink">{t("title", { name: server.hostname })}</h1>
        <p className="type-body max-w-[640px] text-subtle">{t("intro", { suspended: suspended ? "true" : "false" })}</p>
        <p className="type-body text-ink">{t("current", { date: longDate(server.expiresAt) })}</p>
      </div>

      {error && <Notice tone="danger">{t(`errors.${error}`)}</Notice>}
      {sp.annule && <Notice tone="info">{t("cancelled")}</Notice>}

      <div className="flex flex-wrap items-center gap-3">
        <span className="type-caption text-subtle">{t("currency")}</span>
        {CURRENCIES.map((c) => (
          <Link
            key={c}
            href={`/espace/rdp/${reference}/renouveler?devise=${c}`}
            aria-current={c === currency ? "true" : undefined}
            className={c === currency ? "type-label bg-night px-3 py-1.5 text-white" : "type-label border-[0.5px] border-line bg-white px-3 py-1.5 text-ink"}
          >
            {c}
          </Link>
        ))}
      </div>

      <RenewalForm
        reference={reference}
        currency={currency}
        options={options.map((o) => ({
          id: o.duration.id,
          days: o.duration.days,
          amount: formatMoney(o.price.amount, currency),
          newEnd: longDate(new Date(base.getTime() + o.duration.days * 86_400_000)),
        }))}
      />
    </>
  );
}
