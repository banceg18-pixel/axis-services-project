import { PageHeader } from "@/components/admin/AdminShell";
import { FxRateForm } from "@/components/admin/forms/InlineForms";
import { Notice } from "@/components/ui/Notice";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Taux de change" };

export default async function FxPage() {
  const rate = await prisma.fxRate.findUnique({ where: { base_quote: { base: "EUR", quote: "USD" } } });
  return (
    <>
      <PageHeader
        title="Taux de change"
        description="Sert à convertir les coûts fournisseurs (en USD ou en EUR) dans la devise de vente. Le taux inverse est déduit automatiquement."
      />
      {rate?.isExample && <Notice tone="warning">Taux d&apos;exemple : vérifiez-le et enregistrez-le.</Notice>}
      <div className="flex flex-col gap-3 border-[0.5px] border-line bg-white p-6">
        <FxRateForm key={rate ? Number(rate.rate) : 0} rate={rate ? Number(rate.rate) : 1.09} />
        {rate && (
          <p className="type-caption text-subtle">
            Dernière mise à jour : {new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" }).format(rate.updatedAt)}
          </p>
        )}
      </div>
    </>
  );
}
