"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { refundOrderAction } from "@/server/admin/order-actions";
import { FormFeedback, useActionForm } from "./FormParts";

/** Refund with a mandatory reason and an explicit confirmation (audited). */
export function RefundForm({ reference, remaining }: { reference: string; remaining: string }) {
  const { state, onSubmit, pending, errors: e } = useActionForm(refundOrderAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="reference" value={reference} />
      <Field
        label="Montant (vide = remboursement total)"
        name="amount"
        inputMode="decimal"
        placeholder={remaining}
        hint={`Reste remboursable : ${remaining}`}
        error={e.amount}
      />
      <Textarea label="Motif" name="reason" required error={e.reason} hint="Enregistré dans le journal d'audit et la chronologie de la commande." />
      <Checkbox name="confirm" label="Je confirme le remboursement : il est irréversible." error={e.confirm} />
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Remboursement…" variant="danger" className="md:w-auto md:self-start">
        Rembourser
      </SubmitButton>
    </form>
  );
}
