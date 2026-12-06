"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { savePlanAction } from "@/server/admin/catalog-actions";
import { FieldGrid, FormFeedback, FormSection, useActionForm } from "./FormParts";

export type PlanFormValues = {
  id?: string;
  providerCode: string;
  planCode: string;
  regionCode: string;
  locationId: string;
  vcpu: number;
  ramGb: number;
  diskGb: number;
  billingUnit: "hourly" | "monthly";
  costCurrency: string;
  planCost: number;
  windowsLicenseCost: number;
  locationFee: number;
  windowsVersions: string[];
  available: boolean;
  active: boolean;
};

export function PlanForm({
  plan,
  providers,
  locations,
}: {
  plan: PlanFormValues | null;
  providers: Array<{ value: string; label: string }>;
  locations: Array<{ value: string; label: string }>;
}) {
  const { state, onSubmit, pending, errors: e } = useActionForm(savePlanAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {plan?.id && <input type="hidden" name="id" value={plan.id} />}
      <FormSection title="Plan" description="Identifiants tels qu'ils apparaissent dans l'API du fournisseur.">
        <FieldGrid>
          <Select label="Fournisseur" name="providerCode" options={providers} defaultValue={plan?.providerCode} error={e.providerCode} />
          <Select label="Ville" name="locationId" options={locations} defaultValue={plan?.locationId} error={e.locationId} />
          <Field label="Code du plan" name="planCode" defaultValue={plan?.planCode} required error={e.planCode} />
          <Field label="Code de région" name="regionCode" defaultValue={plan?.regionCode} required error={e.regionCode} />
        </FieldGrid>
      </FormSection>
      <FormSection title="Ressources livrées">
        <FieldGrid columns={3}>
          <Field label="vCPU" name="vcpu" type="number" min={1} defaultValue={plan?.vcpu} required error={e.vcpu} />
          <Field label="Mémoire (Go)" name="ramGb" type="number" min={1} defaultValue={plan?.ramGb} required error={e.ramGb} />
          <Field label="Stockage (Go)" name="diskGb" type="number" min={10} defaultValue={plan?.diskGb} required error={e.diskGb} />
        </FieldGrid>
        <fieldset className="flex flex-col gap-2">
          <legend className="type-caption-regular pb-2 text-ink-80">Versions de Windows Server disponibles</legend>
          <div className="flex gap-6">
            {["2022", "2025"].map((v) => (
              <Checkbox key={v} name="windowsVersions" value={v} label={`Windows Server ${v}`} defaultChecked={plan ? plan.windowsVersions.includes(v) : true} />
            ))}
          </div>
          {e.windowsVersions && <p className="type-caption text-danger-fg">{e.windowsVersions}</p>}
        </fieldset>
      </FormSection>
      <FormSection
        title="Coûts"
        description="Montants par unité de facturation (par heure ou par mois), dans la devise du fournisseur. Virgule ou point acceptés."
      >
        <FieldGrid>
          <Select
            label="Facturation"
            name="billingUnit"
            defaultValue={plan?.billingUnit}
            options={[
              { value: "hourly", label: "À l'heure" },
              { value: "monthly", label: "Au mois" },
            ]}
            error={e.billingUnit}
          />
          <Select
            label="Devise"
            name="costCurrency"
            defaultValue={plan?.costCurrency}
            options={[
              { value: "EUR", label: "EUR" },
              { value: "USD", label: "USD" },
            ]}
            error={e.costCurrency}
          />
        </FieldGrid>
        <FieldGrid columns={3}>
          <Field label="Prix du plan" name="planCost" inputMode="decimal" defaultValue={plan?.planCost} required error={e.planCost} />
          <Field label="Licence Windows" name="windowsLicenseCost" inputMode="decimal" defaultValue={plan?.windowsLicenseCost ?? 0} error={e.windowsLicenseCost} />
          <Field label="Frais de localisation" name="locationFee" inputMode="decimal" defaultValue={plan?.locationFee ?? 0} error={e.locationFee} />
        </FieldGrid>
      </FormSection>
      <FormSection title="Disponibilité">
        <Checkbox name="available" label="Disponible chez le fournisseur" hint="Mis à jour automatiquement par la synchronisation du catalogue (phase 5)." defaultChecked={plan?.available ?? true} />
        <Checkbox name="active" label="Actif" hint="Un plan inactif n'est jamais sélectionné." defaultChecked={plan?.active ?? true} />
      </FormSection>
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="md:w-auto md:self-start">
        Enregistrer
      </SubmitButton>
    </form>
  );
}
