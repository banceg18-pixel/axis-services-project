import "server-only";
import type { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { auditDiff } from "@/domain/audit";
import { prisma } from "@/lib/db";
import type { CurrentUser } from "@/server/session";

type Snapshot = Record<string, unknown> | null;

/** Appends an entry to audit_logs (who, what, when, on which object, from where). */
export async function recordAudit(input: {
  actor: CurrentUser | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  before?: Snapshot;
  after?: Snapshot;
  reason?: string | null;
}): Promise<void> {
  const diff = auditDiff(input.before ?? null, input.after ?? null);
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  await prisma.auditLog.create({
    data: {
      actorId: input.actor?.id,
      actorEmail: input.actor?.email,
      actorRole: input.actor?.role,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      before: (diff.before ?? undefined) as Prisma.InputJsonValue | undefined,
      after: (diff.after ?? undefined) as Prisma.InputJsonValue | undefined,
      reason: input.reason ?? null,
      ip,
    },
  });
}
