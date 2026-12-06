import { mapBridgeStatus } from "@/lib/orders";
import { findByPaymentRequestId, getOrder, patchOrder } from "@/lib/orderStore.server";

/**
 * Applies a Bridge webhook event to the order store (the source of truth).
 * Shared by the real webhook route and the local simulator.
 */

export interface BridgeEvent {
  type: string;
  timestamp?: number;
  content?: {
    payment_transaction_id?: string;
    payment_request_id?: string;
    payment_link_id?: string;
    client_reference?: string;
    end_to_end_id?: string;
    status?: string;
    status_reason?: string;
  };
}

export async function processBridgeEvent(event: BridgeEvent): Promise<{ handled: boolean; orderId?: string }> {
  const c = event.content ?? {};
  // Resolve the order: client_reference is our order id; fall back to the PR id.
  let order =
    (c.client_reference ? await getOrder(c.client_reference) : null) ??
    (c.payment_request_id ? await findByPaymentRequestId(c.payment_request_id) : null);

  if (!order) return { handled: false };

  if (event.type === "payment.transaction.created") {
    await patchOrder(order.id, {
      status: order.status === "pending" ? "processing" : order.status,
      transactionId: c.payment_transaction_id,
      paymentRequestId: c.payment_request_id ?? order.paymentRequestId,
    });
    return { handled: true, orderId: order.id };
  }

  if (event.type === "payment.transaction.updated") {
    const code = c.status ?? "";
    const status = code ? mapBridgeStatus(code) : order.status;
    await patchOrder(order.id, {
      status,
      bridgeStatus: code || order.bridgeStatus,
      transactionId: c.payment_transaction_id ?? order.transactionId,
      ...(status === "paid" ? { paidAt: new Date().toISOString() } : {}),
    });
    return { handled: true, orderId: order.id };
  }

  // payment.link.updated and others: no action for request-based flow.
  return { handled: false, orderId: order.id };
}
