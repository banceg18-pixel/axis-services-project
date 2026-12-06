import { PageHeader } from "@/components/admin/AdminShell";
import { DurationRowForm } from "@/components/admin/forms/InlineForms";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Durées" };

export default async function DurationsPage() {
  const durations = await prisma.duration.findMany({ orderBy: { days: "asc" } });
  return (
    <>
      <PageHeader
        title="Durées"
        description="Durées de location proposées. La remise s'applique au prix calculé avec le coefficient, sans jamais descendre sous la marge minimale. Les durées de moins de 30 jours ne sont proposées que dans les villes servies par un fournisseur facturé à l'heure."
      />
      <section aria-label="Durées existantes" className="border-[0.5px] border-line bg-white">
        {durations.map((d) => (
          <DurationRowForm
            key={`${d.id}-${d.updatedAt.getTime()}`}
            duration={{ id: d.id, days: d.days, discountPercent: Number(d.discountPercent), active: d.active, sortOrder: d.sortOrder }}
          />
        ))}
      </section>
      <section aria-labelledby="new-duration" className="flex flex-col gap-3">
        <h2 id="new-duration" className="type-title text-ink">
          Ajouter une durée
        </h2>
        <div className="border-[0.5px] border-line bg-white">
          <DurationRowForm key={durations.length} duration={null} />
        </div>
      </section>
    </>
  );
}
