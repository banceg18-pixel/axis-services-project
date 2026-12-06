import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { adminButton } from "@/components/admin/Buttons";
import { ORDER_STATUS_OPTIONS, OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { localize } from "@/domain/localized";
import { formatMoney, isCurrency } from "@/domain/money";
import { prisma } from "@/lib/db";
import { filtersQuery, orderWhere, parseOrderFilters } from "@/server/admin/order-filters";

export const dynamic = "force-dynamic";
export const metadata = { title: "Commandes" };

const PAGE_SIZE = 50;
const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });
const METHODS: Record<string, string> = { card: "Carte", crypto: "USDC" };
const fieldClass = "type-body border-[0.5px] border-line bg-white px-3 py-2";

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="type-caption text-subtle">{label}</span>
      {children}
    </label>
  );
}

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const filters = parseOrderFilters(params);
  const page = Math.max(1, Number(Array.isArray(params.page) ? params.page[0] : params.page) || 1);
  const where = orderWhere(filters);
  const [orders, total, locations] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        user: { select: { email: true } },
        location: { select: { city: true } },
        servers: { where: { status: { not: "failed" } }, select: { providerCode: true }, orderBy: { attempt: "desc" }, take: 1 },
      },
    }),
    prisma.order.count({ where }),
    prisma.location.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, city: true } }),
  ]);
  const query = filtersQuery(filters);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageHref = (p: number) => `/admin/orders?${[query, `page=${p}`].filter(Boolean).join("&")}`;

  return (
    <>
      <PageHeader
        title="Commandes"
        description={`${total} commande(s) pour ces filtres. Les jours s'entendent à l'heure de Paris.`}
        actions={
          <a href={`/admin/orders/export${query ? `?${query}` : ""}`} className={adminButton.secondary}>
            Exporter en CSV
          </a>
        }
      />
      <form method="get" className="grid grid-cols-2 items-end gap-3 md:grid-cols-4 xl:grid-cols-8">
        <Filter label="Statut">
          <select name="statut" defaultValue={filters.statut ?? ""} className={fieldClass}>
            <option value="">Tous</option>
            {ORDER_STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Filter>
        <Filter label="Fournisseur">
          <select name="fournisseur" defaultValue={filters.fournisseur ?? ""} className={fieldClass}>
            <option value="">Tous</option>
            <option value="vultr">Vultr</option>
            <option value="contabo">Contabo</option>
            <option value="ovh">OVHcloud</option>
          </select>
        </Filter>
        <Filter label="Ville">
          <select name="ville" defaultValue={filters.ville ?? ""} className={fieldClass}>
            <option value="">Toutes</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {localize(l.city)}
              </option>
            ))}
          </select>
        </Filter>
        <Filter label="Du">
          <input type="date" name="du" defaultValue={filters.du} className={fieldClass} />
        </Filter>
        <Filter label="Au">
          <input type="date" name="au" defaultValue={filters.au} className={fieldClass} />
        </Filter>
        <Filter label="Client">
          <input type="search" name="client" defaultValue={filters.client} placeholder="E-mail ou nom" className={fieldClass} />
        </Filter>
        <Filter label="Devise">
          <select name="devise" defaultValue={filters.devise ?? ""} className={fieldClass}>
            <option value="">Toutes</option>
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
          </select>
        </Filter>
        <Filter label="Moyen de paiement">
          <select name="moyen" defaultValue={filters.moyen ?? ""} className={fieldClass}>
            <option value="">Tous</option>
            <option value="card">Carte</option>
            <option value="crypto">USDC</option>
          </select>
        </Filter>
        <div className="col-span-2 flex gap-2 md:col-span-4 xl:col-span-8">
          <button type="submit" className={adminButton.primary}>
            Filtrer
          </button>
          <Link href="/admin/orders" className={adminButton.secondary}>
            Réinitialiser
          </Link>
        </div>
      </form>
      <Table caption="Commandes">
        <thead>
          <tr>
            <Th>Référence</Th>
            <Th>Client</Th>
            <Th>Ville</Th>
            <Th>Fournisseur</Th>
            <Th>Durée</Th>
            <Th className="text-right">Montant</Th>
            <Th>Moyen</Th>
            <Th>Statut</Th>
            <Th>Créée le</Th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 && <EmptyRow colSpan={9}>Aucune commande.</EmptyRow>}
          {orders.map((o) => (
            <tr key={o.id}>
              <Td>
                <Link href={`/admin/orders/${o.reference}`} className="font-mono text-[12px] text-navy underline underline-offset-2">
                  {o.reference}
                </Link>
              </Td>
              <Td className="break-all">{o.user.email}</Td>
              <Td>{localize(o.location.city)}</Td>
              <Td>{o.servers[0]?.providerCode ?? "—"}</Td>
              <Td className="tabular-nums">{o.durationDays} j</Td>
              <Td className="text-right tabular-nums">{formatMoney(o.amount, isCurrency(o.currency) ? o.currency : "EUR")}</Td>
              <Td>{o.paymentMethod ? (METHODS[o.paymentMethod] ?? o.paymentMethod) : "—"}</Td>
              <Td>
                <OrderStatusBadge status={o.status} />
              </Td>
              <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(o.createdAt)}</Td>
            </tr>
          ))}
        </tbody>
      </Table>
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-3">
          <span className="type-caption text-subtle">
            Page {page} sur {pages}
          </span>
          <span className="flex gap-2">
            {page > 1 && (
              <Link href={pageHref(page - 1)} className={adminButton.secondary}>
                Précédente
              </Link>
            )}
            {page < pages && (
              <Link href={pageHref(page + 1)} className={adminButton.secondary}>
                Suivante
              </Link>
            )}
          </span>
        </nav>
      )}
    </>
  );
}
