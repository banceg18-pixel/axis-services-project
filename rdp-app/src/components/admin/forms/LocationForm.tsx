"use client";

import { Checkbox } from "@/components/ui/Checkbox";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { saveLocationAction } from "@/server/admin/catalog-actions";
import { FieldGrid, FormFeedback, FormSection, useActionForm } from "./FormParts";

export type LocationFormValues = {
  id?: string;
  slug: string;
  countryCode: string;
  city: { fr: string; en?: string };
  latitude: number | null;
  longitude: number | null;
  active: boolean;
  sortOrder: number;
};

export function LocationForm({ location }: { location: LocationFormValues | null }) {
  const { state, onSubmit, pending, errors: e } = useActionForm(saveLocationAction);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {location?.id && <input type="hidden" name="id" value={location.id} />}
      <FormSection title="Ville" description="Ville réelle du centre de données, affichée aux clients.">
        <FieldGrid>
          <Field label="Code (URL)" name="slug" defaultValue={location?.slug} required error={e.slug} hint="Exemple : francfort" />
          <Field label="Code pays (ISO)" name="countryCode" defaultValue={location?.countryCode} required maxLength={2} error={e.countryCode} hint="Exemple : DE" />
          <Field label="Nom (français)" name="city_fr" defaultValue={location?.city.fr} required error={e.city_fr} />
          <Field label="Nom (anglais)" name="city_en" defaultValue={location?.city.en} error={e.city_en} />
          <Field label="Latitude" name="latitude" inputMode="decimal" defaultValue={location?.latitude ?? ""} error={e.latitude} hint="Pour la carte des localisations" />
          <Field label="Longitude" name="longitude" inputMode="decimal" defaultValue={location?.longitude ?? ""} error={e.longitude} />
          <Field label="Ordre d'affichage" name="sortOrder" type="number" min={0} defaultValue={location?.sortOrder ?? 0} error={e.sortOrder} />
        </FieldGrid>
        <Checkbox name="active" label="Active" hint="Une ville inactive n'est plus proposée à la commande." defaultChecked={location?.active ?? true} />
      </FormSection>
      <FormFeedback state={state} />
      <SubmitButton pending={pending} pendingLabel="Enregistrement…" className="md:w-auto md:self-start">
        Enregistrer
      </SubmitButton>
    </form>
  );
}
