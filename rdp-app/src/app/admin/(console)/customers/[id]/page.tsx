import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminLink } from "@/components/admin/Buttons";
import { BlockCustomerForm, CustomerNotesForm } from "@/components/admin/forms/CustomerForms";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/OrderStatusBadge";
import { StatTile } from "@/components/admin/StatTile";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { Notice } from "@/components/ui/Notice";
import { countryName, localize } from "@/domain/localized";
import { formatMoney, isCurrency } from "@/domain/money";
import { totalIn } from "@/domain/reporting";
import { prisma } from "@/lib/db";
import { loadPricingContext } from "@/server/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Client" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });
const PAID = ["succeeded", "partially_refunded", "refunded", "disputed"];

/** Customer file (docs/RDPFLEX_SPEC.md §9): orders, RDPs, total spent, disputes, notes, blocking. */
export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [customer, ctx] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      include: {
        orders: {
          where: { status: { not: "draft" } },
          orderBy: { createdAt: "desc" },
          include: { location: true, payments: { orderBy: { createdAt: "desc" } }, servers: { where: { status: { in: ["ready", "suspended"] } }, take: 1 } },
        },
        supportRequests: { orderBy: { createdAt: "desc" }, take: 10 },
      },
    }),
    loadPricingContext(),
  ]);
  if (!customer) notFound();

  const payments = customer.orders.flatMap((o) => o.payments.map((p) => ({ ...p, reference: o.reference })));
  const spent = totalIn(
    "EUR",
    payments.filter((p) => PAID.includes(p.status)).map((p) => ({ amount: p.amount - p.refundedAmount, currency: p.currency })),
    ctx.fx,
  );
  const disputes = payments.filter((p) => p.status === "disputed");
  const live = customer.orders.filter((o) => o.servers.length > 0);

  return (
    <>
      <PageHeader title={customer.name} description={`${customer.email} · ${customer.role}`} actions={<AdminLink href="/admin/customers">Retour aux clients</AdminLink>} />
      {customer.blockedAt && (
        <Notice tone="danger" title={`Client bloqué le ${dateFormat.format(customer.blockedAt)}`}>
          {customer.blockedReason}
        </Notice>
      )}
      {disputes.length > 0 && <Notice tone="warning">{disputes.length} paiement(s) contesté(s) par la banque du client.</Notice>}

      <section className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatTile label="Total dépensé (net des remboursements)" value={formatMoney(spent, "EUR")} detail="Converti en euros" />
        <StatTile label="Commandes payées" value={customer.orders.filter((o) => !["quoted", "awaiting_payment"].includes(o.status)).length} />
        <StatTile label="RDP en service" value={live.length} />
        <StatTile label="Litiges" value={disputes.length} />
      </section>

      <section className="grid gap-2.5 md:grid-cols-2">
        <div className="flex flex-col gap-1 border-[0.5px] border-line bg-white p-5">
          <span className="type-caption text-subtle">Compte</span>
          <span className="type-body text-ink">Inscrit le {dateFormat.format(customer.createdAt)}</span>
          <span className="type-body text-ink">E-mail {customer.emailVerified ? "confirmé" : "non confirmé"}</span>
          <span className="type-body text-ink">Pays de facturation : {customer.billingCountry ? countryName(customer.billingCountry) : "—"}</span>
          <span className="type-body text-ink">Double authentification : {customer.twoFactorEnabled ? "activée" : "désactivée"}</span>
        </div>
        <div className="flex flex-col gap-3 border-[0.5px] border-line bg-white p-5">
          <CustomerNotesForm userId={customer.id} notes={customer.internalNotes ?? ""} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-title text-ink">Commandes</h2>
        <Table caption="Commandes du client">
          <thead>
            <tr>
              <Th>Référence</Th>
              <Th>Ville</Th>
              <Th>Durée</Th>
              <Th className="text-right">Montant</Th>
              <Th>Statut</Th>
              <Th>RDP</Th>
              <Th>Créée le</Th>
            </tr>
          </thead>
          <tbody>
            {customer.orders.length === 0 && <EmptyRow colSpan={7}>Aucune commande.</EmptyRow>}
            {customer.orders.map((o) => (
              <tr key={o.id}>
                <Td>
                  <Link href={`/admin/orders/${o.reference}`} className="font-mono text-[12px] text-navy underline underline-offset-2">
                    {o.reference}
                  </Link>
                </Td>
                <Td>{localize(o.location.city)}</Td>
                <Td>{o.durationDays} j</Td>
                <Td className="text-right tabular-nums">{formatMoney(o.amount, isCurrency(o.currency) ? o.currency : "EUR")}</Td>
                <Td>
                  <OrderStatusBadge status={o.status} />
                </Td>
                <Td className="font-mono text-[12px]">{o.servers[0] ? `${o.servers[0].hostname} · ${o.servers[0].ipv4 ?? ""}` : "—"}</Td>
                <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(o.createdAt)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-title text-ink">Paiements</h2>
        <Table caption="Paiements du client">
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Commande</Th>
              <Th>Objet</Th>
              <Th className="text-right">Montant</Th>
              <Th className="text-right">Remboursé</Th>
              <Th>Statut</Th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 && <EmptyRow colSpan={6}>Aucun paiement.</EmptyRow>}
            {payments.map((p) => {
              const currency = isCurrency(p.currency) ? p.currency : "EUR";
              return (
                <tr key={p.id}>
                  <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(p.createdAt)}</Td>
                  <Td className="font-mono text-[12px]">{p.reference}</Td>
                  <Td>{p.renewalId ? "Renouvellement" : "Commande"}</Td>
                  <Td className="text-right tabular-nums">{formatMoney(p.amount, currency)}</Td>
                  <Td className="text-right tabular-nums">{p.refundedAmount ? formatMoney(p.refundedAmount, currency) : "—"}</Td>
                  <Td>
                    <PaymentStatusBadge status={p.status} />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </section>

      {customer.supportRequests.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="type-title text-ink">Support</h2>
          <ul className="flex flex-col border-[0.5px] border-line bg-white">
            {customer.supportRequests.map((r) => (
              <li key={r.id} className="flex flex-col gap-1 border-t-[0.5px] border-line px-4 py-3 first:border-t-0">
                <span className="type-body text-ink">
                  {r.subject} <span className="type-caption text-subtle">· {dateFormat.format(r.createdAt)} · {r.status === "open" ? "en cours" : "traitée"}</span>
                </span>
                <span className="type-caption whitespace-pre-line text-muted">{r.message}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {customer.role === "client" && (
        <section className="flex flex-col gap-3 border-[0.5px] border-line bg-white p-6">
          <h2 className="type-title text-ink">{customer.blockedAt ? "Débloquer" : "Bloquer"}</h2>
          <p className="type-body text-subtle">
            Un client bloqué ne peut plus commander ni renouveler. Ses RDP actifs ne sont suspendus que si vous le demandez.
          </p>
          <BlockCustomerForm userId={customer.id} blocked={Boolean(customer.blockedAt)} />
        </section>
      )}
    </>
  );
}
