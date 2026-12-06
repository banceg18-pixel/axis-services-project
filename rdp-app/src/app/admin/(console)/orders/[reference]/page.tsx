import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminLink } from "@/components/admin/Buttons";
import { RefundForm } from "@/components/admin/forms/RefundForm";
import { ResendAccessForm, ServerActions } from "@/components/admin/forms/ServerActionForms";
import Link from "next/link";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/OrderStatusBadge";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { localize } from "@/domain/localized";
import { formatMoney, formatPercent, isCurrency } from "@/domain/money";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Commande" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium", timeZone: "Europe/Paris" });

type QuotePricing = {
  cost?: number;
  paymentFee?: number;
  margin?: number;
  marginPercent?: number;
  providerCode?: string;
  planCode?: string;
  candidates?: number;
};

const REFUNDABLE = ["succeeded", "partially_refunded", "disputed"];
const RENEWAL_STATUS: Record<string, string> = { pending_payment: "Paiement en attente", paid: "Payé (non appliqué)", applied: "Appliqué", refunded: "Remboursé", expired: "Expiré" };
const METHODS: Record<string, string> = { card: "Carte", crypto: "USDC" };
const ACTORS: Record<string, string> = { customer: "Client", admin: "Admin", support: "Support", webhook: "Webhook", system: "Système", worker: "Worker" };
const SERVER_STATUS: Record<string, { label: string; tone: "neutral" | "success" | "warning" | "danger" | "info" }> = {
  creating: { label: "Création", tone: "info" },
  configuring: { label: "Configuration", tone: "info" },
  verifying: { label: "Vérification", tone: "info" },
  ready: { label: "Prêt", tone: "success" },
  failed: { label: "Échec", tone: "danger" },
  suspended: { label: "Suspendu", tone: "warning" },
  deleted: { label: "Supprimé", tone: "neutral" },
};
const json = (value: unknown) => (value === null || value === undefined ? "—" : JSON.stringify(value, null, 2));

