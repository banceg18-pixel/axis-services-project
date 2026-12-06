import "server-only";
import { prisma } from "@/lib/db";

// Reads of the customer space, always scoped to the signed-in customer.

export async function customerOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId, status: { not: "draft" } },
    include: {
      location: true,
      offer: { select: { name: true } },
      servers: { where: { status: { in: ["ready", "suspended", "deleted"] } }, orderBy: { attempt: "desc" }, take: 1 },
      payments: { where: { status: "disputed" }, select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function customerOrder(userId: string, reference: string) {
  return prisma.order.findFirst({
    where: { userId, reference },
    include: {
      location: true,
      offer: { select: { name: true } },
      servers: { where: { status: { in: ["ready", "suspended", "deleted"] } }, orderBy: { attempt: "desc" }, take: 1 },
      payments: { where: { status: "disputed" }, select: { id: true } },
      renewals: { where: { status: { in: ["applied", "paid", "pending_payment"] } }, orderBy: { createdAt: "desc" } },
    },
  });
}

export type CustomerOrder = NonNullable<Awaited<ReturnType<typeof customerOrder>>>;
