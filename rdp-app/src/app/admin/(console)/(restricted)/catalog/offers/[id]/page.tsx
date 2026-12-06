import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminLink } from "@/components/admin/Buttons";
import { OfferForm } from "@/components/admin/forms/OfferForm";
import { localizedTextSchema } from "@/domain/localized";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Offre" };

const text = (value: unknown) => localizedTextSchema.safeParse(value).data ?? { fr: "" };

export default async function OfferEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const offer = id === "new" ? null : await prisma.offer.findUnique({ where: { id } });
  if (id !== "new" && !offer) notFound();
  return (
    <>
      <PageHeader
        title={offer ? `Offre ${text(offer.name).fr}` : "Nouvelle offre"}
        actions={<AdminLink href="/admin/catalog/offers">Retour aux offres</AdminLink>}
      />
      <OfferForm
        offer={
          offer
            ? {
                id: offer.id,
                slug: offer.slug,
                name: text(offer.name),
                description: text(offer.description),
                badge: offer.badge ? text(offer.badge) : null,
                minVcpu: offer.minVcpu,
                minRamGb: offer.minRamGb,
                minDiskGb: offer.minDiskGb,
                highlighted: offer.highlighted,
                active: offer.active,
                sortOrder: offer.sortOrder,
              }
            : null
        }
      />
    </>
  );
}
