import { localize } from "@/domain/localized";
import { csvAmount, toCsv } from "@/domain/reporting";
import { prisma } from "@/lib/db";
import { recordAudit } from "@/server/audit";
import { orderWhere, parseOrderFilters } from "@/server/admin/order-filters";
import { getCurrentUser, staffAccessIssue } from "@/server/session";

// CSV export of the orders matching the list filters (docs/RDPFLEX_SPEC.md
// §9). Staff only; written to the audit log (it contains customer data).

type QuotePricing = { cost?: number; paymentFee?: number; margin?: number };

const iso = (d: Date | null) => (d ? d.toISOString() : "");

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || staffAccessIssue(user) !== null) return new Response("Forbidden", { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const filters = parseOrderFilters(params);
  const orders = await prisma.order.findMany({
    where: orderWhere(filters),
    orderBy: { createdAt: "desc" },
    take: 10_000,
    include: {
      user: { select: { email: true, billingCountry: true } },
      location: { select: { city: true, countryCode: true } },
      offer: { select: { name: true } },
      quote: { select: { pricing: true } },
      servers: { where: { status: { not: "failed" } }, orderBy: { attempt: "desc" }, take: 1, select: { providerCode: true, regionCode: true } },
    },
  });

  const header = [
    "Référence",
    "Créée le",
    "Payée le",
    "Statut",
    "Client",
    "Pays de facturation",
    "Ville",
    "Pays du serveur",
    "Offre",
    "vCPU",
    "RAM (Go)",
    "Disque (Go)",
    "Windows",
    "Durée (jours)",
    "Devise",
    "Montant",
    "Coût estimé",
    "Frais de paiement",
    "Marge estimée",
    "Moyen de paiement",
    "Fournisseur",
    "Région",
    "Fin de location",
  ];
  const rows = orders.map((o) => {
    const p = (o.quote?.pricing ?? {}) as QuotePricing;
    return [
      o.reference,
      iso(o.createdAt),
      iso(o.paidAt),
      o.status,
      o.user.email,
      o.user.billingCountry,
      localize(o.location.city),
      o.location.countryCode,
      o.offer ? localize(o.offer.name) : "Configuration libre",
      o.vcpu,
      o.ramGb,
      o.diskGb,
      o.windowsVersion,
      o.durationDays,
      o.currency,
      csvAmount(o.amount),
      p.cost !== undefined ? csvAmount(p.cost) : "",
      p.paymentFee !== undefined ? csvAmount(p.paymentFee) : "",
      p.margin !== undefined ? csvAmount(p.margin) : "",
      o.paymentMethod,
      o.servers[0]?.providerCode,
      o.servers[0]?.regionCode,
      iso(o.expiresAt),
    ];
  });

  await recordAudit({ actor: user, action: "orders.export", entityType: "order", after: { count: orders.length, ...filters } });
  const date = new Date().toISOString().slice(0, 10);
  return new Response(toCsv(header, rows), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="commandes-rdpflex-${date}.csv"`,
      "cache-control": "private, no-store",
    },
  });
}
