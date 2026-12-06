import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Pop } from "@/components/animations/Pop";
import { EligibilityCard } from "./EligibilityCard";
import { StarIcon } from "@/components/ui/icons";
import { IMAGES } from "@/lib/images";
import { RATING } from "@/data/testimonials";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-mint">
      <div className="blob h-80 w-80 -left-20 -top-24 bg-brand" />
      <div className="blob h-72 w-72 right-0 top-40 bg-coral animate-float" style={{ opacity: 0.25 }} />

      <div className="container-x relative grid gap-12 pb-20 pt-12 md:pb-28 md:pt-16 lg:grid-cols-2 lg:items-center">
        <div>
          <Pop>
            <SectionLabel>Crédit conso 100 % en ligne</SectionLabel>
          </Pop>
          <Pop delay={0.05}>
            <h1 className="display mt-6 text-[42px] leading-[1.02] sm:text-[52px] md:text-[64px]">
              Financez tous vos projets, <span className="text-brand">en un éclair</span>
            </h1>
          </Pop>
          <Pop delay={0.1}>
            <p className="mt-6 max-w-md text-[18px] leading-relaxed text-ink/70">
              Prêt personnel, auto, travaux… Simulez votre crédit en 2 minutes et recevez
              une réponse rapide. Simple, transparent, sans paperasse.
            </p>
          </Pop>
          <Pop delay={0.15}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button href="/simulation" variant="primary" arrow>Simuler mon crédit</Button>
              <Button href="/prets" variant="outline" arrow>Découvrir nos prêts</Button>
            </div>
          </Pop>
          <Pop delay={0.2}>
            <div className="mt-9 flex items-center gap-4">
              <div className="flex -space-x-3">
                {IMAGES.avatars.map((src, i) => (
                  <span key={i} className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-white">
                    <Image src={src} alt="" fill sizes="44px" className="object-cover" />
                  </span>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-brand">
                  {Array.from({ length: 5 }).map((_, i) => <StarIcon key={i} className="h-4 w-4" />)}
                </div>
                <p className="mt-0.5 text-sm text-ink/60">
                  <span className="font-semibold text-ink">{RATING.score}</span> · {RATING.basis}
                </p>
              </div>
            </div>
          </Pop>
        </div>

        <Pop delay={0.1}>
          <EligibilityCard />
        </Pop>
      </div>
    </section>
  );
}
