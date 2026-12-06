import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { adminButton } from "@/components/admin/Buttons";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clients" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeZone: "Europe/Paris" });

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; bloques?: string }> }) {
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 100);
  const blockedOnly = sp.bloques === "1";
  const customers = await prisma.user.findMany({
    where: {
      role: "client",
      ...(blockedOnly ? { blockedAt: { not: null } } : {}),
      ...(q ? { OR: [{ email: { contains: q, mode: "insensitive" } }, { name: { contains: q, mode: "insensitive" } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      orders: { select: { status: true, payments: { where: { status: "disputed" }, select: { id: true } } } },
    },
  });

  return (
    <>
      <PageHeader title="Clients" description="Les 100 derniers comptes clients (recherche par e-mail ou nom). La fiche client permet les notes internes et le blocage." />
      <form method="get" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="type-caption text-subtle">Recherche</span>
          <input type="search" name="q" defaultValue={q} placeholder="E-mail ou nom" className="type-body border-[0.5px] border-line bg-white px-3 py-2" />
        </label>
        <label className="type-body flex items-center gap-2 py-2">
          <input type="checkbox" name="bloques" value="1" defaultChecked={blockedOnly} /> Clients bloqués seulement
        </label>
        <button type="submit" className={adminButton.primary}>
          Rechercher
        </button>
      </form>
      <Table caption="Clients">
        <thead>
          <tr>
            <Th>Client</Th>
            <Th>Pays</Th>
            <Th>Inscrit le</Th>
            <Th className="text-right">Commandes payées</Th>
            <Th className="text-right">RDP actifs</Th>
            <Th className="text-right">Litiges</Th>
            <Th>État</Th>
          </tr>
        </thead>
        <tbody>
          {customers.length === 0 && <EmptyRow colSpan={7}>Aucun client.</EmptyRow>}
          {customers.map((c) => {
            const paid = c.orders.filter((o) => !["draft", "quoted", "awaiting_payment"].includes(o.status)).length;
            const active = c.orders.filter((o) => o.status === "active").length;
            const disputes = c.orders.reduce((n, o) => n + o.payments.length, 0);
            return (
              <tr key={c.id}>
                <Td>
                  <Link href={`/admin/customers/${c.id}`} className="flex flex-col underline-offset-2 hover:underline">
                    <span>{c.name}</span>
                    <span className="type-caption break-all text-subtle">{c.email}</span>
                  </Link>
                </Td>
                <Td>{c.billingCountry ?? "—"}</Td>
                <Td className="tabular-nums">{dateFormat.format(c.createdAt)}</Td>
                <Td className="text-right tabular-nums">{paid}</Td>
                <Td className="text-right tabular-nums">{active}</Td>
                <Td className="text-right tabular-nums">{disputes > 0 ? <StatusBadge tone="danger">{disputes}</StatusBadge> : "—"}</Td>
                <Td>
                  {c.blockedAt ? (
                    <StatusBadge tone="danger">Bloqué</StatusBadge>
                  ) : c.emailVerified ? (
                    <StatusBadge tone="success">Vérifié</StatusBadge>
                  ) : (
                    <StatusBadge>E-mail non confirmé</StatusBadge>
                  )}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </>
  );
}
