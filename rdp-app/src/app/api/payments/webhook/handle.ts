import "server-only";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { processPaymentEvent } from "@/server/payments/events";
import { getPaymentProvider } from "@/server/payments";
import { WebhookSignatureError, type ProviderName } from "@/server/payments/provider";

// Shared webhook handling: signature check, idempotent processing, and a
// status code the provider understands (5xx = retry later).
export async function handleWebhook(request: Request, provider: ProviderName, signatureHeader: string): Promise<NextResponse> {
  if (env().PAYMENTS_MODE !== provider) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const rawBody = await request.text();
  if (rawBody.length > 256_000) return NextResponse.json({ error: "Payload too large" }, { status: 413 });

  let parsed;
  try {
    parsed = await getPaymentProvider(provider).parseWebhook(rawBody, request.headers.get(signatureHeader));
  } catch (error) {
    if (error instanceof WebhookSignatureError) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const result = await processPaymentEvent(provider, parsed.event, parsed.payload);
  if (result === "error") return NextResponse.json({ received: true, result }, { status: 500 });
  return NextResponse.json({ received: true, result });
}
