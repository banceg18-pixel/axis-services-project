import { prisma } from "@/lib/db";

// Health check for the uptime monitor (docs/RUNBOOK.md): database reachable
// and background worker alive. 200 when everything is fine, 503 otherwise.
// Nothing sensitive in the answer.

export const dynamic = "force-dynamic";

const WORKER_STALE_MS = 2 * 60_000;

export async function GET() {
  let database = false;
  let workerSeen: string | null = null;
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = true;
    const beat = await prisma.systemStatus.findUnique({ where: { key: "worker.heartbeat" } });
    workerSeen = (beat?.value as { at?: string } | null)?.at ?? null;
  } catch {
    database = false;
  }
  const worker = workerSeen !== null && Date.now() - new Date(workerSeen).getTime() < WORKER_STALE_MS;
  const ok = database && worker;
  return Response.json({ status: ok ? "ok" : "degraded", database, worker }, { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } });
}
