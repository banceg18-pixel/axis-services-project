import { BlurReveal } from "@/components/animations/BlurReveal";
import { Reveal } from "@/components/animations/Reveal";

/** Top hero band for inner routes (Product, Contact, …). */
export function PageHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="bg-ink pb-16 pt-32 text-white lg:pb-20 lg:pt-40">
      <div className="container-px">
        <Reveal>
          <span className="eyebrow text-white/70">{eyebrow}</span>
        </Reveal>
        <BlurReveal
          as="h1"
          text={title}
          className="mt-4 max-w-3xl text-balance text-[clamp(2.2rem,5vw,3.6rem)] font-medium leading-[1.05]"
        />
        {subtitle && (
          <Reveal delay={0.1}>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/60">
              {subtitle}
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
