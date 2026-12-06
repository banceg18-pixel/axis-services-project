import Image from "next/image";
import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { benefit } from "@/data/site";

export function Benefit() {
  return (
    <section id="benefit" className="bg-paper pb-20 lg:pb-28">
      <div className="container-px">
        <SectionHeading
          eyebrow={benefit.eyebrow}
          title={benefit.title}
          subtitle={benefit.subtitle}
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {benefit.cards.map((card, i) => (
            <Reveal key={card.title} delay={i * 0.12}>
              <article className="group flex h-full flex-col overflow-hidden rounded-card bg-white p-3 shadow-sm">
                <div className="relative h-56 overflow-hidden rounded-xl">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-framer group-hover:scale-105"
                  />
                </div>
                <div className="px-2 pb-3 pt-5">
                  <h3 className="text-xl font-medium text-ink">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {card.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
