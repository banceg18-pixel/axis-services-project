import Image from "next/image";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { Stats } from "./Stats";
import { IMAGES } from "@/lib/images";

export function AboutIntro() {
  return (
    <section className="bg-ice">
      <div className="container-x py-20 md:py-28">
        {/* Intro: eyebrow + heading */}
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-12">
          <Reveal className="lg:col-span-4">
            <SectionLabel>À propos</SectionLabel>
          </Reveal>
          <Reveal className="lg:col-span-8" delay={0.08}>
            <h2 className="h-display text-[30px] md:text-[48px]">
              Un courtage transparent, au service de votre projet
            </h2>
          </Reveal>
        </div>

        {/* Media + body + stats */}
        <div className="mt-14 grid items-start gap-10 lg:grid-cols-12 lg:gap-x-12">
          <Reveal className="lg:col-span-5">
            <div className="relative aspect-[5/4] overflow-hidden">
              <Image
                src={IMAGES.aboutLarge}
                alt="Un conseiller QuickConfort échange avec un couple de clients"
                fill
                sizes="(max-width:1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <p className="text-[18px] leading-relaxed text-navy/80">
                Chez QuickConfort, nous croyons qu'un bon financement repose sur la clarté
                et la confiance. Courtier indépendant, nous travaillons avec un large réseau
                de banques et défendons uniquement votre intérêt. Nous prenons le temps de
                vous écouter, d'expliquer chaque option simplement et de construire la
                solution la plus adaptée à votre projet.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="mt-8">
                <Button href="/a-propos" variant="primary" arrow>
                  En savoir plus
                </Button>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <Stats className="mt-14" />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
