"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { Settings } from "@/domain/settings";
import { saveSettingsAction } from "@/server/admin/catalog-actions";
import { FieldGrid, FormFeedback, FormSection, useActionForm } from "./FormParts";

const major = (minor: number) => (minor / 100).toFixed(2).replace(".", ",");

export function SettingsForm({ settings, exampleKeys }: { settings: Settings; exampleKeys: string[] }) {
  const { state, onSubmit, pending, errors: e } = useActionForm(saveSettingsAction);
  const example = (key: string) => (exampleKeys.includes(key) ? "Valeur d'exemple à confirmer." : undefined);
  const fee = settings["pricing.paymentFee"];
  const abuse = settings["abuse.newAccount"];
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormSection
        title="Prix"
        description="Prix de vente = le plus élevé entre « coût × coefficient » et « coût + marge minimale », plus la provision de frais de paiement, arrondi à ,99."
      >
        <FieldGrid columns={3}>
          <Field label="Coefficient" name="coefficient" inputMode="decimal" defaultValue={String(settings["pricing.coefficient"]).replace(".", ",")} error={e.coefficient} hint={example("pricing.coefficient")} />
          <Field label="Marge minimale (EUR)" name="minMarginEUR" inputMode="decimal" defaultValue={major(settings["pricing.minMargin"].EUR)} error={e.minMarginEUR} hint={example("pricing.minMargin")} />
          <Field label="Marge minimale (USD)" name="minMarginUSD" inputMode="decimal" defaultValue={major(settings["pricing.minMargin"].USD)} error={e.minMarginUSD} />
          <Field label="Frais de paiement (%)" name="feePercent" inputMode="decimal" defaultValue={String(fee.percent).replace(".", ",")} error={e.feePercent} hint={example("pricing.paymentFee")} />
          <Field label="Frais fixes (EUR)" name="feeFixedEUR" inputMode="decimal" defaultValue={major(fee.fixed.EUR)} error={e.feeFixedEUR} />
          <Field label="Frais fixes (USD)" name="feeFixedUSD" inputMode="decimal" defaultValue={major(fee.fixed.USD)} error={e.feeFixedUSD} />
          <Field label="Seuil d'alerte de marge (%)" name="marginAlertPercent" inputMode="decimal" defaultValue={String(settings["pricing.marginAlertPercent"])} error={e.marginAlertPercent} hint={example("pricing.marginAlertPercent")} />
          <Select
            label="Devise affichée par défaut"
            name="defaultCurrency"
            defaultValue={settings["pricing.defaultCurrency"]}
            options={[
              { value: "EUR", label: "EUR (carte)" },
              { value: "USD", label: "USD (carte et crypto)" },
            ]}
            error={e.defaultCurrency}
          />
          <Field label="Validité d'un devis (minutes)" name="quoteValidityMinutes" type="number" min={5} defaultValue={settings["orders.quoteValidityMinutes"]} error={e.quoteValidityMinutes} />
        </FieldGrid>
      </FormSection>
      <FormSection title="Cycle de vie des RDP">
        <FieldGrid columns={3}>
          <Field label="Délai de grâce (jours)" name="gracePeriodDays" type="number" min={0} defaultValue={settings["lifecycle.gracePeriodDays"]} error={e.gracePeriodDays} hint={example("lifecycle.gracePeriodDays") ?? "Entre la suspension et la suppression."} />
          <Field label="Rappels avant échéance (jours)" name="reminderDays" defaultValue={settings["lifecycle.reminderDays"].join(", ")} error={e.reminderDays} hint="Exemple : 7, 3, 1" />
          <Field label="Délai maximal de livraison (minutes)" name="maxDeliveryMinutes" type="number" min={5} defaultValue={settings["provisioning.maxDeliveryMinutes"]} error={e.maxDeliveryMinutes} hint="Au-delà, le fournisseur suivant est essayé." />
          <Field label="Tentatives par tâche" name="maxAttempts" type="number" min={1} defaultValue={settings["provisioning.maxAttempts"]} error={e.maxAttempts} />
          <Field
            label="Alerte de solde fournisseur"
            name="lowBalanceAlert"
            inputMode="decimal"
            defaultValue={String(settings["providers.lowBalanceAlert"]).replace(".", ",")}
            error={e.lowBalanceAlert}
            hint="E-mail aux admins sous ce montant (devise du fournisseur)."
          />
        </FieldGrid>
      </FormSection>
      <FormSection title="Anti-abus">
        <FieldGrid>
          <Field label="RDP actifs maximum (compte récent)" name="newAccountMaxActive" type="number" min={1} defaultValue={abuse.maxActiveServers} error={e.newAccountMaxActive} />
          <Field label="Un compte est récent pendant (jours)" name="newAccountAgeDays" type="number" min={0} defaultValue={abuse.accountAgeDays} error={e.newAccountAgeDays} />
        </FieldGrid>
      </FormSection>
      <FormSection title="E-mails et site">
        <Checkbox
          name="passwordInEmail"
          label="Mot de passe dans l'e-mail « Votre RDP est prêt »"
          hint="Décoché : l'e-mail contient un lien sécurisé vers l'espace client à la place."
          defaultChecked={settings["emails.passwordInEmail"]}
        />
        <Checkbox name="maintenance" label="Mode maintenance" hint="Ferme le tunnel de commande (le site reste visible)." defaultChecked={settings["site.maintenance"]} />
      </FormSection>
      <FormSection title="Reçus de paiement" description="Vendeur affiché sur les reçus téléchargés par les clients. À compléter quand l'entité juridique sera choisie.">
        <FieldGrid>
          <Field label="Raison sociale" name="sellerName" defaultValue={settings["billing.seller"].name} error={e.sellerName} hint={example("billing.seller")} />
          <Field label="Immatriculation" name="sellerRegistration" defaultValue={settings["billing.seller"].registration} error={e.sellerRegistration} />
          <Field label="Adresse" name="sellerAddress" defaultValue={settings["billing.seller"].address} error={e.sellerAddress} />
          <Field label="Numéro de TVA" name="sellerVat" defaultValue={settings["billing.seller"].vatNumber} error={e.sellerVat} />
        </FieldGrid>
      </FormSection>
      {e._form && <p className="type-caption text-danger-fg">{e._form}</p>}
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="md:w-auto md:self-start">
        Enregistrer les paramètres
      </SubmitButton>
    </form>
  );
}
