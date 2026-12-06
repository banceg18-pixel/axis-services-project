import "server-only";
import { env } from "@/lib/env";
import { mockPaymentProvider } from "./mock";
import type { PaymentProvider, ProviderName } from "./provider";
import { stripePaymentProvider } from "./stripe";

/**
 * Provider for new payments (PAYMENTS_MODE), or the one that handled an
 * existing payment (refunds always go back to the original provider).
 */
export function getPaymentProvider(name?: string): PaymentProvider {
  const mode: ProviderName = name === "stripe" || name === "mock" ? name : env().PAYMENTS_MODE;
  return mode === "stripe" ? stripePaymentProvider : mockPaymentProvider;
}
