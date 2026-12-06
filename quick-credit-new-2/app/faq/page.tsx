import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Faq } from "@/components/sections/Faq";
import { CtaBand } from "@/components/sections/CtaBand";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Montants, délais, remboursement anticipé, TAEG… Toutes les réponses à vos questions sur le crédit conso QuickConso.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title="Vos questions, nos réponses"
        subtitle="Tout ce qu'il faut savoir avant de vous lancer. Une autre question ? Écrivez-nous."
      />
      <Faq withHeader={false} />
      <CtaBand />
    </>
  );
}
