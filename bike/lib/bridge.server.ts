import crypto from "node:crypto";
import { toAmountString } from "@/lib/money";

/**
 * Bridge Payment Initiation client (Option 2 — platform-initiated transfer).
 *
 * Real Bridge API (https://api.bridgeapi.io/v3) is used when BRIDGE_CLIENT_ID +
 * BRIDGE_CLIENT_SECRET are configured. Otherwise a local SANDBOX simulator is
 * used so the whole flow runs end-to-end locally. Switching to real Bridge is
 * just setting the env vars — no code change.
 *
 * Docs: POST /v3/payment/payment-requests -> { id, url }; webhooks
 * payment.transaction.created / .updated; signature header "BridgeApi-Signature"
 * (v1=<HMAC-SHA256(rawBody, secret) hex, uppercased>).
 */

const API_URL = process.env.BRIDGE_API_URL || "https://api.bridgeapi.io";
const VERSION = process.env.BRIDGE_VERSION || "2025-01-15";
const CLIENT_ID = process.env.BRIDGE_CLIENT_ID || "";
const CLIENT_SECRET = process.env.BRIDGE_CLIENT_SECRET || "";
const WEBHOOK_SECRET = process.env.BRIDGE_WEBHOOK_SECRET || "sim-webhook-secret-dev";
const BENEFICIARY_NAME = process.env.BRIDGE_BENEFICIARY_NAME || "FoxBike SAS";
const BENEFICIARY_IBAN = process.env.BRIDGE_BENEFICIARY_IBAN || "FR7630006000011234567890189";
const PROVIDER_ID = process.env.BRIDGE_PROVIDER_ID; // optional pre-selected bank

export function isLiveBridge(): boolean {
  return Boolean(CLIENT_ID && CLIENT_SECRET);
}

export function bridgeMode(): "live" | "sandbox-sim" {
  return isLiveBridge() ? "live" : "sandbox-sim";
}

export const beneficiary = { name: BENEFICIARY_NAME, iban: BENEFICIARY_IBAN };

interface CreateParams {
  orderId: string; // our client_reference
  amount: number; // EUR
  label: string;
  callbackUrl: string;
  user: { firstName: string; lastName: string };
  appOrigin: string; // for the local simulator redirect URL
}

export interface PaymentRequestResult {
  id: string;
  url: string;
}

/** Create a Bridge payment request (bank transfer) and get the bank redirect URL. */
export async function createPaymentRequest(p: CreateParams): Promise<PaymentRequestResult> {
  if (!isLiveBridge()) {
    // Local simulator: return a URL to our in-app "bank" page.
    const id = `pr_sim_${crypto.randomBytes(6).toString("hex")}`;
    return { id, url: `${p.appOrigin}/bank-sim/${id}` };
  }

  const body: Record<string, unknown> = {
    callback_url: p.callbackUrl,
    client_reference: p.orderId,
    user: {
      first_name: p.user.firstName,
      last_name: p.user.lastName,
      external_reference: p.orderId,
    },
    transactions: [
      {
        amount: toAmountString(p.amount),
        currency: "EUR",
        label: p.label,
        client_reference: p.orderId,
        end_to_end_id: p.orderId.replace(/[^A-Za-z0-9]/g, "").slice(0, 35),
        beneficiary: { company_name: BENEFICIARY_NAME, iban: BENEFICIARY_IBAN },
      },
    ],
  };
  if (PROVIDER_ID) body.provider_id = Number(PROVIDER_ID);

  const res = await fetch(`${API_URL}/v3/payment/payment-requests`, {
    method: "POST",
    headers: {
      "Bridge-Version": VERSION,
      "Client-Id": CLIENT_ID,
      "Client-Secret": CLIENT_SECRET,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Bridge payment-request failed (${res.status}): ${text}`);
  }
  const data = (await res.json()) as { id: string; url: string };
  return { id: data.id, url: data.url };
}

/** Fetch a payment request's current status from Bridge (live only). */
export async function getPaymentRequestStatus(id: string): Promise<string | null> {
  if (!isLiveBridge()) return null;
  const res = await fetch(`${API_URL}/v3/payment/payment-requests/${id}`, {
    headers: {
      "Bridge-Version": VERSION,
      "Client-Id": CLIENT_ID,
      "Client-Secret": CLIENT_SECRET,
    },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { status?: string };
  return data.status ?? null;
}

/* ------------------------------------------------------------------ */
/* Webhook signature (BridgeApi-Signature: v1=<HMAC-SHA256 hex upper>) */
/* ------------------------------------------------------------------ */

export function signWebhookBody(rawBody: string): string {
  const hex = crypto.createHmac("sha256", WEBHOOK_SECRET).update(rawBody, "utf8").digest("hex").toUpperCase();
  return `v1=${hex}`;
}

export function verifyWebhookSignature(rawBody: string, header: string | null): boolean {
  if (!header) return false;
  const expected = crypto.createHmac("sha256", WEBHOOK_SECRET).update(rawBody, "utf8").digest("hex").toUpperCase();
  const provided = header
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.startsWith("v1="))
    .map((part) => part.slice(3).toUpperCase());
  const expBuf = Buffer.from(expected);
  return provided.some((sig) => {
    const sigBuf = Buffer.from(sig);
    return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
  });
}
