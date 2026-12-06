import { Hero } from "@/components/sections/Hero";
import { Simulator } from "@/components/sections/Simulator";
import { Partners } from "@/components/sections/Partners";
import { AboutIntro } from "@/components/sections/AboutIntro";
import { ExpertiseTeaser } from "@/components/sections/ExpertiseTeaser";
import { StepsSection } from "@/components/sections/StepsSection";
import { TeamTeaser } from "@/components/sections/TeamTeaser";
import { CtaBand } from "@/components/sections/CtaBand";
import { Testimonials } from "@/components/sections/Testimonials";
import { NewsTeaser } from "@/components/sections/NewsTeaser";
import { PROCESS } from "@/data/home";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Simulator id="simulateur" />
      <Partners />
      <AboutIntro />
      <ExpertiseTeaser />
      <StepsSection
        eyebrow="Notre méthode"
        title="De la première étude à la signature, un parcours clair"
        subtitle="Nous suivons un processus pensé pour comprendre votre projet, négocier les meilleures conditions et vous accompagner jusqu'au bout."
        steps={PROCESS}
        bg="white"
      />
      <TeamTeaser />
      <CtaBand
        eyebrow="Passez à l'action"
        title="Un financement négocié, un accompagnement de confiance"
        subtitle="Nous prenons le temps de comprendre votre projet et de vous proposer la solution de financement la plus adaptée, gratuitement et sans engagement."
        ctaLabel="Simuler mon prêt"
      />
      <Testimonials />
      <NewsTeaser />
    </>
  );
}
