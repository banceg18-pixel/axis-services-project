"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { abuseDecisionAction, createAbuseReportAction } from "@/server/admin/operations-actions";
import { FieldGrid, FormFeedback, FormSection, useActionForm } from "./FormParts";

/** Report received by email (abuse@) or from a provider, entered by hand. */
export function NewAbuseReportForm() {
  const { state, onSubmit, pending, errors: e } = useActionForm(createAbuseReportAction);
  return (
    <form onSubmit={onSubmit}>
      <FormSection title="Saisir un signalement" description="Reçu à abuse@rdpflex.com ou transmis par un fournisseur. Il est rattaché au RDP qui porte cette adresse IP.">
        <FieldGrid columns={3}>
          <Field label="Adresse IP signalée" name="reportedIp" error={e.reportedIp} />
          <Field label="E-mail de l'émetteur" name="reporterEmail" type="email" error={e.reporterEmail} />
          <Select
            label="Source"
            name="source"
            defaultValue="email"
            options={[
              { value: "email", label: "E-mail abuse@" },
              { value: "provider", label: "Fournisseur" },
            ]}
          />
        </FieldGrid>
        <Textarea label="Description" name="description" rows={3} required error={e.description} />
        <FormFeedback state={state} />
        <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="md:w-auto md:self-start">
          Enregistrer le signalement
        </SubmitButton>
      </FormSection>
    </form>
  );
}

export function AbuseDecisionForm({ reportId, canSuspend }: { reportId: string; canSuspend: boolean }) {
  const suspend = useActionForm(abuseDecisionAction);
  const dismiss = useActionForm(abuseDecisionAction);
  return (
    <div className="flex flex-col gap-4">
      {canSuspend && (
        <form onSubmit={suspend.onSubmit} className="flex flex-col gap-2">
          <input type="hidden" name="reportId" value={reportId} />
          <input type="hidden" name="op" value="suspend" />
          <Textarea label="Motif" name="reason" rows={2} defaultValue="Signalement d'abus" error={suspend.errors.reason} />
          <Checkbox name="confirm" label="Je confirme la suspension immédiate du RDP." error={suspend.errors.confirm} />
          <FormFeedback state={suspend.state} />
          <SubmitButton pending={suspend.pending} pendingLabel="Suspension…" variant="danger" className="md:w-auto md:self-start">
            Suspendre immédiatement
          </SubmitButton>
        </form>
      )}
      <form onSubmit={dismiss.onSubmit} className="flex flex-col gap-2">
        <input type="hidden" name="reportId" value={reportId} />
        <input type="hidden" name="op" value="dismiss" />
        <Field label="Motif du classement" name="reason" error={dismiss.errors.reason} />
        <FormFeedback state={dismiss.state} />
        <SubmitButton pending={dismiss.pending} pendingLabel="Enregistrement…" variant="secondary" className="md:w-auto md:self-start">
          Classer sans suite
        </SubmitButton>
      </form>
    </div>
  );
}
