import { createHmac } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { verifyWebhook } from "@/domain/webhook-signature";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { resetClockCache } from "@/server/clock";
import { runLifecycle } from "@/server/lifecycle/sweep";
import { simulationAllowed } from "@/server/settings";

// Test bench for the end-to-end lifecycle scenario (docs/RDPFLEX_SPEC.md §13,
// phase 6): sets the simulated clock and runs the lifecycle at once, instead
// of waiting for the worker's minute. Never available in production; the
// request must be signed with a key derived from AUTH_SECRET.

const bodySchema = z.object({ clockOffsetHours: z.number().min(0).max(24 * 400).optional() });

function devApiSecret(): string {
  return createHmac("sha256", env().AUTH_SECRET).update("rdpflex-dev-api").digest("hex");
}

export async function POST(request: Request) {
  if (!simulationAllowed()) return new Response("Not found", { status: 404 });
  const raw = await request.text();
  if (!verifyWebhook(raw, request.headers.get("x-rdpflex-signature"), devApiSecret(), Math.floor(Date.now() / 1000))) {
    return new Response("Invalid signature", { status: 400 });
  }
  const parsed = bodySchema.safeParse(JSON.parse(raw || "{}"));
  if (!parsed.success) return new Response("Invalid body", { status: 400 });

  if (parsed.data.clockOffsetHours !== undefined) {
    const value = parsed.data.clockOffsetHours as Prisma.InputJsonValue;
    await prisma.setting.upsert({
      where: { key: "simulation.clockOffsetHours" },
      update: { value },
      create: { key: "simulation.clockOffsetHours", value },
    });
    resetClockCache();
  }
  const report = await runLifecycle({ waitMs: 20_000 });
  return Response.json({ report });
}
