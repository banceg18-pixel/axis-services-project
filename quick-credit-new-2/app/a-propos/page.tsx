import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/sections/PageHero";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Stats } from "@/components/sections/Stats";
import { Features } from "@/components/sections/Features";
import { Testimonials } from "@/components/sections/Testimonials";
import { CtaBand } from "@/components/sections/CtaBand";
import { Pop } from "@/components/animations/Pop";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "QuickConso réinvente le crédit à la consommation : simple, rapide, transparent et 100 % en ligne. Découvrez notre mission.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="À propos"
        title="Le crédit conso, version simple et humaine"
        subtitle="Notre mission : rendre le financement de vos projets aussi simple qu'un paiement en ligne, sans jamais sacrifier la transparence."
      />

      <section className="bg-white">
        <div className="container-x py-16 md:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-x-16">
            <Pop>
              <SectionLabel>Notre histoire</SectionLabel>
              <h2 className="display mt-5 text-[30px] md:text-[42px]">Né d'une conviction simple</h2>
              <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-ink/70">
                <p>
                  Demander un crédit ne devrait pas rimer avec paperasse et attente. Nous avons
                  créé QuickConso pour offrir une expérience claire, rapide et 100 % en ligne.
                </p>
                <p>
                  Derrière chaque simulation, il y a un vrai projet : une voiture, des travaux,
                  un imprévu, une envie. Notre rôle est de le financer dans les meilleures
                  conditions, en toute transparence sur le coût et les engagements.
                </p>
                <p>
                  Intermédiaire indépendant, nous comparons les offres et défendons votre
                  intérêt, avec une obsession : la simplicité, sans mauvaise surprise.
                </p>
              </div>
            </Pop>
            <Pop delay={0.1}>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-[2rem] shadow-card">
                  <Image src={IMAGES.aboutMain} alt="" fill sizes="(max-width:1024px) 100vw, 45vw" className="object-cover" />
                </div>
                <div className="relative aspect-square overflow-hidden rounded-3xl shadow-card">
                  <Image src={IMAGES.aboutSmall} alt="" fill sizes="(max-width:1024px) 50vw, 22vw" className="object-cover" />
                </div>
                <div className="flex flex-col justify-center rounded-3xl bg-brand p-6 text-white">
                  <p className="font-display text-[28px] font-bold leading-none">100 %</p>
                  <p className="mt-2 text-sm text-white/80">en ligne, de la simulation à la signature</p>
                </div>
              </div>
            </Pop>
          </div>
        </div>
      </section>

      <Stats className="bg-mint py-16 md:py-20" />
      <Features />
      <Testimonials />
      <CtaBand />
    </>
  );
}
