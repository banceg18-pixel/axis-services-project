import { NextResponse } from "next/server";
import { getOrder } from "@/lib/orderStore.server";

export const runtime = "nodejs";

/**
 * Returns the current order (status + details) for the payment-return page to
 * poll. In production this should be access-controlled (session / signed token);
 * for the demo the unguessable order id is the key.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) {
    return NextResponse.json({ ok: false, status: "unknown" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, order });
}
