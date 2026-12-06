import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/sections/PageHero";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Stats } from "@/components/sections/Stats";
import { StepsSection } from "@/components/sections/StepsSection";
import { TeamTeaser } from "@/components/sections/TeamTeaser";
import { CtaBand } from "@/components/sections/CtaBand";
import { Testimonials } from "@/components/sections/Testimonials";
import { Reveal } from "@/components/animations/Reveal";
import { VALUES } from "@/data/home";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "QuickConfort, courtier en prêt immobilier indépendant : un accompagnement clair et transparent, de l'étude de votre projet jusqu'à la signature.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="À propos"
        title="Le courtage immobilier, en toute clarté"
        subtitle="Nous mettons notre expertise et notre réseau de banques partenaires au service de votre projet, avec un conseil indépendant et transparent."
      />

      {/* Notre approche */}
      <section className="bg-ice">
        <div className="container-x py-20 md:py-28">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-x-16">
            <div>
              <Reveal>
                <SectionLabel>Notre approche</SectionLabel>
                <h2 className="h-display mt-5 text-[30px] md:text-[42px]">
                  Une méthode rigoureuse, adaptée à chaque client.
                </h2>
              </Reveal>
              <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-navy/70">
                <Reveal delay={0.08}>
                  <p>
                    Tout commence par l'écoute : comprendre votre projet, votre
                    situation et vos objectifs pour construire un plan de financement
                    réellement adapté.
                  </p>
                </Reveal>
                <Reveal delay={0.12}>
                  <p>
                    Nous comparons ensuite les offres de nos banques partenaires et
                    négocions pour vous le meilleur équilibre entre taux, assurance et
                    conditions. Chaque étape vous est expliquée simplement.
                  </p>
                </Reveal>
                <Reveal delay={0.16}>
                  <p>
                    Enfin, nous montons et défendons votre dossier jusqu'à l'obtention
                    de l'offre de prêt, puis vous accompagnons jusqu'à la signature chez
                    le notaire.
                  </p>
                </Reveal>
              </div>
            </div>

            <Reveal delay={0.1}>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative col-span-2 aspect-[16/10] overflow-hidden">
                  <Image src={IMAGES.aboutRow[0]} alt="" fill sizes="(max-width:1024px) 100vw, 46vw" className="object-cover" />
                </div>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image src={IMAGES.aboutRow[1]} alt="" fill sizes="(max-width:1024px) 50vw, 23vw" className="object-cover" />
                </div>
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image src={IMAGES.aboutRow[2]} alt="" fill sizes="(max-width:1024px) 50vw, 23vw" className="object-cover" />
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="mt-16 border-t border-navy/10 pt-12">
              <Stats />
            </div>
          </Reveal>
        </div>
      </section>

      <StepsSection
        eyebrow="Nos valeurs"
        title="Les principes qui guident notre travail"
        subtitle="Notre accompagnement repose sur la transparence, l'indépendance et un suivi attentif à chaque étape de votre projet."
        steps={VALUES}
        bg="white"
      />

      <TeamTeaser />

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
