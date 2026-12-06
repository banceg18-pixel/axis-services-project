import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { StatTile } from "@/components/admin/StatTile";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { localize } from "@/domain/localized";
import { formatMoney, formatPercent } from "@/domain/money";
import { prisma } from "@/lib/db";
import { loadPricingContext, priceGrid } from "@/server/catalog";
import { dashboardMetrics } from "@/server/admin/metrics";
import { currentTime } from "@/server/clock";

export const dynamic = "force-dynamic";
// The layout's title template only applies to child segments: full title here.
export const metadata = { title: "Tableau de bord — Back-office RDPFlex" };

export default async function AdminDashboardPage() {
  const now = await currentTime();
  const [ctx, examplePlans, exampleSettings, exampleFx] = await Promise.all([
    loadPricingContext(),
    prisma.providerPlan.count({ where: { isExample: true } }),
    prisma.setting.count({ where: { isExample: true } }),
    prisma.fxRate.count({ where: { isExample: true } }),
  ]);

  const rows = priceGrid(ctx, { currencies: ["EUR", "USD"] });
  const priced = rows.filter((r) => r.quote);
  const alerts = priced
    .filter((r) => r.quote!.price.belowAlert)
    .sort((a, b) => a.quote!.price.marginPercent - b.quote!.price.marginPercent);
  const activePlans = ctx.plans.filter((p) => p.active && p.available).length;
  const enabledProviders = ctx.providers.filter((p) => p.enabled).length;
  const hasExampleData = examplePlans + exampleSettings + exampleFx > 0;
  const m = await dashboardMetrics(now, ctx.fx);
  const eur = (minor: number) => formatMoney(minor, "EUR");
  const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description={`Activité, alertes et catalogue. Montants en euros, nets des remboursements (USD convertis au taux du catalogue). Worker : ${m.heartbeatAt ? `vu le ${dateFormat.format(m.heartbeatAt)}` : "jamais vu"}.`}
      />

      {m.alerts.length > 0 && (
        <section aria-labelledby="ops-alerts" className="flex flex-col gap-3">
          <h2 id="ops-alerts" className="type-title text-ink">
            À traiter
          </h2>
          <ul className="flex flex-col border-[0.5px] border-line bg-white">
            {m.alerts.map((a) => (
              <li key={a.title} className="border-t-[0.5px] border-line first:border-t-0">
                <Link href={a.href} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-surface-2">
                  <span className="flex items-center gap-3">
                    <StatusBadge tone={a.tone}>{a.tone === "danger" ? "Urgent" : a.tone === "warning" ? "À surveiller" : "Info"}</StatusBadge>
                    <span className="type-body text-ink">{a.title}</span>
                  </span>
                  <span className="type-caption text-subtle">{a.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Activité" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatTile label="RDP actifs" value={m.activeRdps} detail={`${m.suspendedRdps} suspendu(s) · ${m.deliveringOrders} en livraison`} href="/admin/servers" />
        <StatTile label="Commandes payées aujourd'hui" value={m.ordersToday} detail={`${m.ordersMonth} ce mois-ci`} href="/admin/orders" />
        <StatTile label="Chiffre d'affaires du mois" value={eur(m.revenueMonth)} detail={`${eur(m.revenueToday)} aujourd'hui`} />
        <StatTile label="Marge brute estimée du mois" value={eur(m.marginMonth)} detail={`${m.failedMonth} échec(s) de livraison ce mois-ci`} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-3">
          <h2 className="type-title text-ink">Expirations des 7 prochains jours</h2>
          <Table caption="RDP qui expirent dans les 7 jours">
            <thead>
              <tr>
                <Th>RDP</Th>
                <Th>Client</Th>
                <Th>Fin de location</Th>
              </tr>
            </thead>
            <tbody>
              {m.expiring.length === 0 && <EmptyRow colSpan={3}>Aucune expiration dans les 7 jours.</EmptyRow>}
              {m.expiring.map((o) => (
                <tr key={o.reference}>
                  <Td>
                    <Link href={`/admin/orders/${o.reference}`} className="text-navy underline underline-offset-2">
                      {o.servers[0]?.hostname ?? o.reference}
                    </Link>
                  </Td>
                  <Td className="break-all">{o.user.email}</Td>
                  <Td className="whitespace-nowrap tabular-nums">{o.expiresAt ? dateFormat.format(o.expiresAt) : "—"}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="type-title text-ink">Soldes fournisseurs</h2>
          <Table caption="Soldes des comptes fournisseurs">
            <thead>
              <tr>
                <Th>Fournisseur</Th>
                <Th className="text-right">Solde</Th>
              </tr>
            </thead>
            <tbody>
              {m.providers.map((p) => (
                <tr key={p.code}>
                  <Td>
                    <Link href="/admin/providers" className="underline-offset-2 hover:underline">
                      {p.name}
                    </Link>
                  </Td>
                  <Td className="text-right tabular-nums">{p.balance !== null ? `${Number(p.balance).toFixed(2)} ${p.balanceCurrency ?? ""}` : "—"}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </section>

      {hasExampleData && (
        <Notice tone="warning" title="Données d'exemple en place">
          <p>
            Saisis sans le dossier de coûts réel :{" "}
            {[
              examplePlans > 0 && `${examplePlans} plans fournisseurs`,
              exampleSettings > 0 && `${exampleSettings} paramètres de prix`,
              exampleFx > 0 && "le taux de change",
            ]
              .filter(Boolean)
              .join(", ")}
            . Chaque élément est considéré comme réel dès qu&apos;un admin l&apos;enregistre.
          </p>
        </Notice>
      )}

      <h2 className="type-title text-ink">Catalogue</h2>
      <section aria-label="Catalogue" className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatTile label="Offres actives" value={ctx.offers.filter((o) => o.active).length} href="/admin/catalog/offers" />
        <StatTile label="Villes actives" value={ctx.locations.filter((l) => l.active).length} href="/admin/catalog/locations" />
        <StatTile label="Plans fournisseurs actifs" value={activePlans} detail={`sur ${ctx.plans.length}`} href="/admin/catalog/plans" />
        <StatTile label="Fournisseurs activés" value={enabledProviders} detail={`sur ${ctx.providers.length}`} href="/admin/providers" />
      </section>

      <section aria-labelledby="alerts-title" className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-4">
          <h2 id="alerts-title" className="type-title text-ink">
            Marges sous le seuil d&apos;alerte
          </h2>
          <span className="type-caption text-subtle">
            Seuil : {ctx.settings["pricing.marginAlertPercent"]} % · {alerts.length} prix sur {priced.length}
          </span>
        </div>
        <Table caption="Prix dont la marge estimée est sous le seuil d'alerte">
          <thead>
            <tr>
              <Th>Offre</Th>
              <Th>Ville</Th>
              <Th>Durée</Th>
              <Th className="text-right">Prix</Th>
              <Th className="text-right">Marge</Th>
              <Th>État</Th>
            </tr>
          </thead>
          <tbody>
            {alerts.length === 0 ? (
              <EmptyRow colSpan={6}>Aucune marge sous le seuil.</EmptyRow>
            ) : (
              alerts.slice(0, 15).map((r) => {
                const p = r.quote!.price;
                return (
                  <tr key={`${r.offer.id}-${r.location.id}-${r.duration.id}-${r.currency}`}>
                    <Td>{localize(r.offer.name)}</Td>
                    <Td>{localize(r.location.city)}</Td>
                    <Td>{r.duration.days} j</Td>
                    <Td className="text-right tabular-nums">{formatMoney(p.amount, r.currency)}</Td>
                    <Td className="text-right tabular-nums">
                      {formatMoney(p.margin, r.currency)} ({formatPercent(p.marginPercent)})
                    </Td>
                    <Td>
                      <StatusBadge tone={p.margin < 0 ? "danger" : "warning"}>{p.margin < 0 ? "Vente à perte" : "Marge faible"}</StatusBadge>
                    </Td>
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
        {alerts.length > 15 && (
          <Link href="/admin/catalog/prices" className="type-caption self-end text-navy underline underline-offset-2">
            Voir les {alerts.length} prix concernés
          </Link>
        )}
      </section>
    </>
  );
}
