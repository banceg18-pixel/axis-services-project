"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { blockCustomerAction, customerNotesAction } from "@/server/admin/operations-actions";
import { FormFeedback, useActionForm } from "./FormParts";

export function CustomerNotesForm({ userId, notes }: { userId: string; notes: string }) {
  const { state, onSubmit, pending, errors: e } = useActionForm(customerNotesAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="userId" value={userId} />
      <Textarea label="Notes internes" name="notes" rows={4} defaultValue={notes} error={e.notes} hint="Jamais visibles par le client." />
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" variant="secondary" className="md:w-auto md:self-start">
        Enregistrer les notes
      </SubmitButton>
    </form>
  );
}

/** Block (no new order nor renewal, optional suspension of the active RDPs) or unblock, with a reason. */
export function BlockCustomerForm({ userId, blocked }: { userId: string; blocked: boolean }) {
  const { state, onSubmit, pending, errors: e } = useActionForm(blockCustomerAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="op" value={blocked ? "unblock" : "block"} />
      <Textarea label="Motif" name="reason" rows={2} required error={e.reason} hint="Inscrit au journal d'audit." />
      {!blocked && (
        <>
          <Checkbox name="suspendServers" label="Suspendre aussi ses RDP actifs" />
          <Checkbox name="confirm" label="Je confirme le blocage de ce client." error={e.confirm} />
        </>
      )}
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" variant={blocked ? "secondary" : "danger"} className="md:w-auto md:self-start">
        {blocked ? "Débloquer le client" : "Bloquer le client"}
      </SubmitButton>
    </form>
  );
}
