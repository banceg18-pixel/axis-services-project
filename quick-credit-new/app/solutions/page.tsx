import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { ExpertiseCard } from "@/components/cards/ExpertiseCard";
import { Partners } from "@/components/sections/Partners";
import { CtaBand } from "@/components/sections/CtaBand";
import { Testimonials } from "@/components/sections/Testimonials";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { EXPERTISE } from "@/data/expertise";

export const metadata: Metadata = {
  title: "Nos solutions",
  description:
    "Prêt immobilier, primo-accédant, investissement locatif, rachat de crédits, renégociation, prêt relais, travaux et assurance emprunteur : nos solutions de financement.",
};

export default function SolutionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Nos solutions"
        title="Une solution de financement pour chaque projet"
        subtitle="Quel que soit votre projet immobilier, nous négocions pour vous les meilleures conditions auprès de nos banques partenaires."
      />
      <section className="bg-white">
        <div className="container-x pb-20 md:pb-28">
          <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {EXPERTISE.map((item) => (
              <StaggerItem key={item.slug}>
                <ExpertiseCard item={item} cta="Découvrir" />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <Partners bg="ice" />
      <CtaBand
        eyebrow="Passez à l'action"
        title="Un financement négocié, un accompagnement de confiance"
        subtitle="Nous prenons le temps de comprendre votre projet et de vous proposer la solution la plus adaptée, gratuitement et sans engagement."
        ctaLabel="Simuler mon prêt"
      />
      <Testimonials />
    </>
  );
}
