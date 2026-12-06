import Image from "next/image";
import Link from "next/link";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/animations/Reveal";
import { IMAGES } from "@/lib/images";

export function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden">
      <Image
        src={IMAGES.heroBg}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-navy/55 via-navy/35 to-navy/85" />

      <div className="container-x relative w-full pb-20 pt-32 md:pb-24">
        <Reveal>
          <SectionLabel tone="white">Courtier en prêt immobilier</SectionLabel>
        </Reveal>
        <Reveal delay={0.1}>
          <h1 className="h-display mt-6 max-w-[16ch] text-white text-[40px] leading-[1.05] sm:text-[52px] md:text-[64px]">
            Votre prêt immobilier, négocié au meilleur taux
          </h1>
        </Reveal>

        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal delay={0.2}>
            <p className="max-w-md text-[18px] leading-relaxed text-white/80">
              Comparez les offres de nos banques partenaires et lancez votre
              simulation en 2 minutes — gratuitement et sans engagement.
            </p>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="flex items-center gap-4">
              <div className="flex -space-x-3">
                {IMAGES.trustAvatars.map((src, i) => (
                  <span
                    key={i}
                    className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-white/80"
                  >
                    <Image src={src} alt="" fill sizes="44px" className="object-cover" />
                  </span>
                ))}
              </div>
              <p className="text-sm leading-tight text-white/90">
                Déjà
                <br />
                <span className="font-medium">5 000+ projets financés</span>
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.4}>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Button href="#simulateur" variant="light" arrow>
              Simuler mon prêt
            </Button>
            <Button href="/solutions" variant="outline" arrow>
              Découvrir nos solutions
            </Button>
          </div>
        </Reveal>
      </div>

      {/* Indice de défilement vers le simulateur */}
      <Link
        href="#simulateur"
        aria-label="Aller au simulateur"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/70 transition-colors hover:text-white md:flex"
      >
        <span className="text-xs font-medium uppercase tracking-wide">Simulez votre prêt</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 motion-safe:animate-bounce">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </Link>
    </section>
  );
}
