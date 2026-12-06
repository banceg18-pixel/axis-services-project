"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { resendAccessAction, serverOperationAction } from "@/server/admin/operations-actions";
import { FormFeedback, useActionForm } from "./FormParts";

// RDP actions of the admin order page. Sensitive ones ask for a reason and a
// confirmation (docs/RDPFLEX_SPEC.md §9); all are written to the audit log.

function ActionCard({ title, description, children, testId }: { title: string; description: string; children: React.ReactNode; testId: string }) {
  return (
    <div className="flex flex-col gap-3 border-[0.5px] border-line bg-white p-5" data-testid={testId}>
      <div className="flex flex-col gap-1">
        <h3 className="type-body-15 text-ink">{title}</h3>
        <p className="type-caption text-subtle">{description}</p>
      </div>
      {children}
    </div>
  );
}

function OperationForm({
  reference,
  op,
  label,
  pendingLabel,
  variant = "secondary",
  withReason = true,
  withConfirm,
  withDays,
  withNotify,
}: {
  reference: string;
  op: "reboot" | "suspend" | "reactivate" | "extend" | "delete";
  label: string;
  pendingLabel: string;
  variant?: "primary" | "secondary" | "danger";
  withReason?: boolean;
  withConfirm?: string;
  withDays?: boolean;
  withNotify?: boolean;
}) {
  const { state, onSubmit, pending, errors: e } = useActionForm(serverOperationAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="reference" value={reference} />
      <input type="hidden" name="op" value={op} />
      {withDays && <Field label="Jours ajoutés" name="days" type="number" min={1} max={365} defaultValue={3} error={e.days} />}
      {withReason && <Textarea label="Motif" name="reason" rows={2} required error={e.reason} hint="Inscrit au journal d'audit et dans la chronologie." />}
      {withNotify && <Checkbox name="notify" label="Prévenir le client par e-mail" defaultChecked />}
      {withConfirm && <Checkbox name="confirm" label={withConfirm} error={e.confirm} />}
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel={pendingLabel} variant={variant} className="md:w-auto md:self-start">
        {label}
      </SubmitButton>
    </form>
  );
}

export function ServerActions({ reference, status }: { reference: string; status: string }) {
  const active = status === "active";
  const suspended = status === "suspended";
  return (
    <div className="grid gap-2.5 md:grid-cols-2">
      {active && (
        <ActionCard testId="action-reboot" title="Redémarrer" description="Redémarrage immédiat chez le fournisseur ; les sessions ouvertes sont fermées.">
          <OperationForm reference={reference} op="reboot" label="Redémarrer" pendingLabel="Redémarrage…" withReason={false} />
        </ActionCard>
      )}
      {(active || suspended) && (
        <ActionCard testId="action-extend" title="Prolonger (geste commercial)" description="Reporte la fin de location sans paiement ; réactive un RDP suspendu pour échéance.">
          <OperationForm reference={reference} op="extend" label="Prolonger" pendingLabel="Enregistrement…" withDays />
        </ActionCard>
      )}
      {active && (
        <ActionCard testId="action-suspend" title="Suspendre" description="Coupe l'accès (serveur éteint), données conservées. Abus, litige, impayé.">
          <OperationForm reference={reference} op="suspend" label="Suspendre" pendingLabel="Suspension…" withNotify withConfirm="Je confirme la suspension de ce RDP." />
        </ActionCard>
      )}
      {suspended && (
        <ActionCard testId="action-reactivate" title="Réactiver" description="Rallume le serveur et rend l'accès au client.">
          <OperationForm reference={reference} op="reactivate" label="Réactiver" pendingLabel="Réactivation…" variant="primary" />
        </ActionCard>
      )}
      {(active || suspended) && (
        <ActionCard testId="action-delete" title="Supprimer" description="Supprime le serveur et ses données chez le fournisseur. Irréversible.">
          <OperationForm reference={reference} op="delete" label="Supprimer le RDP" pendingLabel="Suppression…" variant="danger" withConfirm="Je confirme la suppression définitive." />
        </ActionCard>
      )}
    </div>
  );
}

export function ResendAccessForm({ reference }: { reference: string }) {
  const { state, onSubmit, pending } = useActionForm(resendAccessAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input type="hidden" name="reference" value={reference} />
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Envoi…" variant="secondary" className="md:w-auto md:self-start">
        Renvoyer les accès au client
      </SubmitButton>
    </form>
  );
}
