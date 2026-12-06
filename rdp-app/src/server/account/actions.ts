"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canUseAccess } from "@/domain/customer-status";
import { decryptSecret } from "@/lib/crypto";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { env, appUrl } from "@/lib/env";
import { verifyPassword } from "@/lib/password";
import { AdminAlertEmail } from "@/emails/OrderEmails";
import { translator } from "@/i18n/translator";
import { recordOrderEvent } from "@/server/order-state";
import { liveServer, rebootServer } from "@/server/servers/operations";
import { getCurrentUser } from "@/server/session";
import { createElement } from "react";

// Customer space actions. Every action checks the session and that the
// order belongs to the customer; sensitive ones are rate-limited and written
// to the order timeline (visible in the admin).

export type AccountActionState = { status: "idle" | "success" | "error"; message?: string; password?: string; errors?: Record<string, string> };

const t = () => translator();
const WINDOW_MS = 15 * 60_000;

async function ownedOrder(reference: string) {
  const user = await getCurrentUser();
  if (!user) return null;
  const order = await prisma.order.findFirst({ where: { reference, userId: user.id }, select: { id: true, reference: true, status: true } });
  return order ? { user, order } : null;
}

/** Shows the RDP administrator password after the customer re-enters the account password. */
export async function revealPasswordAction(_prev: AccountActionState, form: FormData): Promise<AccountActionState> {
  const owned = await ownedOrder(String(form.get("reference") ?? ""));
  if (!owned || !canUseAccess(owned.order.status)) return { status: "error", message: t()("space.server.revealWrong") };
  const { user, order } = owned;

  const failures = await prisma.serverEvent.count({
    where: { type: "server.password_reveal_failed", actorId: user.id, createdAt: { gte: new Date(Date.now() - WINDOW_MS) } },
  });
  if (failures >= 5) return { status: "error", message: t()("space.server.revealLimited") };

  const account = await prisma.account.findFirst({ where: { userId: user.id, providerId: "credential" }, select: { password: true } });
  const password = String(form.get("password") ?? "");
  const ok = Boolean(account?.password) && password.length > 0 && (await verifyPassword({ hash: account?.password as string, password }));
  const server = await liveServer(order.id);
  if (!ok || !server?.passwordEnc) {
    await recordOrderEvent(prisma, { orderId: order.id, type: "server.password_reveal_failed", actor: { type: "customer", id: user.id } });
    return { status: "error", message: t()("space.server.revealWrong") };
  }
  await recordOrderEvent(prisma, { orderId: order.id, serverId: server.id, type: "server.password_revealed", actor: { type: "customer", id: user.id } });
  return { status: "success", password: decryptSecret(server.passwordEnc) };
}

export async function rebootAction(_prev: AccountActionState, form: FormData): Promise<AccountActionState> {
  const owned = await ownedOrder(String(form.get("reference") ?? ""));
  if (!owned || !canUseAccess(owned.order.status)) return { status: "error", message: t()("space.server.rebootFailed") };
  const recent = await prisma.serverEvent.count({
    where: { orderId: owned.order.id, type: "server.reboot", createdAt: { gte: new Date(Date.now() - 5 * 60_000) } },
  });
  if (recent > 0) return { status: "error", message: t()("space.server.rebootLimited") };
  try {
    const ok = await rebootServer({ orderId: owned.order.id, actor: { type: "customer", id: owned.user.id } });
    return ok ? { status: "success", message: t()("space.server.rebootDone") } : { status: "error", message: t()("space.server.rebootFailed") };
  } catch {
    return { status: "error", message: t()("space.server.rebootFailed") };
  }
}

const nameSchema = z.object({ name: z.string().trim().min(2, "2 caractères minimum").max(80) });

export async function updateNameAction(_prev: AccountActionState, form: FormData): Promise<AccountActionState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error" };
  const parsed = nameSchema.safeParse({ name: form.get("name") });
  if (!parsed.success) return { status: "error", errors: { name: parsed.error.issues[0]?.message ?? "" } };
  await prisma.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
  revalidatePath("/espace", "layout");
  return { status: "success", message: t()("space.account.saved") };
}

const supportSchema = z.object({
  reference: z.string().trim().max(20).optional(),
  subject: z.string().trim().min(3, "3 caractères minimum").max(120),
  message: z.string().trim().min(10, "10 caractères minimum").max(5000),
});

export async function supportAction(_prev: AccountActionState, form: FormData): Promise<AccountActionState> {
  const user = await getCurrentUser();
  if (!user) return { status: "error" };
  const parsed = supportSchema.safeParse({ reference: form.get("reference") || undefined, subject: form.get("subject"), message: form.get("message") });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: t()("space.errors.invalid"), errors };
  }
  const recent = await prisma.supportRequest.count({ where: { userId: user.id, createdAt: { gte: new Date(Date.now() - 3_600_000) } } });
  if (recent >= 5) return { status: "error", message: t()("space.support.tooMany") };

  const order = parsed.data.reference
    ? await prisma.order.findFirst({ where: { reference: parsed.data.reference, userId: user.id }, select: { id: true, reference: true } })
    : null;
  const request = await prisma.supportRequest.create({
    data: { userId: user.id, orderId: order?.id ?? null, subject: parsed.data.subject, message: parsed.data.message },
  });
  if (order) {
    await recordOrderEvent(prisma, { orderId: order.id, type: "support.request", actor: { type: "customer", id: user.id }, message: parsed.data.subject, data: { supportRequestId: request.id } });
  }

  const lines = [
    `De : ${user.name} <${user.email}>`,
    order ? `RDP : commande ${order.reference}` : "Sans RDP précis",
    `Sujet : ${parsed.data.subject}`,
    ...parsed.data.message.split(/\r?\n/).filter(Boolean),
  ];
  for (const to of env().ADMIN_EMAILS) {
    await sendEmail({
      to,
      replyTo: user.email,
      subject: `[Support RDPFlex] ${parsed.data.subject}`,
      template: "support.request",
      userId: user.id,
      orderId: order?.id,
      react: createElement(AdminAlertEmail, { title: `Support : ${parsed.data.subject}`, lines, url: order ? appUrl(`/admin/orders/${order.reference}`) : appUrl("/admin/support") }),
    });
  }
  revalidatePath("/espace/support");
  return { status: "success", message: t()("space.support.sent", { email: user.email }) };
}
