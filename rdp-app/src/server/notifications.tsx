import "server-only";
import { AdminAlertEmail } from "@/emails/OrderEmails";
import {
  buildDeletedEmail,
  buildDeliveryFailedEmail,
  buildOrderReceivedEmail,
  buildRdpReadyEmail,
  buildReactivatedEmail,
  buildReminderEmail,
  buildRenewedEmail,
  buildSuspendedEmail,
  type BuiltEmail,
} from "@/emails/builders";
import { deletionDate } from "@/domain/lifecycle";
import { localize } from "@/domain/localized";
import { formatMoney, isCurrency } from "@/domain/money";
import type { PaymentEvent, PaymentNotification } from "@/domain/payment-events";
import { decryptSecret } from "@/lib/crypto";
import { prisma } from "@/lib/db";
import { sendEmail, type SendEmailResult } from "@/lib/email";
import { appUrl, env } from "@/lib/env";
import { translator } from "@/i18n/translator";
import { recordOrderEvent } from "@/server/order-state";
import { getSettings } from "@/server/settings";

// Emails triggered by order, payment and server events (docs/RDPFLEX_SPEC.md
// §8). Each sent email is also written to the order timeline.

const orderInclude = {
  user: { select: { id: true, email: true, name: true } },
  location: true,
  offer: { select: { name: true } },
} as const;

async function sendToCustomer(order: { id: string; user: { id: string; email: string } }, email: BuiltEmail): Promise<SendEmailResult> {
  const result = await sendEmail({
    to: order.user.email,
    subject: email.subject,
    template: email.template,
    react: email.react,
    attachments: email.attachments,
    userId: order.user.id,
    orderId: order.id,
  });
  await recordOrderEvent(prisma, {
    orderId: order.id,
    type: result.status === "failed" ? "email.failed" : "email.sent",
    actor: { type: "system" },
    message: email.template,
    data: { template: email.template, status: result.status },
  }).catch((e: unknown) => console.error("[email] timeline:", e));
  return result;
}

const money = (amount: number, currency: string) => formatMoney(amount, isCurrency(currency) ? currency : "EUR");

/** "Order received, delivery in progress" (trigger: payment confirmed). */
export async function sendOrderReceivedEmail(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: orderInclude });
  if (!order) return;
  const t = translator();
  await sendToCustomer(
    order,
    buildOrderReceivedEmail(t, {
      customerName: order.user.name,
      reference: order.reference,
      amount: money(order.amount, order.currency),
      configuration: `${order.offer ? localize(order.offer.name) : t("order.custom")} · ${t("order.resources", { vcpu: order.vcpu, ram: order.ramGb, disk: order.diskGb })}`,
      city: localize(order.location.city),
      durationDays: order.durationDays,
      orderUrl: appUrl(`/commande/${order.reference}`),
    }),
  );
}

/** "Your RDP is ready": access, .rdp file and short guide (trigger: order active). */
export async function sendRdpReadyEmail(serverId: string): Promise<SendEmailResult | null> {
  const server = await prisma.server.findUnique({ where: { id: serverId }, include: { order: { include: orderInclude } } });
  if (!server?.ipv4 || !server.username || !server.expiresAt) return null;
  const settings = await getSettings();
  const password = settings["emails.passwordInEmail"] && server.passwordEnc ? decryptSecret(server.passwordEnc) : null;
  return sendToCustomer(
    server.order,
    buildRdpReadyEmail(translator(), {
      customerName: server.order.user.name,
      hostname: server.hostname,
      city: localize(server.order.location.city),
      ipv4: server.ipv4,
      port: server.rdpPort,
      username: server.username,
      password,
      windowsVersion: server.windowsVersion,
      expiresAt: server.expiresAt,
      spaceUrl: appUrl(`/espace/rdp/${server.order.reference}`),
      guideUrl: appUrl("/guide"),
    }),
  );
}

/** Delivery failed on every provider; the refund is on its way. */
export async function sendDeliveryFailedEmail(orderId: string): Promise<void> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: orderInclude });
  if (!order) return;
  await sendToCustomer(
    order,
    buildDeliveryFailedEmail(translator(), {
      customerName: order.user.name,
      reference: order.reference,
      city: localize(order.location.city),
      amount: money(order.amount, order.currency),
      orderUrl: appUrl(`/commande/${order.reference}`),
    }),
  );
}

