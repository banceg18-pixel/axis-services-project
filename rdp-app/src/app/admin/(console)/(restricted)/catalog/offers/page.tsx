import { PageHeader } from "@/components/admin/AdminShell";
import { AdminLink, ToggleForm, adminButton } from "@/components/admin/Buttons";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { localize } from "@/domain/localized";
import { prisma } from "@/lib/db";
import { toggleOfferAction } from "@/server/admin/catalog-actions";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Offres" };

export default async function OffersPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const offers = await prisma.offer.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader
        title="Offres"
        description="Offres affichées sur le site. Le plan fournisseur est choisi automatiquement dans chaque ville selon ces ressources minimales."
        actions={<AdminLink href="/admin/catalog/offers/new" variant="primary">Nouvelle offre</AdminLink>}
      />
      {saved && <Notice tone="success">Offre enregistrée.</Notice>}
      <Table caption="Offres">
        <thead>
          <tr>
            <Th>Ordre</Th>
            <Th>Offre</Th>
            <Th>Ressources minimales</Th>
            <Th>Affichage</Th>
            <Th>État</Th>
            <Th className="text-right">Actions</Th>
          </tr>
        </thead>
        <tbody>
          {offers.length === 0 && <EmptyRow colSpan={6}>Aucune offre.</EmptyRow>}
          {offers.map((o) => (
            <tr key={o.id}>
              <Td className="tabular-nums">{o.sortOrder}</Td>
              <Td>
                <span className="flex flex-col">
                  <span>{localize(o.name)}</span>
                  <span className="type-caption text-subtle">{o.slug}</span>
                </span>
              </Td>
              <Td>
                {o.minVcpu} vCPU · {o.minRamGb} Go · {o.minDiskGb} Go
              </Td>
              <Td>{o.highlighted ? <StatusBadge tone="info">Mise en avant</StatusBadge> : "—"}</Td>
              <Td>{o.active ? <StatusBadge tone="success">Active</StatusBadge> : <StatusBadge>Inactive</StatusBadge>}</Td>
              <Td>
                <div className="flex items-center justify-end gap-4">
                  <Link href={`/admin/catalog/offers/${o.id}`} className={adminButton.quiet}>
                    Modifier
                  </Link>
                  <ToggleForm action={toggleOfferAction} hidden={{ id: o.id }} label={o.active ? "Désactiver" : "Activer"} />
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
