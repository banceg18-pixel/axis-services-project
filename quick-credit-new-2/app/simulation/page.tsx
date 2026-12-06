import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Simulator } from "@/components/sections/Simulator";
import { Steps } from "@/components/sections/Steps";
import { CtaBand } from "@/components/sections/CtaBand";

export const metadata: Metadata = {
  title: "Simulation",
  description:
    "Simulez votre crédit conso en temps réel : montant, durée, mensualité et coût total. Gratuit et sans engagement.",
};

export default function SimulationPage() {
  return (
    <>
      <PageHero
        eyebrow="Simulation"
        title="Simulez votre crédit en temps réel"
        subtitle="Faites glisser les curseurs et visualisez instantanément votre mensualité et le coût total. Aucune inscription."
      />
      <Simulator withHeader={false} />
      <Steps bg="white" />
      <CtaBand />
    </>
  );
}
