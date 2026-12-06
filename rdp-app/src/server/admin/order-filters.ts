import "server-only";
import type { OrderStatus, Prisma, ProviderCode } from "@prisma/client";
import { ORDER_STATUSES } from "@/domain/order-state";
import { startOfDay } from "@/domain/reporting";

// Filters of the admin order list and of its CSV export (docs/RDPFLEX_SPEC.md
// §9): status, provider, city, period, customer, currency, payment method.

export type OrderFilters = {
  statut?: OrderStatus;
  fournisseur?: ProviderCode;
  ville?: string;
  du?: string;
  au?: string;
  client?: string;
  devise?: "EUR" | "USD";
  moyen?: "card" | "crypto";
};

type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const isDate = (v: string | undefined) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

export function parseOrderFilters(params: Params): OrderFilters {
  const statut = one(params.statut);
  const fournisseur = one(params.fournisseur);
  const devise = one(params.devise);
  const moyen = one(params.moyen);
  return {
    statut: ORDER_STATUSES.includes(statut as OrderStatus) ? (statut as OrderStatus) : undefined,
    fournisseur: fournisseur === "vultr" || fournisseur === "contabo" || fournisseur === "ovh" ? fournisseur : undefined,
    ville: one(params.ville),
    du: isDate(one(params.du)),
    au: isDate(one(params.au)),
    client: one(params.client)?.slice(0, 100),
    devise: devise === "EUR" || devise === "USD" ? devise : undefined,
    moyen: moyen === "card" || moyen === "crypto" ? moyen : undefined,
  };
}

/** Days are taken in the business time zone (Paris), both bounds included. */
export function orderWhere(f: OrderFilters): Prisma.OrderWhereInput {
  const createdAt: Prisma.DateTimeFilter = {};
  if (f.du) createdAt.gte = startOfDay(new Date(`${f.du}T12:00:00Z`));
  if (f.au) createdAt.lt = new Date(startOfDay(new Date(`${f.au}T12:00:00Z`)).getTime() + 86_400_000);
  return {
    status: f.statut ?? { not: "draft" },
    ...(f.fournisseur ? { servers: { some: { providerCode: f.fournisseur, status: { not: "failed" } } } } : {}),
    ...(f.ville ? { locationId: f.ville } : {}),
    ...(f.du || f.au ? { createdAt } : {}),
    ...(f.client ? { user: { OR: [{ email: { contains: f.client, mode: "insensitive" } }, { name: { contains: f.client, mode: "insensitive" } }] } } : {}),
    ...(f.devise ? { currency: f.devise } : {}),
    ...(f.moyen ? { paymentMethod: f.moyen } : {}),
  };
}

export function filtersQuery(f: OrderFilters): string {
  const entries = Object.entries(f).filter(([, v]) => v !== undefined) as Array<[string, string]>;
  return new URLSearchParams(entries).toString();
}
