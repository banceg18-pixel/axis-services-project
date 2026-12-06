import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { SupportForm } from "@/components/account/AccountForms";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { localize } from "@/domain/localized";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("space.support");
  return { title: t("metaTitle"), robots: { index: false } };
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Paris" });

/** Contact form, optionally about one RDP, and the latest messages sent. */
export default async function SupportPage({ searchParams }: { searchParams: Promise<{ rdp?: string }> }) {
  const user = await requireUser("/espace/support");
  const t = await getTranslations("space.support");
  const { rdp } = await searchParams;
  const [orders, requests] = await Promise.all([
    prisma.order.findMany({
      where: { userId: user.id, status: { in: ["paid", "provisioning", "configuring", "verifying", "active", "suspended", "deleted", "failed", "refunded"] } },
      select: { reference: true, location: true, servers: { where: { status: { in: ["ready", "suspended", "deleted"] } }, select: { hostname: true }, take: 1 } },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.supportRequest.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5, include: { order: { select: { reference: true } } } }),
  ]);
  const servers = orders.map((o) => ({ reference: o.reference, label: `${o.servers[0]?.hostname ?? o.reference} · ${localize(o.location.city)}` }));

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="type-heading text-ink">{t("title")}</h1>
        <p className="type-body max-w-[640px] text-subtle">{t("intro")}</p>
      </header>
      <div className="grid gap-6 md:grid-cols-[1fr_280px]">
        <section className="border-[0.5px] border-line bg-white p-6">
          <SupportForm servers={servers} defaultReference={servers.some((s) => s.reference === rdp) ? rdp : undefined} />
        </section>
        <aside className="flex flex-col gap-3 self-start border-[0.5px] border-line bg-surface p-6">
          <p className="type-body text-ink">{t("guideHint")}</p>
          <Link href="/guide" className="type-caption-regular text-navy underline underline-offset-2">
            {t("guide")}
          </Link>
        </aside>
      </div>
      {requests.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="type-title text-ink">{t("history")}</h2>
          <ul className="flex flex-col border-[0.5px] border-line bg-white">
            {requests.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 border-t-[0.5px] border-line px-5 py-4 first:border-t-0">
                <span className="type-body text-ink">
                  {r.subject}
                  {r.order && <span className="text-subtle"> · {r.order.reference}</span>}
                </span>
                <span className="flex items-center gap-3">
                  <span className="type-caption text-subtle">{dateFormat.format(r.createdAt)}</span>
                  <StatusBadge tone={r.status === "open" ? "info" : "neutral"}>{r.status === "open" ? t("open") : t("closed")}</StatusBadge>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