export default async function AdminOrderPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const order = await prisma.order.findUnique({
    where: { reference },
    include: {
      user: { select: { id: true, email: true, name: true, billingCountry: true, blockedAt: true } },
      emailLogs: { orderBy: { createdAt: "desc" }, take: 50 },
      renewals: { orderBy: { createdAt: "desc" } },
      supportRequests: { orderBy: { createdAt: "desc" } },
      location: true,
      offer: { select: { name: true } },
      quote: true,
      payments: { orderBy: { createdAt: "desc" } },
      events: { orderBy: { createdAt: "asc" } },
      servers: { orderBy: { attempt: "asc" }, include: { providerPlan: { select: { planCode: true } }, location: true } },
      apiLogs: { orderBy: { createdAt: "desc" }, take: 150 },
    },
  });
  if (!order) notFound();

  const currency = isCurrency(order.currency) ? order.currency : "EUR";
  const money = (minor: number) => formatMoney(minor, currency);
  const pricing = (order.quote?.pricing ?? {}) as QuotePricing;
  const refundable = order.payments.find((p) => REFUNDABLE.includes(p.status) && p.paymentIntentId && p.refundedAmount < p.amount);
  const client = [order.user.name, order.user.email, order.user.billingCountry].filter(Boolean).join(" · ");

  return (
    <>
      <PageHeader
        title={`Commande ${order.reference}`}
        description={client}
        actions={
          <>
            <AdminLink href={`/admin/customers/${order.user.id}`}>Fiche client</AdminLink>
            <AdminLink href="/admin/orders">Retour aux commandes</AdminLink>
          </>
        }
      />
      {order.user.blockedAt && <p className="type-caption text-danger-fg">Client bloqué le {dateFormat.format(order.user.blockedAt)}.</p>}

      <section className="grid gap-2.5 md:grid-cols-3">
        <div className="flex flex-col items-start gap-2 border-[0.5px] border-line bg-white p-5">
          <span className="type-caption text-subtle">Statut</span>
          <OrderStatusBadge status={order.status} />
          <span className="type-caption text-subtle">{order.paidAt ? `Payée le ${dateFormat.format(order.paidAt)}` : "Non payée"}</span>
        </div>
        <div className="flex flex-col gap-1 border-[0.5px] border-line bg-white p-5">
          <span className="type-caption text-subtle">Configuration</span>
          <span className="type-body text-ink">{order.offer ? localize(order.offer.name) : "Configuration libre"}</span>
          <span className="type-body text-ink">
            {order.vcpu} vCPU · {order.ramGb} Go · {order.diskGb} Go · Windows {order.windowsVersion}
          </span>
          <span className="type-body text-ink">
            {localize(order.location.city)} · {order.durationDays} jours
          </span>
        </div>
        <div className="flex flex-col gap-1 border-[0.5px] border-line bg-white p-5">
          <span className="type-caption text-subtle">Prix payé · coût · marge estimée</span>
          <span className="type-title text-ink">{money(order.amount)}</span>
          <span className="type-body text-ink tabular-nums">
            Coût {pricing.cost !== undefined ? money(pricing.cost) : "—"} · frais {pricing.paymentFee !== undefined ? money(pricing.paymentFee) : "—"}
          </span>
          <span className="type-body text-ink tabular-nums">
            Marge {pricing.margin !== undefined ? `${money(pricing.margin)} (${formatPercent(pricing.marginPercent ?? 0)})` : "—"}
          </span>
          <span className="type-caption text-subtle">
            Plan au devis : {pricing.providerCode ?? "—"} · {pricing.planCode ?? "—"} ({pricing.candidates ?? 0} candidat(s))
          </span>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-title text-ink">Paiements</h2>
        <Table caption="Paiements">
          <thead>
            <tr>
              <Th>Prestataire</Th>
              <Th>Référence</Th>
              <Th>Moyen</Th>
              <Th className="text-right">Montant</Th>
              <Th className="text-right">Remboursé</Th>
              <Th>Statut</Th>
              <Th>Créé le</Th>
            </tr>
          </thead>
          <tbody>
            {order.payments.length === 0 && <EmptyRow colSpan={7}>Aucun paiement.</EmptyRow>}
            {order.payments.map((p) => (
              <tr key={p.id}>
                <Td>{p.provider === "mock" ? "Simulation" : "Stripe"}</Td>
                <Td className="font-mono text-[12px] break-all">{p.paymentIntentId ?? p.providerRef}</Td>
                <Td>{p.method ? (METHODS[p.method] ?? p.method) : "—"}</Td>
                <Td className="text-right tabular-nums">{money(p.amount)}</Td>
                <Td className="text-right tabular-nums">{p.refundedAmount ? money(p.refundedAmount) : "—"}</Td>
                <Td>
                  <PaymentStatusBadge status={p.status} />
                </Td>
                <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(p.createdAt)}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-title text-ink">Serveurs</h2>
        <Table caption="Tentatives de livraison">
          <thead>
            <tr>
              <Th>N°</Th>
              <Th>Fournisseur · plan</Th>
              <Th>Ville</Th>
              <Th>Statut</Th>
              <Th>Adresse</Th>
              <Th className="text-right">Coût unitaire</Th>
              <Th>Créé · prêt · fin</Th>
            </tr>
          </thead>
          <tbody>
            {order.servers.length === 0 && <EmptyRow colSpan={7}>Aucun serveur pour le moment.</EmptyRow>}
            {order.servers.map((srv) => (
              <tr key={srv.id}>
                <Td className="tabular-nums">{srv.attempt}</Td>
                <Td>
                  <span className="flex flex-col">
                    <span>{srv.providerCode}</span>
                    <span className="font-mono text-[12px] text-subtle">
                      {srv.providerPlan.planCode} · {srv.regionCode}
                    </span>
                    {srv.providerServerId && <span className="font-mono text-[12px] break-all text-subtle">{srv.providerServerId}</span>}
                  </span>
                </Td>
                <Td>{localize(srv.location.city)}</Td>
                <Td>
                  <span className="flex flex-col items-start gap-1">
                    <StatusBadge tone={SERVER_STATUS[srv.status]?.tone ?? "neutral"}>{SERVER_STATUS[srv.status]?.label ?? srv.status}</StatusBadge>
                    {srv.failureReason && <span className="type-caption text-danger-fg">{srv.failureReason}</span>}
                  </span>
                </Td>
                <Td className="font-mono text-[12px]">{srv.ipv4 ? `${srv.ipv4}:${srv.rdpPort}` : "—"}</Td>
                <Td className="text-right tabular-nums">
                  {Number(srv.unitCost).toFixed(4)} {srv.costCurrency}/{srv.billingUnit === "hourly" ? "h" : "mois"}
                </Td>
                <Td className="whitespace-nowrap tabular-nums">
                  <span className="flex flex-col">
                    <span>{dateFormat.format(srv.createdAt)}</span>
                    <span>{srv.readyAt ? dateFormat.format(srv.readyAt) : "—"}</span>
                    <span>{srv.expiresAt ? dateFormat.format(srv.expiresAt) : "—"}</span>
                  </span>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-title text-ink">Chronologie</h2>
        <Table caption="Chronologie de la commande">
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Événement</Th>
              <Th>Détail</Th>
              <Th>Origine</Th>
            </tr>
          </thead>
          <tbody>
            {order.events.map((e) => (
              <tr key={e.id}>
                <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(e.createdAt)}</Td>
                <Td className="font-mono text-[12px]">{e.type}</Td>
                <Td>
                  {e.fromStatus || e.toStatus ? (
                    <span className="flex flex-wrap items-center gap-1.5">
                      {e.fromStatus && <OrderStatusBadge status={e.fromStatus} />}
                      <span aria-hidden>→</span>
                      {e.toStatus && <OrderStatusBadge status={e.toStatus} />}
                    </span>
                  ) : (
                    (e.message ?? "—")
                  )}
                </Td>
                <Td>{ACTORS[e.actorType] ?? e.actorType}</Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-title text-ink">Appels aux fournisseurs</h2>
        <p className="type-caption text-subtle">Requêtes et réponses des API, secrets masqués. Les 150 derniers appels, du plus récent au plus ancien.</p>
        <Table caption="Appels API">
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Fournisseur</Th>
              <Th>Opération</Th>
              <Th>Statut</Th>
              <Th className="text-right">Durée</Th>
              <Th>Détail</Th>
            </tr>
          </thead>
          <tbody>
            {order.apiLogs.length === 0 && <EmptyRow colSpan={6}>Aucun appel.</EmptyRow>}
            {order.apiLogs.map((log) => (
              <tr key={log.id}>
                <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(log.createdAt)}</Td>
                <Td>{log.providerCode}</Td>
                <Td className="font-mono text-[12px]">
                  {log.method} {log.operation}
                </Td>
                <Td>
                  {log.error ? <StatusBadge tone="danger">{log.responseStatus ?? "erreur"}</StatusBadge> : <StatusBadge tone="success">{log.responseStatus ?? "ok"}</StatusBadge>}
                </Td>
                <Td className="text-right tabular-nums">{log.durationMs} ms</Td>
                <Td>
                  <details>
                    <summary className="cursor-pointer text-navy underline underline-offset-2">Voir</summary>
                    <div className="mt-2 flex max-w-[520px] flex-col gap-2">
                      <p className="font-mono text-[12px] break-all">{log.url}</p>
                      {log.error && <p className="type-caption text-danger-fg">{log.error}</p>}
                      <pre className="max-h-60 overflow-auto bg-surface p-2 font-mono text-[11px]">Requête : {json(log.requestBody)}</pre>
                      <pre className="max-h-60 overflow-auto bg-surface p-2 font-mono text-[11px]">Réponse : {json(log.responseBody)}</pre>
                    </div>
                  </details>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      {(order.status === "active" || order.status === "suspended") && (
        <section className="flex flex-col gap-3">
          <h2 className="type-title text-ink">Actions sur le RDP</h2>
          <ServerActions reference={order.reference} status={order.status} />
          {order.status === "active" && <ResendAccessForm reference={order.reference} />}
        </section>
      )}

      {order.renewals.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="type-title text-ink">Renouvellements</h2>
          <Table caption="Renouvellements">
            <thead>
              <tr>
                <Th>Créé le</Th>
                <Th>Durée</Th>
                <Th className="text-right">Montant</Th>
                <Th>Statut</Th>
                <Th>Ancienne fin → nouvelle fin</Th>
              </tr>
            </thead>
            <tbody>
              {order.renewals.map((r) => (
                <tr key={r.id}>
                  <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(r.createdAt)}</Td>
                  <Td>{r.durationDays} j</Td>
                  <Td className="text-right tabular-nums">{formatMoney(r.amount, isCurrency(r.currency) ? r.currency : "EUR")}</Td>
                  <Td>{RENEWAL_STATUS[r.status] ?? r.status}</Td>
                  <Td className="tabular-nums">
                    {r.previousExpiry ? dateFormat.format(r.previousExpiry) : "—"} → {r.newExpiry ? dateFormat.format(r.newExpiry) : "—"}
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="type-title text-ink">E-mails envoyés</h2>
        <Table caption="E-mails de la commande">
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Modèle</Th>
              <Th>Objet</Th>
              <Th>Statut</Th>
            </tr>
          </thead>
          <tbody>
            {order.emailLogs.length === 0 && <EmptyRow colSpan={4}>Aucun e-mail.</EmptyRow>}
            {order.emailLogs.map((m) => (
              <tr key={m.id}>
                <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(m.createdAt)}</Td>
                <Td className="font-mono text-[12px]">{m.template}</Td>
                <Td>{m.subject}</Td>
                <Td>
                  <StatusBadge tone={m.status === "failed" ? "danger" : m.status === "sent" ? "success" : "neutral"}>
                    {m.status === "failed" ? "Échec" : m.status === "sent" ? "Envoyé" : "Journalisé (dev)"}
                  </StatusBadge>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>

      {order.supportRequests.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="type-title text-ink">Demandes de support</h2>
          <ul className="flex flex-col border-[0.5px] border-line bg-white">
            {order.supportRequests.map((r) => (
              <li key={r.id} className="flex flex-col gap-1 border-t-[0.5px] border-line px-4 py-3 first:border-t-0">
                <span className="type-body text-ink">
                  {r.subject} <span className="type-caption text-subtle">· {dateFormat.format(r.createdAt)} · {r.status === "open" ? "en cours" : "traitée"}</span>
                </span>
                <span className="type-caption whitespace-pre-line text-muted">{r.message}</span>
              </li>
            ))}
          </ul>
          <Link href="/admin/support" className="type-caption text-navy underline underline-offset-2">
            Toutes les demandes
          </Link>
        </section>
      )}

      {refundable && (
        <section className="flex flex-col gap-3 border-[0.5px] border-line bg-white p-6">
          <h2 className="type-title text-ink">Rembourser</h2>
          <RefundForm reference={order.reference} remaining={money(refundable.amount - refundable.refundedAmount)} />
        </section>
      )}
    </>
  );
}
