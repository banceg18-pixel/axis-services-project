import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Steps } from "@/components/sections/Steps";
import { Features } from "@/components/sections/Features";
import { Faq } from "@/components/sections/Faq";
import { CtaBand } from "@/components/sections/CtaBand";

export const metadata: Metadata = {
  title: "Comment ça marche",
  description:
    "Simulez, complétez votre dossier en ligne et recevez une réponse rapide : découvrez le parcours QuickConso en 3 étapes.",
};

export default function HowPage() {
  return (
    <>
      <PageHero
        eyebrow="Comment ça marche"
        title="Du premier clic au déblocage des fonds"
        subtitle="Un parcours simple, rapide et 100 % en ligne, pensé pour vous faire gagner du temps."
      />
      <Steps bg="white" />
      <Features />
      <Faq limit={5} />
      <CtaBand />
    </>
  );
}
