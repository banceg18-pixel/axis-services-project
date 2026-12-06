import { badRequest, handler, json, notFound } from "@/server/http";
import { isMailerConfigured, sendOrderConfirmation } from "@/server/mailer";
import { list } from "@/server/store";
import type { Order } from "@/server/types";

export const dynamic = "force-dynamic";

function findOrder(reference: string): Order | null {
  const wanted = decodeURIComponent(reference).toUpperCase();
  return (
    list<Order>("orders").find(
      (o) => o.reference.toUpperCase() === wanted || o.id === decodeURIComponent(reference)
    ) ?? null
  );
}

/** POST /api/orders/CDO-XXXX-123/email — (re)send the confirmation e-mail. */
export const POST = handler(
  async (_request: Request, context: { params: Promise<{ reference: string }> }) => {
    const { reference } = await context.params;
    const order = findOrder(reference);
    if (!order) return notFound(`Aucune commande « ${decodeURIComponent(reference)} ».`);
    if (!isMailerConfigured()) {
      return badRequest("SMTP non configuré. Renseignez SMTP_USER / SMTP_PASS dans .env.local.");
    }

    const result = await sendOrderConfirmation(order);
    return json({ order: order.reference, email: result });
  }
);
