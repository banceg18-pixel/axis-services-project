import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { AbuseDecisionForm, NewAbuseReportForm } from "@/components/admin/forms/AbuseForms";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Abus" };

/** Handled items stay visible for a day. */
const lastDay = () => new Date(Date.now() - 86_400_000);
const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });
const SOURCES: Record<string, string> = { email: "E-mail abuse@", form: "Formulaire public", provider: "Fournisseur" };
const STATUS = { open: { label: "À traiter", tone: "danger" }, actioned: { label: "RDP suspendu", tone: "success" }, dismissed: { label: "Classé", tone: "neutral" } } as const;

/** Abuse reports with the RDP they concern; immediate suspension (docs/RDPFLEX_SPEC.md §9 and §12). */
export default async function AbusePage({ searchParams }: { searchParams: Promise<{ tous?: string }> }) {
  const { tous } = await searchParams;
  const reports = await prisma.abuseReport.findMany({
    // Default view: open reports, plus those handled in the last 24 hours (the admin sees the outcome).
    where: tous ? {} : { OR: [{ status: "open" }, { updatedAt: { gte: lastDay() } }] },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { server: { select: { hostname: true, status: true, ipv4: true, order: { select: { reference: true } }, user: { select: { id: true, email: true } } } } },
  });

  return (
    <>
      <PageHeader
        title="Abus"
        description="Signalements reçus (formulaire public /signaler-un-abus, e-mails abuse@ saisis ici, fournisseurs). Chaque nouveau signalement est aussi envoyé par e-mail aux admins."
        actions={
          <Link href={tous ? "/admin/abuse" : "/admin/abuse?tous=1"} className="type-caption-regular text-navy underline underline-offset-2">
            {tous ? "Signalements à traiter" : "Tous les signalements"}
          </Link>
        }
      />
      {reports.length === 0 ? (
        <p className="type-body border-[0.5px] border-line bg-white p-6 text-subtle">Aucun signalement {tous ? "" : "à traiter"}.</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {reports.map((r) => {
            const status = STATUS[r.status as keyof typeof STATUS] ?? STATUS.open;
            return (
              <li key={r.id} className="grid gap-5 border-[0.5px] border-line bg-white p-5 md:grid-cols-[1fr_340px]">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                    <span className="type-caption text-subtle">
                      {dateFormat.format(r.createdAt)} · {SOURCES[r.source] ?? r.source}
                      {r.reporterEmail ? ` · ${r.reporterEmail}` : ""}
                    </span>
                  </div>
                  <p className="type-body whitespace-pre-line text-ink">{r.description}</p>
                  <p className="type-caption text-subtle">
                    IP signalée : <span className="font-mono">{r.reportedIp ?? "—"}</span>
                    {r.server ? (
                      <>
                        {" "}
                        · RDP {r.server.hostname} ·{" "}
                        <Link href={`/admin/orders/${r.server.order.reference}`} className="text-navy underline underline-offset-2">
                          {r.server.order.reference}
                        </Link>{" "}
                        ·{" "}
                        <Link href={`/admin/customers/${r.server.user.id}`} className="text-navy underline underline-offset-2">
                          {r.server.user.email}
                        </Link>{" "}
                        · serveur {r.server.status === "ready" ? "en service" : r.server.status}
                      </>
                    ) : (
                      " · aucun RDP actif avec cette adresse"
                    )}
                  </p>
                </div>
                {r.status === "open" && <AbuseDecisionForm reportId={r.id} canSuspend={r.server?.status === "ready"} />}
              </li>
            );
          })}
        </ul>
      )}
      <NewAbuseReportForm />
    </>
  );
}
