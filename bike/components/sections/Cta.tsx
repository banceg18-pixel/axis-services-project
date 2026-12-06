import Image from "next/image";
import { Reveal } from "@/components/animations/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { cta } from "@/data/site";

/** Closing call-to-action banner, reused on every route (as in the reference). */
export function Cta() {
  return (
    <section className="bg-paper py-10 lg:py-16">
      <div className="container-px">
        <Reveal>
          <div className="relative overflow-hidden rounded-card">
            <Image
              src={cta.background}
              alt=""
              fill
              sizes="(max-width: 1200px) 100vw, 1200px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-ink/70" />
            <div className="relative flex flex-col items-center px-6 py-16 text-center sm:py-20">
              <h2 className="max-w-2xl text-balance text-[clamp(1.8rem,3.5vw,2.6rem)] font-medium leading-tight text-white">
                {cta.title}
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
                {cta.subtitle}
              </p>
              <ButtonLink href={cta.button.href} variant="accent" className="mt-7">
                {cta.button.label}
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
