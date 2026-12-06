import Image from "next/image";
import { Container, Button } from "@/components/ui";
import Reveal from "@/components/Reveal";
import type { HomeContent } from "@/lib/types";

export default function Hero({ hero }: { hero: HomeContent["hero"] }) {
  return (
    <section className="relative -mt-[73px] flex min-h-[100svh] flex-col justify-center overflow-hidden md:-mt-[81px]">
      {/* Full-bleed photo */}
      <Image
        src={hero.image}
        alt="Conteneurs maritimes Simon Transit"
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      {/* Legibility overlays — uniform tint + left & bottom scrims */}
      <div className="absolute inset-0 bg-[#101016]/40" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/85 via-[#121212]/40 to-transparent" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-t from-[#101016]/80 via-transparent to-[#101016]/25" aria-hidden />

      <Container className="ct-on-dark relative z-10 py-28 text-on-brand md:py-32">
        <Reveal className="max-w-4xl">
          <h1 className="t-display-xl text-white">{hero.title}</h1>
          <p className="t-lead mt-5 max-w-xl text-white/85">{hero.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={hero.ctaHref} size="lg">{hero.ctaLabel}</Button>
            <Button href="/nos-conteneurs" variant="secondary" size="lg" onDark>Voir le stock</Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
