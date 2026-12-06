import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatMoney, isCurrency } from "@/domain/money";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("space.orders");
  return { title: t("metaTitle"), robots: { index: false } };
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Europe/Paris" });
const TONE = { pending: "info", succeeded: "success", failed: "danger", expired: "neutral", refunded: "neutral", partially_refunded: "warning", disputed: "danger" } as const;
const WITH_RECEIPT = ["succeeded", "refunded", "partially_refunded", "disputed"];

/** Every payment of the customer, with its PDF receipt. */
export default async function OrdersPage() {
  const user = await requireUser("/espace/commandes");
  const t = await getTranslations("space.orders");
  const payments = await prisma.payment.findMany({
    where: { order: { userId: user.id }, status: { not: "expired" } },
    include: { order: { select: { reference: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="type-heading text-ink">{t("title")}</h1>
        <p className="type-body text-subtle">{t("intro")}</p>
      </header>
      {payments.length === 0 ? (
        <p className="type-body border-[0.5px] border-line bg-white p-6 text-subtle">{t("empty")}</p>
      ) : (
        <div className="overflow-x-auto border-[0.5px] border-line bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <caption className="sr-only">{t("title")}</caption>
            <thead>
              <tr className="border-b-[0.5px] border-line bg-surface">
                {[t("date"), t("object"), t("amount"), t("status"), t("receipt")].map((h, i) => (
                  <th key={h} scope="col" className={`type-caption-regular px-4 py-3 text-subtle ${i === 2 ? "text-right" : ""}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => {
                const currency = isCurrency(p.currency) ? p.currency : "EUR";
                const reference = p.order?.reference ?? "";
                return (
                  <tr key={p.id} className="border-t-[0.5px] border-line first:border-t-0">
                    <td className="type-body px-4 py-3 whitespace-nowrap text-ink tabular-nums">{dateFormat.format(p.createdAt)}</td>
                    <td className="type-body px-4 py-3 text-ink">
                      <Link href={p.renewalId ? `/espace/rdp/${reference}` : `/commande/${reference}`} className="underline underline-offset-2">
                        {p.renewalId ? t("renewal", { reference }) : t("order", { reference })}
                      </Link>
                    </td>
                    <td className="type-body px-4 py-3 text-right whitespace-nowrap text-ink tabular-nums">{formatMoney(p.amount, currency)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge tone={TONE[p.status]}>{t(`paymentStatus.${p.status}`)}</StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      {WITH_RECEIPT.includes(p.status) ? (
                        <a href={`/espace/recus/${p.id}`} className="type-caption-regular text-navy underline underline-offset-2" download>
                          {t("download")}
                        </a>
                      ) : (
                        <span className="type-caption text-subtle">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
