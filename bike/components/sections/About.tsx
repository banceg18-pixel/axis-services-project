import Image from "next/image";
import { BlurReveal } from "@/components/animations/BlurReveal";
import { Reveal } from "@/components/animations/Reveal";
import { Counter } from "@/components/animations/Counter";
import { ButtonLink } from "@/components/ui/Button";
import { about } from "@/data/site";

export function About() {
  return (
    <section id="about" className="bg-paper py-20 lg:py-28">
      <div className="container-px">
        <Reveal>
          <span className="eyebrow">{about.eyebrow}</span>
        </Reveal>

        <div className="mt-5 grid items-end gap-6 md:grid-cols-2 lg:gap-10">
          <BlurReveal
            as="h2"
            text={about.title}
            className="text-balance text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.05] text-ink"
          />
          <div className="md:pb-2">
            <Reveal delay={0.1}>
              <p className="text-[15px] leading-relaxed text-muted">{about.text}</p>
            </Reveal>
            <Reveal delay={0.2}>
              <ButtonLink href={about.cta.href} variant="accent" className="mt-5">
                {about.cta.label}
              </ButtonLink>
            </Reveal>
          </div>
        </div>

        {/* Image + stats card */}
        <Reveal delay={0.1}>
          <div className="mt-10 grid gap-6 rounded-card bg-white p-4 shadow-sm md:grid-cols-2 md:p-6">
            <div className="relative h-72 overflow-hidden rounded-xl md:h-full md:min-h-[420px]">
              <Image
                src={about.image}
                alt="Rider enjoying a FoxBike cycle"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <ul className="flex flex-col justify-center divide-y divide-ink/10">
              {about.stats.map((stat) => (
                <li key={stat.label} className="py-5 first:pt-0 last:pb-0">
                  <div className="font-heading text-4xl font-medium text-ink lg:text-5xl">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <p className="mt-1 text-sm text-muted">{stat.label}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
