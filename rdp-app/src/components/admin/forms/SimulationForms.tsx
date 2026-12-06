"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { SettingValue } from "@/domain/settings";
import { runLifecycleAction, saveMockProviderAction } from "@/server/admin/simulation-actions";
import { FieldGrid, FormFeedback, FormSection, useActionForm } from "./FormParts";

const PROVIDERS = [
  { code: "vultr", label: "Vultr" },
  { code: "contabo", label: "Contabo" },
  { code: "ovh", label: "OVHcloud" },
] as const;

export function MockProviderForm({ value }: { value: SettingValue<"simulation.mockProvider"> }) {
  const { state, onSubmit, pending, errors: e } = useActionForm(saveMockProviderAction);
  return (
    <form onSubmit={onSubmit}>
      <FormSection
        title="Fournisseurs simulés"
        description="Délais de chaque étape de livraison et pannes forcées. Ne s'applique qu'avec PROVIDERS_MODE=mock : aucun serveur réel n'est créé."
      >
        <FieldGrid columns={3}>
          <Field label="Création (secondes)" name="createSeconds" type="number" min={0} defaultValue={value.createSeconds} error={e.createSeconds} />
          <Field label="Configuration (secondes)" name="configureSeconds" type="number" min={0} defaultValue={value.configureSeconds} error={e.configureSeconds} />
          <Field label="Test RDP (secondes)" name="verifySeconds" type="number" min={0} defaultValue={value.verifySeconds} error={e.verifySeconds} />
        </FieldGrid>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <p className="type-body text-ink">Refusent la création</p>
            {PROVIDERS.map((p) => (
              <Checkbox key={p.code} name="failing" value={p.code} label={p.label} defaultChecked={value.failingProviders.includes(p.code)} />
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <p className="type-body text-ink">Indisponibles (plan épuisé)</p>
            {PROVIDERS.map((p) => (
              <Checkbox key={p.code} name="unavailable" value={p.code} label={p.label} defaultChecked={value.unavailableProviders.includes(p.code)} />
            ))}
          </div>
        </div>
        <FormFeedback state={state} />
        <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="md:w-auto md:self-start">
          Enregistrer
        </SubmitButton>
      </FormSection>
    </form>
  );
}

export function RunLifecycleForm() {
  const { state, onSubmit, pending } = useActionForm(runLifecycleAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Exécution…" className="md:w-auto md:self-start">
        Exécuter le cycle de vie maintenant
      </SubmitButton>
    </form>
  );
}
