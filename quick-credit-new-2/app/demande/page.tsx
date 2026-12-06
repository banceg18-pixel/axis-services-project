import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { DemandeWizard } from "@/components/demande/DemandeWizard";

export const metadata: Metadata = {
  title: "Faire ma demande",
  description:
    "Créez votre dossier de crédit en ligne, étape par étape. Montant, projet, profil, coordonnées : une réponse rapide à la clé.",
};

export default function DemandePage() {
  return (
    <>
      <PageHero
        eyebrow="Votre demande"
        title="Créez votre dossier en quelques minutes"
        subtitle="Un parcours guidé, 100 % en ligne. Vous recevez une confirmation par e-mail et une réponse rapide."
      />
      <section className="bg-white">
        <div className="container-x py-16 md:py-24">
          <DemandeWizard />
        </div>
      </section>
    </>
  );
}
