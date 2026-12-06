"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrors, formToObject } from "@/domain/catalog-forms";
import { prisma } from "@/lib/db";
import { recordAudit } from "@/server/audit";
import { RefundError, refundOrder } from "@/server/payments/refunds";
import { assertStaff } from "@/server/session";
import type { ActionState } from "./catalog-actions";

// Sensitive order actions: confirmation + reason, written to audit_logs
// (docs/RDPFLEX_SPEC.md §9).

const refundSchema = z.object({
  reference: z.string().min(1),
  reason: z.string().trim().min(5, "Indiquez le motif (5 caractères minimum)").max(500),
  confirm: z.literal("on", { message: "Cochez la case pour confirmer le remboursement" }),
  amount: z.preprocess(
    (v) => (typeof v === "string" && v.trim() !== "" ? Math.round(Number(v.replace(",", ".")) * 100) : undefined),
    z.number().int().positive("Montant invalide").optional(),
  ),
});

export async function refundOrderAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const actor = await assertStaff(["admin"]);
  const parsed = refundSchema.safeParse(formToObject(form));
  if (!parsed.success) return { status: "error", message: "Remboursement non effectué.", errors: fieldErrors(parsed.error) };
  const { reference, reason, amount } = parsed.data;

  const order = await prisma.order.findUnique({ where: { reference }, select: { id: true, status: true, amount: true } });
  if (!order) return { status: "error", message: "Commande introuvable." };

  try {
    const { refundId } = await refundOrder({ orderId: order.id, reason, amount, actor: { type: "admin", id: actor.id } });
    await recordAudit({
      actor,
      action: "order.refund",
      entityType: "order",
      entityId: order.id,
      before: { status: order.status },
      after: { refundId, amount: amount ?? "remaining" },
      reason,
    });
  } catch (error) {
    if (error instanceof RefundError) return { status: "error", message: error.message };
    console.error("[admin] refund failed:", error);
    return { status: "error", message: "Le prestataire de paiement a refusé le remboursement. Consultez les journaux." };
  }

  revalidatePath(`/admin/orders/${reference}`);
  revalidatePath("/admin/orders");
  return { status: "success", message: "Remboursement demandé. Le statut se met à jour à la confirmation du prestataire." };
}
