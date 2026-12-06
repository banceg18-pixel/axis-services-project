import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminLink } from "@/components/admin/Buttons";
import { PlanForm } from "@/components/admin/forms/PlanForm";
import { localize } from "@/domain/localized";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plan fournisseur" };

export default async function PlanEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [plan, providers, locations] = await Promise.all([
    id === "new" ? null : prisma.providerPlan.findUnique({ where: { id } }),
    prisma.provider.findMany({ orderBy: { code: "asc" } }),
    prisma.location.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (id !== "new" && !plan) notFound();
  return (
    <>
      <PageHeader
        title={plan ? `Plan ${plan.planCode}` : "Nouveau plan"}
        description={plan?.isExample ? "Plan d'exemple : vérifiez les coûts, puis enregistrez pour le marquer comme réel." : undefined}
        actions={<AdminLink href="/admin/catalog/plans">Retour aux plans</AdminLink>}
      />
      <PlanForm
        providers={providers.map((p) => ({ value: p.code, label: p.name }))}
        locations={locations.map((l) => ({ value: l.id, label: `${localize(l.city)} (${l.countryCode})` }))}
        plan={
          plan
            ? {
                id: plan.id,
                providerCode: plan.providerCode,
                planCode: plan.planCode,
                regionCode: plan.regionCode,
                locationId: plan.locationId,
                vcpu: plan.vcpu,
                ramGb: plan.ramGb,
                diskGb: plan.diskGb,
                billingUnit: plan.billingUnit,
                costCurrency: plan.costCurrency,
                planCost: Number(plan.planCost),
                windowsLicenseCost: Number(plan.windowsLicenseCost),
                locationFee: Number(plan.locationFee),
                windowsVersions: plan.windowsVersions,
                available: plan.available,
                active: plan.active,
              }
            : null
        }
      />
    </>
  );
}
