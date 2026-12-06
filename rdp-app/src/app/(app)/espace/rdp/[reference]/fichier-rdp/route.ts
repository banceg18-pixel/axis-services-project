import { canUseAccess } from "@/domain/customer-status";
import { buildRdpFile } from "@/domain/provisioning";
import { prisma } from "@/lib/db";
import { recordOrderEvent } from "@/server/order-state";
import { getCurrentUser } from "@/server/session";

// Remote Desktop connection file of a running RDP: address and user
// prefilled, never the password (docs/RDPFLEX_SPEC.md §8).

export async function GET(_request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const order = await prisma.order.findFirst({
    where: { reference, userId: user.id },
    select: { id: true, status: true, servers: { where: { status: "ready" }, orderBy: { attempt: "desc" }, take: 1 } },
  });
  const server = order?.servers[0];
  if (!order || !canUseAccess(order.status) || !server?.ipv4 || !server.username) return new Response("Not found", { status: 404 });

  await recordOrderEvent(prisma, { orderId: order.id, serverId: server.id, type: "server.rdp_file_downloaded", actor: { type: "customer", id: user.id } });
  return new Response(buildRdpFile({ host: server.ipv4, port: server.rdpPort, username: server.username }), {
    headers: {
      "content-type": "application/x-rdp; charset=utf-8",
      "content-disposition": `attachment; filename="${server.hostname}.rdp"`,
      "cache-control": "private, no-store",
    },
  });
}
