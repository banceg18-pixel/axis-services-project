import Link from "next/link";
import type { Prisma, ServerStatus } from "@prisma/client";
import { PageHeader } from "@/components/admin/AdminShell";
import { adminButton } from "@/components/admin/Buttons";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { daysLeft } from "@/domain/lifecycle";
import { localize } from "@/domain/localized";
import { prisma } from "@/lib/db";
import { currentTime } from "@/server/clock";

export const dynamic = "force-dynamic";
export const metadata = { title: "RDP" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });
const STATUS: Record<string, { label: string; tone: "neutral" | "success" | "warning" | "danger" | "info" }> = {
  creating: { label: "Création", tone: "info" },
  configuring: { label: "Configuration", tone: "info" },
  verifying: { label: "Vérification", tone: "info" },
  ready: { label: "Prêt", tone: "success" },
  suspended: { label: "Suspendu", tone: "warning" },
  deleted: { label: "Supprimé", tone: "neutral" },
  failed: { label: "Échec", tone: "danger" },
};
const VIEWS: Record<string, { label: string; where: Prisma.ServerWhereInput }> = {
  live: { label: "En service", where: { status: { in: ["ready", "suspended"] } } },
  delivering: { label: "En livraison", where: { status: { in: ["creating", "configuring", "verifying"] } } },
  expiring: { label: "Expirent sous 7 jours", where: { status: "ready" } },
  ended: { label: "Supprimés", where: { status: "deleted" } },
  failed: { label: "Tentatives échouées", where: { status: "failed" } },
};
const fieldClass = "type-body border-[0.5px] border-line bg-white px-3 py-2";

/** Every server, whatever its order status (docs/RDPFLEX_SPEC.md §9); actions are on the order page. */
export default async function ServersPage({ searchParams }: { searchParams: Promise<{ vue?: string; fournisseur?: string; q?: string }> }) {
  const sp = await searchParams;
  const view = sp.vue && sp.vue in VIEWS ? sp.vue : "live";
  const now = await currentTime();
  const provider = sp.fournisseur === "vultr" || sp.fournisseur === "contabo" || sp.fournisseur === "ovh" ? sp.fournisseur : undefined;
  const q = sp.q?.trim().slice(0, 100);
  const where: Prisma.ServerWhereInput = {
    ...VIEWS[view].where,
    ...(view === "expiring" ? { expiresAt: { lte: new Date(now.getTime() + 7 * 86_400_000) } } : {}),
    ...(provider ? { providerCode: provider } : {}),
    ...(q
      ? {
          OR: [
            { hostname: { contains: q, mode: "insensitive" } },
            { ipv4: { contains: q } },
            { order: { reference: { contains: q.toUpperCase() } } },
            { user: { email: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };
  const servers = await prisma.server.findMany({
    where,
    orderBy: view === "expiring" ? { expiresAt: "asc" } : { createdAt: "desc" },
    take: 200,
    include: { order: { select: { reference: true } }, user: { select: { id: true, email: true } }, location: true, providerPlan: { select: { planCode: true } } },
  });

  return (
    <>
      <PageHeader title="RDP" description="Serveurs livrés ou en cours, avec leur fournisseur. Prolonger, suspendre, réactiver, redémarrer ou supprimer : depuis la fiche commande." />
      <form method="get" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Vue</span>
          <select name="vue" defaultValue={view} className={fieldClass}>
            {Object.entries(VIEWS).map(([key, v]) => (
              <option key={key} value={key}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Fournisseur</span>
          <select name="fournisseur" defaultValue={provider ?? ""} className={fieldClass}>
            <option value="">Tous</option>
            <option value="vultr">Vultr</option>
            <option value="contabo">Contabo</option>
            <option value="ovh">OVHcloud</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Recherche</span>
          <input type="search" name="q" defaultValue={q} placeholder="Nom, IP, référence, e-mail" className={fieldClass} />
        </label>
        <button type="submit" className={adminButton.primary}>
          Afficher
        </button>
      </form>
      <Table caption="RDP">
        <thead>
          <tr>
            <Th>RDP</Th>
            <Th>Client</Th>
            <Th>Ville</Th>
            <Th>Fournisseur · plan</Th>
            <Th>Configuration</Th>
            <Th>Statut</Th>
            <Th>Adresse</Th>
            <Th>Fin de location</Th>
          </tr>
        </thead>
        <tbody>
          {servers.length === 0 && <EmptyRow colSpan={8}>Aucun serveur.</EmptyRow>}
          {servers.map((s) => (
            <tr key={s.id}>
              <Td>
                <span className="flex flex-col">
                  <span>{s.hostname}</span>
                  <Link href={`/admin/orders/${s.order.reference}`} className="font-mono text-[12px] text-navy underline underline-offset-2">
                    {s.order.reference}
                  </Link>
                </span>
              </Td>
              <Td className="break-all">
                <Link href={`/admin/customers/${s.user.id}`} className="underline underline-offset-2">
                  {s.user.email}
                </Link>
              </Td>
              <Td>{localize(s.location.city)}</Td>
              <Td>
                <span className="flex flex-col">
                  <span>{s.providerCode}</span>
                  <span className="font-mono text-[12px] text-subtle">
                    {s.providerPlan.planCode} · {s.regionCode}
                  </span>
                </span>
              </Td>
              <Td className="whitespace-nowrap">
                {s.vcpu} vCPU · {s.ramGb} Go · {s.diskGb} Go
              </Td>
              <Td>
                <StatusBadge tone={STATUS[s.status]?.tone ?? "neutral"}>{STATUS[s.status]?.label ?? (s.status as ServerStatus)}</StatusBadge>
              </Td>
              <Td className="font-mono text-[12px]">{s.ipv4 ?? "—"}</Td>
              <Td className="whitespace-nowrap tabular-nums">
                {s.expiresAt ? (
                  <span className="flex flex-col">
                    <span>{dateFormat.format(s.expiresAt)}</span>
                    {s.status === "ready" && <span className="type-caption text-subtle">{daysLeft(s.expiresAt, now)} j restants</span>}
                  </span>
                ) : (
                  "—"
                )}
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
