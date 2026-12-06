import Image from "next/image";
import { Container, Button } from "@/components/ui";
import Reveal from "@/components/Reveal";
import type { HomeContent } from "@/lib/types";

export default function JoinCTA({ cta }: { cta: HomeContent["cta"] }) {
  return (
    <section className="ct-on-dark relative overflow-hidden bg-surface-inverse text-ink-inverse">
      <Image
        src={cta.image}
        alt=""
        fill
        className="object-cover"
        sizes="100vw"
        aria-hidden
      />
      <div className="absolute inset-0 bg-[#1b1a19]/85" aria-hidden />
      <Container className="relative z-10 py-16 text-center md:py-24">
        <Reveal className="mx-auto max-w-2xl">
          <h2 className="t-display-lg text-white">{cta.title}</h2>
          <p className="t-lead mx-auto mt-4 max-w-xl text-white/85">{cta.subtitle}</p>
          <div className="mt-8 flex justify-center">
            <Button href={cta.ctaHref} size="lg">
              {cta.ctaLabel}
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
