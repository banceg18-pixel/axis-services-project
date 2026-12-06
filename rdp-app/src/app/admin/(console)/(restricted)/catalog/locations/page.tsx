import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminLink, ToggleForm, adminButton } from "@/components/admin/Buttons";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { countryName, localize } from "@/domain/localized";
import { prisma } from "@/lib/db";
import { Flag } from "@/components/ui/Flag";
import { toggleLocationAction } from "@/server/admin/catalog-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Villes" };

export default async function LocationsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const locations = await prisma.location.findMany({
    orderBy: { sortOrder: "asc" },
    include: { plans: { select: { providerCode: true, active: true, billingUnit: true } } },
  });
  return (
    <>
      <PageHeader
        title="Villes"
        description="Villes proposées aux clients (ville réelle du centre de données). Une ville sans fournisseur à l'heure ne propose pas les durées de moins de 30 jours."
        actions={<AdminLink href="/admin/catalog/locations/new" variant="primary">Nouvelle ville</AdminLink>}
      />
      {saved && <Notice tone="success">Ville enregistrée.</Notice>}
      <Table caption="Villes">
        <thead>
          <tr>
            <Th>Ville</Th>
            <Th>Pays</Th>
            <Th>Fournisseurs (interne)</Th>
            <Th>Durées courtes</Th>
            <Th>État</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {locations.length === 0 && <EmptyRow colSpan={6}>Aucune ville.</EmptyRow>}
          {locations.map((l) => {
            const activePlans = l.plans.filter((p) => p.active);
            const providers = [...new Set(activePlans.map((p) => p.providerCode))];
            const hourly = activePlans.some((p) => p.billingUnit === "hourly");
            return (
              <tr key={l.id}>
                <Td>
                  <span className="flex flex-col">
                    <span>{localize(l.city)}</span>
                    <span className="type-caption text-subtle">{l.slug}</span>
                  </span>
                </Td>
                <Td>
                  <Flag countryCode={l.countryCode} className="mr-1.5" />
                  {countryName(l.countryCode)}
                </Td>
                <Td>{providers.length ? providers.join(", ") : <StatusBadge tone="warning">Aucun plan actif</StatusBadge>}</Td>
                <Td>{hourly ? <StatusBadge tone="success">Oui</StatusBadge> : <StatusBadge>30 jours et plus</StatusBadge>}</Td>
                <Td>{l.active ? <StatusBadge tone="success">Active</StatusBadge> : <StatusBadge>Inactive</StatusBadge>}</Td>
                <Td>
                  <div className="flex items-center justify-end gap-4">
                    <Link href={`/admin/catalog/locations/${l.id}`} className={adminButton.quiet}>
                      Modifier
                    </Link>
                    <ToggleForm action={toggleLocationAction} hidden={{ id: l.id }} label={l.active ? "Désactiver" : "Activer"} />
                  </div>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
}
