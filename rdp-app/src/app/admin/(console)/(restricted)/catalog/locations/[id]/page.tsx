import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminLink } from "@/components/admin/Buttons";
import { LocationForm } from "@/components/admin/forms/LocationForm";
import { localizedTextSchema } from "@/domain/localized";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ville" };

export default async function LocationEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const location = id === "new" ? null : await prisma.location.findUnique({ where: { id } });
  if (id !== "new" && !location) notFound();
  const city = location ? (localizedTextSchema.safeParse(location.city).data ?? { fr: "" }) : null;
  return (
    <>
      <PageHeader
        title={city ? `Ville ${city.fr}` : "Nouvelle ville"}
        actions={<AdminLink href="/admin/catalog/locations">Retour aux villes</AdminLink>}
      />
      <LocationForm
        location={
          location && city
            ? {
                id: location.id,
                slug: location.slug,
                countryCode: location.countryCode,
                city,
                latitude: location.latitude ? Number(location.latitude) : null,
                longitude: location.longitude ? Number(location.longitude) : null,
                active: location.active,
                sortOrder: location.sortOrder,
              }
            : null
        }
      />
    </>
  );
}
