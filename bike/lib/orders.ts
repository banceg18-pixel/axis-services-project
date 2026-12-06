/**
 * Shared order model.
 *
 * Orders are now authoritative on the SERVER (see lib/orderStore.server.ts).
 * The order status is driven by Bridge webhooks — never by the browser.
 */

export interface OrderItem {
  slug: string;
  name: string;
  image: string;
  unitPrice: number;
  qty: number;
}

export interface Customer {
  name: string;
  email: string;
  address: string;
  city: string;
  zip: string;
  country: string;
  phone: string;
}

export type OrderStatus =
  | "pending" // created, awaiting payment initiation
  | "processing" // bank payment initiated / transaction created
  | "paid" // settled (Bridge ACSC)
  | "failed" // rejected
  | "cancelled"; // cancelled by payer

export interface Order {
  id: string; // also used as Bridge client_reference
  items: OrderItem[];
  customer: Customer;
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  /** Bridge payment-request id (set once initiated). */
  paymentRequestId?: string;
  /** Bridge payment-transaction id (set on transaction.created). */
  transactionId?: string;
  /** Last raw Bridge status code (ACSC / RJCT / ...). */
  bridgeStatus?: string;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
}

export function generateOrderId(): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase();
  return `FB-${stamp}-${rand}`;
}

/** Map a Bridge ISO-20022 payment status to our internal order status. */
export function mapBridgeStatus(code: string): OrderStatus {
  switch (code) {
    case "ACSC": // AcceptedSettlementCompleted
    case "ACSP": // AcceptedSettlementInProcess (treat as paid for demo)
      return "paid";
    case "RJCT": // Rejected
      return "failed";
    case "CANC": // Cancelled
      return "cancelled";
    case "ACTC": // AcceptedTechnicalValidation
    case "PDNG": // Pending
    default:
      return "processing";
  }
}
