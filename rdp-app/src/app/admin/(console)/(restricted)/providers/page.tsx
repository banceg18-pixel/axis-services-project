import { PageHeader } from "@/components/admin/AdminShell";
import { ToggleForm } from "@/components/admin/Buttons";
import { Table, Td, Th } from "@/components/admin/Table";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { toggleProviderAction } from "@/server/admin/catalog-actions";
import { providerAutomation } from "@/server/infra";

export const dynamic = "force-dynamic";
export const metadata = { title: "Fournisseurs" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });

/** Delivery attempts over the last 30 days: failure rate per provider. */
async function attemptStats() {
  const since = new Date(Date.now() - 30 * 86_400_000);
  const rows = await prisma.server.groupBy({ by: ["providerCode", "status"], where: { createdAt: { gte: since } }, _count: true });
  const stats = new Map<string, { total: number; failed: number }>();
  for (const row of rows) {
    const s = stats.get(row.providerCode) ?? { total: 0, failed: 0 };
    s.total += row._count;
    if (row.status === "failed") s.failed += row._count;
    stats.set(row.providerCode, s);
  }
  return stats;
}

export default async function ProvidersPage() {
  const [providers, stats] = await Promise.all([
    prisma.provider.findMany({ orderBy: { code: "asc" }, include: { _count: { select: { plans: { where: { active: true } } } } } }),
    attemptStats(),
  ]);
  const mode = env().PROVIDERS_MODE;
  return (
    <>
      <PageHeader
        title="Fournisseurs"
        description="Un fournisseur désactivé n'est plus jamais sélectionné, ni pour les prix ni pour les livraisons. Le worker vérifie les API et les soldes tous les quarts d'heure."
      />
      {mode === "mock" ? (
        <Notice tone="info">Mode simulation (PROVIDERS_MODE=mock) : aucun appel réel, soldes fictifs. Réglages dans Tests → Simulation.</Notice>
      ) : (
        <Notice tone="warning">Mode réel (PROVIDERS_MODE=live) : chaque livraison crée un serveur facturé chez le fournisseur choisi.</Notice>
      )}
      <Table caption="Fournisseurs">
        <thead>
          <tr>
            <Th>Fournisseur</Th>
            <Th>Facturation</Th>
            <Th>Livraison</Th>
            <Th>API</Th>
            <Th className="text-right">Solde</Th>
            <Th className="text-right">Plans actifs</Th>
            <Th className="text-right">Délai moyen</Th>
            <Th className="text-right">Échecs (30 j)</Th>
            <Th>État</Th>
            <Th className="text-right">Action</Th>
          </tr>
        </thead>
        <tbody>
          {providers.map((p) => {
            const automation = providerAutomation(p.code);
            const s = stats.get(p.code);
            return (
              <tr key={p.code}>
                <Td>{p.name}</Td>
                <Td>{p.billingUnit === "hourly" ? "À l'heure" : "Au mois"}</Td>
                <Td>
                  {!automation.configured ? (
                    <StatusBadge tone="warning">Non configuré</StatusBadge>
                  ) : automation.automatic ? (
                    <StatusBadge tone="success">Automatique</StatusBadge>
                  ) : (
                    <StatusBadge tone="neutral">Manuelle</StatusBadge>
                  )}
                </Td>
                <Td>
                  <span className="flex flex-col items-start gap-1">
                    {p.apiStatus === "ok" ? (
                      <StatusBadge tone="success">Répond</StatusBadge>
                    ) : p.apiStatus === "error" ? (
                      <StatusBadge tone="danger">Erreur</StatusBadge>
                    ) : (
                      <StatusBadge tone="neutral">Pas encore vérifiée</StatusBadge>
                    )}
                    {p.apiError && <span className="type-caption max-w-[220px] text-danger-fg">{p.apiError}</span>}
                    {p.apiCheckedAt && <span className="type-caption text-subtle">{dateFormat.format(p.apiCheckedAt)}</span>}
                  </span>
                </Td>
                <Td className="text-right tabular-nums">{p.balance !== null ? `${Number(p.balance).toFixed(2)} ${p.balanceCurrency ?? ""}` : "—"}</Td>
                <Td className="text-right tabular-nums">{p._count.plans}</Td>
                <Td className="text-right tabular-nums">{p.avgDeliveryMinutes ? `${p.avgDeliveryMinutes} min` : "—"}</Td>
                <Td className="text-right tabular-nums">{s ? `${s.failed} / ${s.total}` : "—"}</Td>
                <Td>{p.enabled ? <StatusBadge tone="success">Activé</StatusBadge> : <StatusBadge tone="danger">Désactivé</StatusBadge>}</Td>
                <Td>
                  <div className="flex justify-end">
                    <ToggleForm action={toggleProviderAction} hidden={{ code: p.code }} label={p.enabled ? "Désactiver" : "Activer"} />
                  </div>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
      <p className="type-caption max-w-[760px] text-subtle">
        Livraison « Manuelle » : le fournisseur n&apos;offre pas d&apos;API pour imposer ou lire le mot de passe Windows ; il n&apos;est jamais choisi automatiquement
        (voir docs/PROVIDERS.md). Les plans de ce fournisseur restent utilisables pour les commandes livrées à la main.
      </p>
    </>
  );
}
