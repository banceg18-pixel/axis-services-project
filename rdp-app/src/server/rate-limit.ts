import "server-only";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/lib/db";

// Fixed-window rate limits for the application actions (docs/RDPFLEX_SPEC.md
// §12: order funnel, payment, sensitive customer actions). Stored in the same
// table as Better Auth's own limits (key prefix "app:"), so every web process
// shares them. One atomic upsert per check.

export type RateLimit = { name: string; max: number; windowSeconds: number };

export const LIMITS = {
  quote: { name: "quote", max: 30, windowSeconds: 600 },
  checkout: { name: "checkout", max: 10, windowSeconds: 600 },
  renewal: { name: "renewal", max: 10, windowSeconds: 600 },
} as const satisfies Record<string, RateLimit>;

/** Client address as seen by the reverse proxy (Caddy sets X-Forwarded-For). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** true when the call is allowed; counts it. */
export async function hit(limit: RateLimit, subject: string): Promise<boolean> {
  if (process.env.AUTH_RATE_LIMIT === "off") return true;
  const key = `app:${limit.name}:${subject}`;
  const now = Date.now();
  const windowStart = now - limit.windowSeconds * 1000;
  // New window when the last request is older than the window, else +1.
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO rate_limits (id, key, count, last_request) VALUES (${randomUUID()}, ${key}, 1, ${now})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN rate_limits.last_request < ${windowStart} THEN 1 ELSE rate_limits.count + 1 END,
      last_request = CASE WHEN rate_limits.last_request < ${windowStart} THEN ${now} ELSE rate_limits.last_request END
    RETURNING count`;
  return (rows[0]?.count ?? 0) <= limit.max;
}
