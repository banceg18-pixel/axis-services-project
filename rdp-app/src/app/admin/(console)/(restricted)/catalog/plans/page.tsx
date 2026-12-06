import Link from "next/link";
import type { Prisma, ProviderCode } from "@prisma/client";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminLink, ToggleForm, adminButton } from "@/components/admin/Buttons";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { localize } from "@/domain/localized";
import { prisma } from "@/lib/db";
import { togglePlanAction } from "@/server/admin/catalog-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plans fournisseurs" };

const PROVIDERS: ProviderCode[] = ["vultr", "contabo", "ovh"];
const money = (value: Prisma.Decimal, currency: string) => `${Number(value).toLocaleString("fr-FR", { maximumFractionDigits: 4 })} ${currency}`;

export default async function PlansPage({ searchParams }: { searchParams: Promise<{ saved?: string; provider?: string; location?: string }> }) {
  const { saved, provider, location } = await searchParams;
  const providerFilter = PROVIDERS.includes(provider as ProviderCode) ? (provider as ProviderCode) : undefined;
  const [plans, locations] = await Promise.all([
    prisma.providerPlan.findMany({
      where: { providerCode: providerFilter, locationId: location || undefined },
      include: { location: true },
      orderBy: [{ providerCode: "asc" }, { location: { sortOrder: "asc" } }, { vcpu: "asc" }],
    }),
    prisma.location.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const examples = plans.filter((p) => p.isExample).length;

  return (
    <>
      <PageHeader
        title="Plans fournisseurs"
        description="Plans achetés chez les fournisseurs, avec leurs coûts par unité de facturation. Ces données ne sont jamais visibles par les clients."
        actions={<AdminLink href="/admin/catalog/plans/new" variant="primary">Nouveau plan</AdminLink>}
      />
      {saved && <Notice tone="success">Plan enregistré.</Notice>}
      {examples > 0 && (
        <Notice tone="warning" title={`${examples} plans d'exemple`}>
          Coûts saisis sans le dossier fournisseur réel. Enregistrer un plan le marque comme vérifié.
        </Notice>
      )}

      <form className="flex flex-wrap items-end gap-3" method="get">
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Fournisseur</span>
          <select name="provider" defaultValue={providerFilter ?? ""} className="type-body border-[0.5px] border-line bg-white px-3 py-2">
            <option value="">Tous</option>
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Ville</span>
          <select name="location" defaultValue={location ?? ""} className="type-body border-[0.5px] border-line bg-white px-3 py-2">
            <option value="">Toutes</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {localize(l.city)}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={adminButton.secondary}>
          Filtrer
        </button>
      </form>

      <Table caption="Plans fournisseurs">
        <thead>
          <tr>
            <Th>Fournisseur</Th>
            <Th>Ville / région</Th>
            <Th>Plan</Th>
            <Th>Ressources</Th>
            <Th className="text-right">Coût / unité</Th>
            <Th>Facturation</Th>
            <Th>État</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {plans.length === 0 && <EmptyRow colSpan={8}>Aucun plan pour ces filtres.</EmptyRow>}
          {plans.map((p) => (
            <tr key={p.id}>
              <Td>{p.providerCode}</Td>
              <Td>
                <span className="flex flex-col">
                  <span>{localize(p.location.city)}</span>
                  <span className="type-caption text-subtle">{p.regionCode}</span>
                </span>
              </Td>
              <Td className="font-mono text-[12px]">{p.planCode}</Td>
              <Td className="whitespace-nowrap">
                {p.vcpu} vCPU · {p.ramGb} Go · {p.diskGb} Go
              </Td>
              <Td className="text-right whitespace-nowrap tabular-nums">
                <span className="flex flex-col items-end">
                  <span>{money(p.planCost, p.costCurrency)}</span>
                  <span className="type-caption text-subtle">
                    + licence {money(p.windowsLicenseCost, p.costCurrency)}
                    {Number(p.locationFee) > 0 && ` + frais ${money(p.locationFee, p.costCurrency)}`}
                  </span>
                </span>
              </Td>
              <Td>{p.billingUnit === "hourly" ? "À l'heure" : "Au mois"}</Td>
              <Td>
                <span className="flex flex-wrap gap-1">
                  {p.active ? <StatusBadge tone="success">Actif</StatusBadge> : <StatusBadge>Inactif</StatusBadge>}
                  {!p.available && <StatusBadge tone="danger">Indisponible</StatusBadge>}
                  {p.isExample && <StatusBadge tone="warning">Exemple</StatusBadge>}
                </span>
              </Td>
              <Td>
                <div className="flex items-center justify-end gap-4">
                  <Link href={`/admin/catalog/plans/${p.id}`} className={adminButton.quiet}>
                    Modifier
                  </Link>
                  <ToggleForm action={togglePlanAction} hidden={{ id: p.id }} label={p.active ? "Désactiver" : "Activer"} />
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
