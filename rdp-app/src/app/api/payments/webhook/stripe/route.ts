import { handleWebhook } from "../handle";

// Stripe webhook endpoint (configure it in the Stripe Dashboard or with the
// Stripe CLI: `stripe listen --forward-to localhost:3000/api/payments/webhook/stripe`).
export async function POST(request: Request) {
  return handleWebhook(request, "stripe", "stripe-signature");
}
