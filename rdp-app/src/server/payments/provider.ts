import "server-only";
import type { PaymentEvent } from "@/domain/payment-events";

// Payment provider abstraction (docs/RDPFLEX_SPEC.md §6, point 7): Stripe
// today, another provider (non-stablecoin crypto, Mobile Money…) later,
// without touching the order logic. PAYMENTS_MODE picks the implementation.

export type ProviderName = "mock" | "stripe";

export type CheckoutRequest = {
  orderId: string;
  reference: string;
  /** Minor units, taken from the frozen quote (never from the browser). */
  amount: number;
  currency: string;
  customerEmail: string;
  productName: string;
  productDescription: string;
  successUrl: string;
  cancelUrl: string;
  expiresAt: Date;
  /** Same key for the same order + quote: a double click never creates two sessions. */
  idempotencyKey: string;
  /** Set when the payment renews a delivered RDP instead of paying a new order. */
  renewalId?: string;
};

export type CheckoutSession = { sessionId: string; url: string; expiresAt: Date };

export type RefundRequest = {
  paymentIntentId: string;
  /** Minor units; omitted for a full refund. */
  amount?: number;
  reason: string;
  idempotencyKey: string;
};

export type ParsedWebhook = { event: PaymentEvent; payload: unknown };

export class WebhookSignatureError extends Error {
  constructor() {
    super("Invalid webhook signature");
    this.name = "WebhookSignatureError";
  }
}

export interface PaymentProvider {
  readonly name: ProviderName;
  createCheckout(request: CheckoutRequest): Promise<CheckoutSession>;
  /** Closes a payment page that should no longer accept payments. */
  expireCheckout(sessionId: string): Promise<void>;
  refund(request: RefundRequest): Promise<{ refundId: string }>;
  /** Verifies the signature and normalizes the event. Throws WebhookSignatureError. */
  parseWebhook(rawBody: string, signature: string | null): Promise<ParsedWebhook>;
}
