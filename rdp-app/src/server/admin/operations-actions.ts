"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrors, formToObject } from "@/domain/catalog-forms";
import { prisma } from "@/lib/db";
import { createAbuseReport } from "@/server/abuse";
import { recordAudit } from "@/server/audit";
import { sendRdpReadyEmail } from "@/server/notifications";
import { recordOrderEvent } from "@/server/order-state";
import { deleteServer, extendServer, liveServer, reactivateServer, rebootServer, ServerOperationError, suspendServer } from "@/server/servers/operations";
import { assertStaff } from "@/server/session";
import type { ActionState } from "./catalog-actions";

// Back-office operations on orders, RDPs, customers, abuse reports and
// support requests (docs/RDPFLEX_SPEC.md §9). Sensitive actions (suspend,
// delete, block) need a reason and an explicit confirmation; every action is
// written to the audit log. Support staff can read, annotate and answer;
// money and server actions are admin only.

const reason = z.string().trim().min(5, "Indiquez le motif (5 caractères minimum)").max(500);
const confirm = z.literal("on", { message: "Cochez la case pour confirmer" });

const invalid = (error: z.ZodError): ActionState => ({ status: "error", message: "Action non effectuée.", errors: fieldErrors(error) });

function failure(error: unknown): ActionState {
  if (error instanceof ServerOperationError) return { status: "error", message: error.message };
  console.error("[admin] operation failed:", error);
  return { status: "error", message: "L'opération a échoué. Consultez la chronologie de la commande." };
}

async function orderByReference(reference: string) {
  return prisma.order.findUnique({ where: { reference }, select: { id: true, reference: true, status: true, userId: true } });
}

// ------------------------------------------------------------------
// RDP actions (order page)
// ------------------------------------------------------------------

const serverActionSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("reboot"), reference: z.string().min(1) }),
  z.object({ op: z.literal("reactivate"), reference: z.string().min(1), reason }),
  z.object({ op: z.literal("suspend"), reference: z.string().min(1), reason, confirm, notify: z.literal("on").optional() }),
  z.object({ op: z.literal("delete"), reference: z.string().min(1), reason, confirm }),
  z.object({ op: z.literal("extend"), reference: z.string().min(1), reason, days: z.coerce.number({ message: "Nombre de jours" }).int().min(1).max(365) }),
]);

export async function serverOperationAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = serverActionSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const input = parsed.data;
  const order = await orderByReference(input.reference);
  if (!order) return { status: "error", message: "Commande introuvable." };
  const by = { type: "admin" as const, id: actor.id };
  const why = "reason" in input ? input.reason : undefined;

  let message: string;
  try {
    switch (input.op) {
      case "reboot":
        message = (await rebootServer({ orderId: order.id, actor: by })) ? "Redémarrage demandé." : "Le fournisseur a refusé le redémarrage.";
        break;
      case "suspend":
        await suspendServer({ orderId: order.id, actor: by, reason: input.reason, byUs: true, notify: input.notify === "on" });
        message = "RDP suspendu.";
        break;
      case "reactivate":
        await reactivateServer({ orderId: order.id, actor: by, reason: input.reason });
        message = "RDP réactivé.";
        break;
      case "delete":
        await deleteServer({ orderId: order.id, actor: by, reason: input.reason, byUs: true });
        message = "RDP supprimé chez le fournisseur.";
        break;
      case "extend": {
        const expiresAt = await extendServer({ orderId: order.id, days: input.days, actor: by, reason: input.reason, eventType: "server.goodwill_extension" });
        message = `Fin de location reportée au ${new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(expiresAt)}.`;
        break;
      }
    }
  } catch (error) {
    return failure(error);
  }
  await recordAudit({ actor, action: `server.${input.op}`, entityType: "order", entityId: order.id, before: { status: order.status }, after: { op: input.op, ...("days" in input ? { days: input.days } : {}) }, reason: why });
  revalidatePath(`/admin/orders/${order.reference}`);
  revalidatePath("/admin/servers");
  return { status: "success", message };
}

export async function resendAccessAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin", "support"]);
  const order = await orderByReference(String(form.get("reference") ?? ""));
  if (!order) return { status: "error", message: "Commande introuvable." };
  const server = await liveServer(order.id);
  if (!server || order.status !== "active") return { status: "error", message: "Aucun RDP actif pour cette commande." };
  const result = await sendRdpReadyEmail(server.id);
  await recordOrderEvent(prisma, { orderId: order.id, serverId: server.id, type: "admin.access_resent", actor: { type: "admin", id: actor.id } });
  await recordAudit({ actor, action: "order.resend_access", entityType: "order", entityId: order.id });
  revalidatePath(`/admin/orders/${order.reference}`);
  return result && result.status !== "failed" ? { status: "success", message: "Accès renvoyés au client." } : { status: "error", message: "L'e-mail n'a pas pu partir." };
}

// ------------------------------------------------------------------
// Customers
// ------------------------------------------------------------------

const notesSchema = z.object({ userId: z.string().min(1), notes: z.string().max(5000) });

export async function customerNotesAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin", "support"]);
  const parsed = notesSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const before = await prisma.user.findUnique({ where: { id: parsed.data.userId }, select: { internalNotes: true } });
  if (!before) return { status: "error", message: "Client introuvable." };
  await prisma.user.update({ where: { id: parsed.data.userId }, data: { internalNotes: parsed.data.notes.trim() || null } });
  await recordAudit({ actor, action: "customer.notes", entityType: "user", entityId: parsed.data.userId, before, after: { internalNotes: parsed.data.notes } });
  revalidatePath(`/admin/customers/${parsed.data.userId}`);
  return { status: "success", message: "Notes enregistrées." };
}

const blockSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("block"), userId: z.string().min(1), reason, confirm, suspendServers: z.literal("on").optional() }),
  z.object({ op: z.literal("unblock"), userId: z.string().min(1), reason }),
]);

export async function blockCustomerAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = blockSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const input = parsed.data;
  const user = await prisma.user.findUnique({ where: { id: input.userId }, select: { id: true, role: true, blockedAt: true, blockedReason: true } });
  if (!user) return { status: "error", message: "Client introuvable." };
  if (user.role !== "client") return { status: "error", message: "Un membre de l'équipe ne peut pas être bloqué ici." };

  let suspended = 0;
  if (input.op === "block") {
    await prisma.user.update({ where: { id: user.id }, data: { blockedAt: new Date(), blockedReason: input.reason } });
    if (input.suspendServers === "on") {
      const active = await prisma.order.findMany({ where: { userId: user.id, status: "active" }, select: { id: true } });
      for (const o of active) {
        await suspendServer({ orderId: o.id, actor: { type: "admin", id: actor.id }, reason: input.reason, byUs: true }).then(
          () => suspended++,
          (e: unknown) => console.error("[admin] block suspend:", e),
        );
      }
    }
  } else {
    await prisma.user.update({ where: { id: user.id }, data: { blockedAt: null, blockedReason: null } });
  }
  await recordAudit({
    actor,
    action: input.op === "block" ? "customer.block" : "customer.unblock",
    entityType: "user",
    entityId: user.id,
    before: { blockedAt: user.blockedAt?.toISOString() ?? null, blockedReason: user.blockedReason },
    after: { suspendedServers: suspended },
    reason: input.reason,
  });
  revalidatePath(`/admin/customers/${user.id}`);
  revalidatePath("/admin/customers");
  return { status: "success", message: input.op === "block" ? `Client bloqué${suspended ? `, ${suspended} RDP suspendu(s)` : ""}.` : "Client débloqué." };
}

// ------------------------------------------------------------------
// Abuse reports
// ------------------------------------------------------------------

const abuseCreateSchema = z.object({
  reportedIp: z.string().trim().max(64).optional(),
  reporterEmail: z.union([z.literal(""), z.email("Adresse e-mail invalide")]).optional(),
  description: z.string().trim().min(10, "Décrivez le signalement (10 caractères minimum)").max(5000),
  source: z.enum(["email", "provider"]),
});

export async function createAbuseReportAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin", "support"]);
  const parsed = abuseCreateSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const report = await createAbuseReport({
    source: parsed.data.source,
    reportedIp: parsed.data.reportedIp ?? null,
    reporterEmail: parsed.data.reporterEmail || null,
    description: parsed.data.description,
  });
  await recordAudit({ actor, action: "abuse.create", entityType: "abuse_report", entityId: report.id, after: { serverId: report.serverId } });
  revalidatePath("/admin/abuse");
  return { status: "success", message: report.serverId ? "Signalement enregistré et rattaché au RDP." : "Signalement enregistré (aucun RDP actif avec cette adresse)." };
}

const abuseDecisionSchema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("suspend"), reportId: z.string().min(1), reason, confirm }),
  z.object({ op: z.literal("dismiss"), reportId: z.string().min(1), reason }),
]);

export async function abuseDecisionAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = abuseDecisionSchema.safeParse(formToObject(form));
  if (!parsed.success) return invalid(parsed.error);
  const report = await prisma.abuseReport.findUnique({ where: { id: parsed.data.reportId }, include: { server: { select: { orderId: true, status: true } } } });
  if (!report) return { status: "error", message: "Signalement introuvable." };

  if (parsed.data.op === "suspend") {
    if (!report.server) return { status: "error", message: "Aucun RDP rattaché à ce signalement." };
    try {
      if (report.server.status === "ready") {
        await suspendServer({ orderId: report.server.orderId, actor: { type: "admin", id: actor.id }, reason: parsed.data.reason, byUs: true });
      }
    } catch (error) {
      return failure(error);
    }
  }
  await prisma.abuseReport.update({ where: { id: report.id }, data: { status: parsed.data.op === "suspend" ? "actioned" : "dismissed", handledById: actor.id } });
  await recordAudit({ actor, action: `abuse.${parsed.data.op}`, entityType: "abuse_report", entityId: report.id, before: { status: report.status }, reason: parsed.data.reason });
  revalidatePath("/admin/abuse");
  return { status: "success", message: parsed.data.op === "suspend" ? "RDP suspendu, signalement traité." : "Signalement classé sans suite." };
}

// ------------------------------------------------------------------
// Support requests
// ------------------------------------------------------------------

export async function supportStatusAction(form: FormData): Promise<void> {
  const actor = await assertStaff(["admin", "support"]);
  const id = String(form.get("id") ?? "");
  const status = form.get("status") === "closed" ? "closed" : "open";
  await prisma.supportRequest.update({ where: { id }, data: { status, handledById: actor.id } });
  await recordAudit({ actor, action: `support.${status}`, entityType: "support_request", entityId: id });
  revalidatePath("/admin/support");
}
