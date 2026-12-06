import "server-only";
import type { FxRates } from "@/domain/money";
import { startOfDay, startOfMonth, totalIn } from "@/domain/reporting";
import { prisma } from "@/lib/db";

// Figures of the admin dashboard (docs/RDPFLEX_SPEC.md §9). Money in euros
// (USD converted with the catalog rate), net of refunds. The margin is the
// estimate frozen in each order's quote (price - provider cost - payment fees).

const PAID_PAYMENT = ["succeeded", "partially_refunded", "refunded", "disputed"] as const;

type QuotePricing = { margin?: number };

export type AlertItem = { tone: "danger" | "warning" | "info"; title: string; detail: string; href: string };

export async function dashboardMetrics(now: Date, fx: FxRates) {
  const day = startOfDay(now);
  const month = startOfMonth(now);
  const in7days = new Date(now.getTime() + 7 * 86_400_000);
  const weekAgo = new Date(now.getTime() - 7 * 86_400_000);

  const [
    activeRdps,
    suspendedRdps,
    deliveringOrders,
    ordersToday,
    ordersMonth,
    paymentsMonth,
    marginOrders,
    failedMonth,
    expiring,
    providers,
    openAbuse,
    openSupport,
    disputes,
    failedRecent,
    orphans,
    heartbeat,
  ] = await Promise.all([
    prisma.order.count({ where: { status: "active" } }),
    prisma.order.count({ where: { status: "suspended" } }),
    prisma.order.count({ where: { status: { in: ["paid", "provisioning", "configuring", "verifying"] } } }),
    prisma.order.count({ where: { paidAt: { gte: day } } }),
    prisma.order.count({ where: { paidAt: { gte: month } } }),
    prisma.payment.findMany({ where: { status: { in: [...PAID_PAYMENT] }, createdAt: { gte: month } }, select: { amount: true, refundedAmount: true, currency: true, createdAt: true } }),
    prisma.order.findMany({ where: { paidAt: { gte: month }, status: { notIn: ["refunded", "failed"] } }, select: { currency: true, quote: { select: { pricing: true } } } }),
    prisma.serverEvent.count({ where: { type: "order.status_changed", toStatus: "failed", createdAt: { gte: month } } }),
    prisma.order.findMany({
      where: { status: "active", expiresAt: { gte: now, lte: in7days } },
      orderBy: { expiresAt: "asc" },
      take: 20,
      select: { reference: true, expiresAt: true, user: { select: { email: true } }, servers: { where: { status: "ready" }, select: { hostname: true }, take: 1 } },
    }),
    prisma.provider.findMany({ orderBy: { code: "asc" } }),
    prisma.abuseReport.count({ where: { status: "open" } }),
    prisma.supportRequest.count({ where: { status: "open" } }),
    prisma.payment.findMany({ where: { status: "disputed" }, select: { order: { select: { reference: true } } }, take: 10 }),
    prisma.order.findMany({ where: { status: { in: ["failed", "refunded"] }, events: { some: { toStatus: "failed", createdAt: { gte: weekAgo } } } }, select: { reference: true }, take: 10 }),
    prisma.server.count({ where: { status: { in: ["failed", "deleted"] }, deletedAt: null, providerServerId: { not: null } } }),
    prisma.systemStatus.findUnique({ where: { key: "worker.heartbeat" } }),
  ]);

  const net = (list: typeof paymentsMonth) => list.map((p) => ({ amount: p.amount - p.refundedAmount, currency: p.currency }));
  const revenueMonth = totalIn("EUR", net(paymentsMonth), fx);
  const revenueToday = totalIn("EUR", net(paymentsMonth.filter((p) => p.createdAt >= day)), fx);
  const marginMonth = totalIn(
    "EUR",
    marginOrders.map((o) => ({ amount: (o.quote?.pricing as QuotePricing | null)?.margin ?? 0, currency: o.currency })),
    fx,
  );

  const alerts: AlertItem[] = [];
  const heartbeatAt = heartbeat ? new Date((heartbeat.value as { at?: string }).at ?? 0) : null;
  if (!heartbeatAt || Date.now() - heartbeatAt.getTime() > 2 * 60_000) {
    alerts.push({ tone: "danger", title: "Worker arrêté", detail: "Plus de signe de vie du processus des tâches de fond : livraisons et cycle de vie à l'arrêt.", href: "/admin" });
  }
  for (const d of disputes) {
    if (d.order) alerts.push({ tone: "danger", title: `Litige — ${d.order.reference}`, detail: "Paiement contesté : RDP suspendu ou livraison bloquée.", href: `/admin/orders/${d.order.reference}` });
  }
  for (const f of failedRecent) {
    alerts.push({ tone: "danger", title: `Échec de livraison — ${f.reference}`, detail: "Aucun fournisseur n'a pu livrer : vérifier le remboursement.", href: `/admin/orders/${f.reference}` });
  }
  if (orphans > 0) {
    alerts.push({ tone: "danger", title: `${orphans} serveur(s) à supprimer`, detail: "Suppression non confirmée chez le fournisseur : risque de facturation.", href: "/admin/servers?vue=failed" });
  }
  if (openAbuse > 0) alerts.push({ tone: "warning", title: `${openAbuse} signalement(s) d'abus`, detail: "À traiter : suspension en un clic.", href: "/admin/abuse" });
  for (const p of providers) {
    if (p.apiStatus === "error") alerts.push({ tone: "warning", title: `API ${p.name} en erreur`, detail: p.apiError ?? "", href: "/admin/providers" });
    if (p.lowBalanceAlertAt && p.balance !== null) {
      alerts.push({ tone: "warning", title: `Solde bas chez ${p.name}`, detail: `${Number(p.balance).toFixed(2)} ${p.balanceCurrency ?? ""}`, href: "/admin/providers" });
    }
  }
  if (openSupport > 0) alerts.push({ tone: "info", title: `${openSupport} demande(s) de support`, detail: "En attente de réponse.", href: "/admin/support" });

  return {
    activeRdps,
    suspendedRdps,
    deliveringOrders,
    ordersToday,
    ordersMonth,
    revenueToday,
    revenueMonth,
    marginMonth,
    failedMonth,
    expiring,
    providers,
    alerts,
    heartbeatAt,
  };
}
