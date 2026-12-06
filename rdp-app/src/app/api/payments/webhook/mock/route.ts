import { handleWebhook } from "../handle";

// Webhooks of the simulated provider (test mode only), signed like Stripe's.
export async function POST(request: Request) {
  return handleWebhook(request, "mock", "x-rdpflex-signature");
}
