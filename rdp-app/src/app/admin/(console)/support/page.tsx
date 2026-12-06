import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { ToggleForm } from "@/components/admin/Buttons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { prisma } from "@/lib/db";
import { supportStatusAction } from "@/server/admin/operations-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Support" };

/** Handled items stay visible for a day. */
const lastDay = () => new Date(Date.now() - 86_400_000);
const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });

/** Messages sent from the customer space. The answer goes by email (reply-to = customer). */
export default async function SupportRequestsPage({ searchParams }: { searchParams: Promise<{ tous?: string }> }) {
  const { tous } = await searchParams;
  const requests = await prisma.supportRequest.findMany({
    where: tous ? {} : { OR: [{ status: "open" }, { updatedAt: { gte: lastDay() } }] },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { id: true, name: true, email: true } }, order: { select: { reference: true } } },
  });
  return (
    <>
      <PageHeader
        title="Support"
        description="Demandes envoyées depuis l'espace client. Chacune arrive aussi par e-mail aux admins : répondre à cet e-mail répond au client."
        actions={
          <Link href={tous ? "/admin/support" : "/admin/support?tous=1"} className="type-caption-regular text-navy underline underline-offset-2">
            {tous ? "Demandes en cours" : "Toutes les demandes"}
          </Link>
        }
      />
      {requests.length === 0 ? (
        <p className="type-body border-[0.5px] border-line bg-white p-6 text-subtle">Aucune demande {tous ? "" : "en cours"}.</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {requests.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 border-[0.5px] border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="type-body-15 text-ink">{r.subject}</span>
                  <span className="type-caption text-subtle">
                    {dateFormat.format(r.createdAt)} ·{" "}
                    <Link href={`/admin/customers/${r.user.id}`} className="text-navy underline underline-offset-2">
                      {r.user.name} ({r.user.email})
                    </Link>
                    {r.order && (
                      <>
                        {" "}
                        ·{" "}
                        <Link href={`/admin/orders/${r.order.reference}`} className="text-navy underline underline-offset-2">
                          {r.order.reference}
                        </Link>
                      </>
                    )}
                  </span>
                </div>
                <StatusBadge tone={r.status === "open" ? "info" : "neutral"}>{r.status === "open" ? "En cours" : "Traitée"}</StatusBadge>
              </div>
              <p className="type-body whitespace-pre-line text-muted">{r.message}</p>
              <div className="flex flex-wrap gap-5">
                <a href={`mailto:${r.user.email}?subject=${encodeURIComponent(`Re: ${r.subject}`)}`} className="type-caption-regular text-navy underline underline-offset-2">
                  Répondre par e-mail
                </a>
                <ToggleForm action={supportStatusAction} hidden={{ id: r.id, status: r.status === "open" ? "closed" : "open" }} label={r.status === "open" ? "Marquer comme traitée" : "Rouvrir"} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
