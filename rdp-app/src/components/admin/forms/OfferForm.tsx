"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";
import { saveOfferAction } from "@/server/admin/catalog-actions";
import { FieldGrid, FormFeedback, FormSection, useActionForm } from "./FormParts";

export type OfferFormValues = {
  id?: string;
  slug: string;
  name: { fr: string; en?: string };
  description: { fr: string; en?: string };
  badge: { fr: string; en?: string } | null;
  minVcpu: number;
  minRamGb: number;
  minDiskGb: number;
  highlighted: boolean;
  active: boolean;
  sortOrder: number;
};

export function OfferForm({ offer }: { offer: OfferFormValues | null }) {
  const { state, onSubmit, pending, errors: e } = useActionForm(saveOfferAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {offer?.id && <input type="hidden" name="id" value={offer.id} />}
      <FormSection title="Identité" description="Textes affichés aux clients. L'anglais est facultatif tant que le site anglais n'existe pas.">
        <FieldGrid>
          <Field label="Code (URL)" name="slug" defaultValue={offer?.slug} required error={e.slug} hint="Exemple : basique" />
          <Field label="Ordre d'affichage" name="sortOrder" type="number" min={0} defaultValue={offer?.sortOrder ?? 0} error={e.sortOrder} />
          <Field label="Nom (français)" name="name_fr" defaultValue={offer?.name.fr} required error={e.name_fr} />
          <Field label="Nom (anglais)" name="name_en" defaultValue={offer?.name.en} error={e.name_en} />
          <Textarea label="Description (français)" name="description_fr" defaultValue={offer?.description.fr} required error={e.description_fr} />
          <Textarea label="Description (anglais)" name="description_en" defaultValue={offer?.description.en} error={e.description_en} />
          <Field label="Badge (français)" name="badge_fr" defaultValue={offer?.badge?.fr} error={e.badge_fr} hint="Exemple : Recommandé. Vide = pas de badge." />
          <Field label="Badge (anglais)" name="badge_en" defaultValue={offer?.badge?.en} error={e.badge_en} />
        </FieldGrid>
      </FormSection>
      <FormSection
        title="Ressources minimales"
        description="Un plan fournisseur est compatible si chacune de ses ressources est supérieure ou égale à ces valeurs."
      >
        <FieldGrid columns={3}>
          <Field label="vCPU" name="minVcpu" type="number" min={1} defaultValue={offer?.minVcpu} required error={e.minVcpu} />
          <Field label="Mémoire (Go)" name="minRamGb" type="number" min={1} defaultValue={offer?.minRamGb} required error={e.minRamGb} />
          <Field label="Stockage (Go)" name="minDiskGb" type="number" min={10} defaultValue={offer?.minDiskGb} required error={e.minDiskGb} />
        </FieldGrid>
      </FormSection>
      <FormSection title="Affichage">
        <Checkbox name="highlighted" label="Mise en avant" hint="Carte blanche avec équerres et bouton principal." defaultChecked={offer?.highlighted} />
        <Checkbox name="active" label="Active" hint="Une offre inactive disparaît du site." defaultChecked={offer?.active ?? true} />
      </FormSection>
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="md:w-auto md:self-start">
        Enregistrer
      </SubmitButton>
    </form>
  );
}
