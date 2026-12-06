import Image from "next/image";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/animations/Reveal";
import { StarIcon } from "@/components/ui/icons";
import {
  PRIMARY_TESTIMONIAL,
  SECONDARY_TESTIMONIAL,
  RATING,
} from "@/data/testimonials";

function Person({ avatar, name, role }: { avatar: string; name: string; role: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="relative h-11 w-11 overflow-hidden rounded-full bg-ice-2">
        <Image src={avatar} alt={name} fill sizes="44px" className="object-cover" />
      </span>
      <div>
        <p className="text-[15px] font-medium text-navy">{name}</p>
        <p className="text-sm text-navy/55">{role}</p>
      </div>
    </div>
  );
}

export function Testimonials() {
  return (
    <section className="bg-ice">
      <div className="container-x py-20 md:py-28">
        <Reveal>
          <SectionLabel>Témoignages</SectionLabel>
          <h2 className="h-display mt-5 max-w-3xl text-[30px] md:text-[48px]">
            Ils ont concrétisé leur projet avec nous
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          {/* Primary testimonial */}
          <Reveal className="lg:col-span-7" delay={0.05}>
            <figure className="flex h-full flex-col justify-between bg-white p-8 md:p-10">
              <blockquote className="text-[20px] leading-relaxed text-navy md:text-[24px]">
                “{PRIMARY_TESTIMONIAL.quote}”
              </blockquote>
              <figcaption className="mt-8">
                <Person
                  avatar={PRIMARY_TESTIMONIAL.avatar}
                  name={PRIMARY_TESTIMONIAL.name}
                  role={PRIMARY_TESTIMONIAL.role}
                />
              </figcaption>
            </figure>
          </Reveal>

          {/* Right column: rating + secondary */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="flex items-center justify-between bg-navy p-8 text-white">
                <div>
                  <div className="flex gap-1 text-white">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon key={i} className="h-4 w-4" />
                    ))}
                  </div>
                  <p className="mt-4 text-[32px] font-medium leading-none">{RATING.score}</p>
                  <p className="mt-2 text-sm text-white/60">{RATING.basis}</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <figure className="flex h-full flex-col justify-between border border-ice-2 bg-white p-8">
                <blockquote className="text-[17px] leading-relaxed text-navy">
                  “{SECONDARY_TESTIMONIAL.quote}”
                </blockquote>
                <figcaption className="mt-6">
                  <Person
                    avatar={SECONDARY_TESTIMONIAL.avatar}
                    name={SECONDARY_TESTIMONIAL.name}
                    role={SECONDARY_TESTIMONIAL.role}
                  />
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
