import "server-only";
import { prisma } from "@/lib/db";
import { recordOrderEvent } from "@/server/order-state";
import { sendAdminAlert } from "@/server/notifications";

// Abuse reports (docs/RDPFLEX_SPEC.md §12): each report is linked to the RDP
// using the reported IP address, and every admin is alerted by email. The
// admin suspends the server in one click from /admin/abuse.

export type AbuseSource = "email" | "form" | "provider";

export async function createAbuseReport(input: { source: AbuseSource; reportedIp: string | null; reporterEmail: string | null; description: string }) {
  const ip = input.reportedIp?.trim() || null;
  const server = ip
    ? await prisma.server.findFirst({
        where: { OR: [{ ipv4: ip }, { ipv6: ip }], status: { in: ["ready", "suspended"] } },
        orderBy: { createdAt: "desc" },
        include: { order: { select: { id: true, reference: true } } },
      })
    : null;
  const report = await prisma.abuseReport.create({
    data: { source: input.source, reportedIp: ip, reporterEmail: input.reporterEmail?.trim() || null, description: input.description.trim(), serverId: server?.id ?? null },
  });
  if (server) {
    await recordOrderEvent(prisma, {
      orderId: server.order.id,
      serverId: server.id,
      type: "abuse.reported",
      actor: { type: "system" },
      message: input.description.slice(0, 200),
      data: { abuseReportId: report.id, source: input.source },
    });
  }
  await sendAdminAlert({
    title: server ? `Signalement d'abus — ${server.order.reference}` : `Signalement d'abus — IP ${ip ?? "inconnue"}`,
    lines: [
      `Source : ${input.source}${input.reporterEmail ? ` (${input.reporterEmail})` : ""}.`,
      server ? `RDP concerné : ${server.hostname} (${ip}).` : "Aucun RDP actif ne correspond à cette adresse.",
      input.description.slice(0, 1000),
      "Suspension immédiate possible depuis Back-office → Abus.",
    ],
    reference: server?.order.reference ?? null,
  });
  return report;
}
