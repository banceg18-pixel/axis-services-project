import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/animations/Reveal";

export function PageHero({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <section className="bg-white">
      <div className="container-x pt-16 pb-14 md:pt-24 md:pb-20">
        <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
          <Reveal>
            <SectionLabel className={center ? "justify-center" : ""}>{eyebrow}</SectionLabel>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="h-display mt-5 text-[38px] leading-[1.1] md:text-[56px]">{title}</h1>
          </Reveal>
          {subtitle && (
            <Reveal delay={0.16}>
              <p
                className={`mt-6 text-[18px] leading-relaxed text-navy/80 ${
                  center ? "mx-auto max-w-2xl" : "max-w-2xl"
                }`}
              >
                {subtitle}
              </p>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
