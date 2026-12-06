import { fail, handler, json, notFound, readJson, Validator } from "@/server/http";
import { list, upsert } from "@/server/store";
import type { Order } from "@/server/types";

export const dynamic = "force-dynamic";

const STATUSES = ["awaiting_payment", "paid", "cancelled"] as const;

function findOrder(reference: string): Order | null {
  const wanted = decodeURIComponent(reference).toUpperCase();
  return (
    list<Order>("orders").find(
      (o) => o.reference.toUpperCase() === wanted || o.id === decodeURIComponent(reference)
    ) ?? null
  );
}

/** GET /api/orders/MJ-XXXX-123 */
export const GET = handler(
  async (_request: Request, context: { params: Promise<{ reference: string }> }) => {
    const { reference } = await context.params;
    const order = findOrder(reference);
    if (!order) return notFound(`Aucune commande « ${decodeURIComponent(reference)} ».`);
    return json({ order });
  }
);

/**
 * PATCH /api/orders/MJ-XXXX-123 — { status }
 * Marks an order paid / cancelled. Reserved to the shop: the request needs an
 * `x-admin-token` header equal to ORDER_ADMIN_TOKEN. With no token configured it
 * is refused in production and stays open in development.
 */
export const PATCH = handler(
  async (request: Request, context: { params: Promise<{ reference: string }> }) => {
    const expected = process.env.ORDER_ADMIN_TOKEN?.trim();
    const allowed = expected
      ? request.headers.get("x-admin-token") === expected
      : process.env.NODE_ENV !== "production";
    if (!allowed) {
      return fail(403, "forbidden", "Modification réservée à la boutique.");
    }

    const { reference } = await context.params;
    const order = findOrder(reference);
    if (!order) return notFound(`Aucune commande « ${decodeURIComponent(reference)} ».`);

    const payload = await readJson(request);
    const status = new Validator(payload).oneOf("status", STATUSES, order.status);
    const updated: Order = {
      ...order,
      status,
      payment: { ...order.payment, status: status === "paid" ? "captured" : "pending" },
    };
    await upsert<Order>("orders", updated);
    return json({ order: updated });
  }
);
