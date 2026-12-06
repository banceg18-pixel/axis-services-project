import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/bridge.server";
import { processBridgeEvent, type BridgeEvent } from "@/lib/bridgeEvents.server";

export const runtime = "nodejs";

/**
 * Bridge webhook receiver — the authoritative signal that a payment happened.
 *
 * Verifies the "BridgeApi-Signature" header (HMAC-SHA256 over the RAW body) and
 * applies the event to the order store. Returns 2xx so Bridge stops retrying.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("BridgeApi-Signature") ?? request.headers.get("bridgeapi-signature");

  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ ok: false, message: "Invalid signature" }, { status: 401 });
  }

  let event: BridgeEvent;
  try {
    event = JSON.parse(raw) as BridgeEvent;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON" }, { status: 400 });
  }

  try {
    const result = await processBridgeEvent(event);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    // Acknowledge so Bridge doesn't hammer retries; log would go here.
    return NextResponse.json({ ok: true, handled: false });
  }
}
