import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Simulator } from "@/components/sections/Simulator";
import { Partners } from "@/components/sections/Partners";
import { DemandeFlow } from "@/components/demande/DemandeFlow";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/animations/Reveal";

export const metadata: Metadata = {
  title: "Simulation & demande",
  description:
    "Simulez votre prêt immobilier et créez votre dossier en ligne, gratuitement et sans engagement. Un conseiller QuickConfort vous recontacte dans les meilleurs délais.",
};

const REASSURANCE = [
  "Étude 100 % gratuite et sans engagement",
  "Dossier créé en 2 minutes, entièrement en ligne",
  "Comparaison de nos banques partenaires",
  "Un conseiller dédié vous recontacte sous 24 h",
];

export default function SimulationPage() {
  return (
    <>
      <PageHero
        eyebrow="Simulation"
        title="Simulez votre prêt, créez votre dossier"
        subtitle="Estimez votre mensualité en quelques secondes, puis créez votre dossier en ligne : un conseiller l'étudie et vous recontacte rapidement."
      />

      <Simulator withHeader={false} />

      {/* Création de dossier */}
      <section className="bg-white">
        <div className="container-x py-20 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-x-16">
            <Reveal className="lg:col-span-6">
              <SectionLabel>Demande de financement</SectionLabel>
              <h2 className="h-display mt-5 text-[30px] md:text-[40px]">
                Créez votre dossier en quelques étapes
              </h2>
              <p className="mt-5 text-[17px] leading-relaxed text-navy/75">
                Renseignez les grandes lignes de votre projet dans un formulaire guidé,
                étape par étape. Une fois le dossier créé, vous recevez une confirmation
                par e-mail et un conseiller prend le relais.
              </p>
              <div className="mt-8">
                <DemandeFlow label="Créer mon dossier" variant="primary" />
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6" delay={0.1}>
              <ul className="grid gap-4 sm:grid-cols-2">
                {REASSURANCE.map((r) => (
                  <li key={r} className="flex items-start gap-3 rounded-xl border border-ice-2 bg-ice p-5 text-[15px] text-navy/80">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-brand text-[12px] text-white">
                      ✓
                    </span>
                    {r}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <Partners bg="ice" />
    </>
  );
}
