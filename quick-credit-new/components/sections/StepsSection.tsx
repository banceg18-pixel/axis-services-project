import type { Step } from "@/lib/types";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";

export function StepsSection({
  eyebrow,
  title,
  subtitle,
  steps,
  bg = "ice",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  steps: Step[];
  bg?: "ice" | "white";
}) {
  return (
    <section className={bg === "ice" ? "bg-ice" : "bg-white"}>
      <div className="container-x py-20 md:py-28">
        <div className="max-w-3xl">
          <Reveal>
            <SectionLabel>{eyebrow}</SectionLabel>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="h-display mt-5 text-[30px] md:text-[48px]">{title}</h2>
          </Reveal>
          {subtitle && (
            <Reveal delay={0.16}>
              <p className="mt-5 max-w-2xl text-[18px] leading-relaxed text-navy/80">{subtitle}</p>
            </Reveal>
          )}
        </div>

        <Stagger className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <StaggerItem key={step.num}>
              <div className="border-t border-navy/15 pt-5">
                <span className="font-geist text-[15px] text-navy/40">{step.num}</span>
                <h3 className="mt-3 text-[20px] font-medium text-navy">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-navy/65">{step.body}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
