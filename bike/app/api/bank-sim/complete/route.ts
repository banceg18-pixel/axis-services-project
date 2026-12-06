import { NextResponse } from "next/server";
import { isLiveBridge } from "@/lib/bridge.server";
import { signToken, verifyToken } from "@/lib/token.server";
import type { Order } from "@/lib/orders";

export const runtime = "nodejs";

function originOf(request: Request): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return host ? `${proto}://${host}` : new URL(request.url).origin;
}

/**
 * LOCAL/SANDBOX ONLY. Simulates the payer validating (or refusing) the transfer
 * at their bank. Verifies the signed order token, then issues a server-SIGNED
 * result token (paid/failed) that the return page can trust — the stateless,
 * serverless-safe equivalent of the Bridge webhook. Disabled in live mode.
 */
export async function POST(request: Request) {
  if (isLiveBridge()) {
    return NextResponse.json({ ok: false, message: "Not available in live mode." }, { status: 404 });
  }

  let body: { orderToken?: string; decision?: "approve" | "decline" };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const order = verifyToken<Order>(body.orderToken ?? null);
  if (!order) {
    return NextResponse.json({ ok: false, message: "Invalid or tampered payment token." }, { status: 400 });
  }

  const approve = body.decision !== "decline";
  const result: Order = {
    ...order,
    status: approve ? "paid" : "failed",
    bridgeStatus: approve ? "ACSC" : "RJCT",
    updatedAt: new Date().toISOString(),
    ...(approve ? { paidAt: new Date().toISOString() } : {}),
  };

  const resultToken = signToken(result);
  return NextResponse.json({
    ok: true,
    callbackUrl: `${originOf(request)}/checkout/return?r=${encodeURIComponent(resultToken)}`,
  });
}