export type LifecycleEmail =
  | { kind: "reminder"; daysLeft: number }
  | { kind: "suspended"; byUs?: boolean; reason?: string | null }
  | { kind: "reactivated" }
  | { kind: "deleted"; byUs?: boolean }
  | { kind: "renewed"; amount: number; currency: string; days: number; reactivated: boolean };

/** Reminders, suspension, reactivation, deletion and renewal emails of a delivered RDP. */
export async function sendLifecycleEmail(serverId: string, email: LifecycleEmail, now: Date): Promise<void> {
  const server = await prisma.server.findUnique({ where: { id: serverId }, include: { order: { include: orderInclude } } });
  if (!server?.expiresAt) return;
  const t = translator();
  const { order } = server;
  const settings = await getSettings();
  const base = {
    customerName: order.user.name,
    hostname: server.hostname,
    city: localize(order.location.city),
    expiresAt: server.expiresAt,
    deleteAt: deletionDate(server.expiresAt, settings["lifecycle.gracePeriodDays"]),
    renewUrl: appUrl(`/espace/rdp/${order.reference}/renouveler`),
  };
  const spaceUrl = appUrl(`/espace/rdp/${order.reference}`);
  let built: BuiltEmail;
  switch (email.kind) {
    case "reminder":
      built = buildReminderEmail(t, { ...base, daysLeft: email.daysLeft });
      break;
    case "suspended":
      built = buildSuspendedEmail(t, { ...base, byUs: email.byUs, reason: email.reason });
      break;
    case "reactivated":
      built = buildReactivatedEmail(t, { customerName: base.customerName, hostname: base.hostname, expiresAt: server.expiresAt, spaceUrl });
      break;
    case "deleted":
      built = buildDeletedEmail(t, { customerName: base.customerName, hostname: base.hostname, date: now, byUs: email.byUs, orderUrl: appUrl("/commander") });
      break;
    case "renewed":
      built = buildRenewedEmail(t, {
        customerName: base.customerName,
        hostname: base.hostname,
        amount: money(email.amount, email.currency),
        days: email.days,
        newExpiry: server.expiresAt,
        reactivated: email.reactivated,
        spaceUrl,
      });
      break;
  }
  await sendToCustomer(order, built);
}

/** Operational alert to every address in ADMIN_EMAILS. */
export async function sendAdminAlert(input: { title: string; lines: string[]; reference?: string | null }): Promise<void> {
  const url = input.reference ? appUrl(`/admin/orders/${input.reference}`) : null;
  for (const to of env().ADMIN_EMAILS) {
    await sendEmail({ to, subject: `[RDPFlex] ${input.title}`, template: "admin.alert", react: <AdminAlertEmail title={input.title} lines={input.lines} url={url} /> });
  }
}

export async function notifyPayment(
  kinds: PaymentNotification[],
  ctx: { orderId: string | null; reference: string | null; event: PaymentEvent },
): Promise<void> {
  const ref = ctx.reference ?? "référence inconnue";
  for (const kind of new Set(kinds)) {
    if (kind === "customer.order_received" && ctx.orderId) await sendOrderReceivedEmail(ctx.orderId);
    if (kind === "admin.dispute") {
      await sendAdminAlert({
        title: `Litige ouvert sur la commande ${ref}`,
        lines: [
          "Un client conteste son paiement auprès de sa banque.",
          "Le RDP est suspendu automatiquement s'il était actif ; la livraison est bloquée sinon.",
          `Événement : ${ctx.event.kind} (${ctx.event.id}).`,
        ],
        reference: ctx.reference,
      });
    }
    if (kind === "admin.payment_anomaly") {
      await sendAdminAlert({
        title: `Anomalie de paiement — ${ref}`,
        lines: [
          "Un événement de paiement ne correspond pas à l'état attendu (montant, devise, commande inconnue ou déjà traitée).",
          "Aucune livraison n'a été déclenchée. Vérifiez la commande et le tableau de bord du prestataire de paiement.",
          `Événement : ${ctx.event.kind} (${ctx.event.id}).`,
        ],
        reference: ctx.reference,
      });
    }
  }
}
