import Image from "next/image";
import { Container } from "@/components/ui";
import Reveal from "@/components/Reveal";
import type { HomeContent } from "@/lib/types";

export default function About({ about }: { about: HomeContent["about"] }) {
  return (
    <section className="py-14 md:py-20">
      <Container className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
        <Reveal variant="left">
          <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-line shadow-md">
            <Image
              src={about.image}
              alt="Conteneurs Simon Transit"
              fill
              className="object-cover"
              sizes="(max-width:768px) 100vw, 50vw"
            />
          </div>
        </Reveal>

        <Reveal variant="right">
          <h2 className="t-h2 text-ink">{about.title}</h2>
          <div className="mt-5 space-y-4">
            {about.paragraphs.map((p, i) => (
              <p key={i} className="t-body-lg text-ink-muted">
                {p}
              </p>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
