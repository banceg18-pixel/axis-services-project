import crypto from "node:crypto";

/**
 * Stateless signed tokens (HMAC-SHA256) for the serverless-safe payment flow.
 *
 * Vercel's serverless runtime is stateless and read-only, so order state can't
 * live in a shared file/DB without provisioning one. Instead we carry the order
 * in a server-SIGNED token: the client cannot forge or tamper with it (amounts
 * are fixed server-side), which gives the demo a server source-of-truth without
 * a database. In real Bridge production the webhook + DB path (already in the
 * repo) is used instead.
 */

const SECRET =
  process.env.APP_SECRET ||
  process.env.BRIDGE_WEBHOOK_SECRET ||
  "foxbike-dev-signing-secret";

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64url(s: string): Buffer {
  return Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

export function signToken(payload: unknown): string {
  const body = b64url(Buffer.from(JSON.stringify(payload), "utf8"));
  const sig = b64url(crypto.createHmac("sha256", SECRET).update(body).digest());
  return `${body}.${sig}`;
}

export function verifyToken<T>(token: string | null | undefined): T | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = b64url(crypto.createHmac("sha256", SECRET).update(body).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(fromB64url(body).toString("utf8")) as T;
  } catch {
    return null;
  }
}
