import { handler, notFound } from "@/server/http";
import { buildInvoice } from "@/server/invoice";
import { renderInvoicePdf } from "@/server/invoice-pdf";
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

/**
 * GET /api/orders/CDO-XXXX-123/invoice — the order's invoice as a PDF.
 *   ?download=1 forces a file download rather than inline preview.
 */
export const GET = handler(
  async (request: Request, context: { params: Promise<{ reference: string }> }) => {
    const { reference } = await context.params;
    const order = findOrder(reference);
    if (!order) return notFound(`Aucune commande « ${decodeURIComponent(reference)} ».`);

    const invoice = await buildInvoice(order);
    const pdf = await renderInvoicePdf(invoice);
    const download = new URL(request.url).searchParams.get("download") === "1";

    return new Response(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `${download ? "attachment" : "inline"}; filename="Facture ${invoice.number}.pdf"`,
        "cache-control": "no-store",
      },
    });
  }
);
