import { SectionLabel } from "@/components/ui/SectionLabel";
import { Pop } from "@/components/animations/Pop";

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
    <section className="relative overflow-hidden bg-mint">
      <div className="blob h-64 w-64 -left-16 -top-20 bg-brand" style={{ opacity: 0.4 }} />
      <div className="blob h-56 w-56 right-0 top-10 bg-coral animate-float" style={{ opacity: 0.2 }} />
      <div className="container-x relative py-16 text-center md:py-24">
        <Pop>
          <div className="mx-auto max-w-3xl">
            <SectionLabel className="mx-auto">{eyebrow}</SectionLabel>
            <h1 className="display mt-5 text-[38px] leading-[1.05] md:text-[56px]">{title}</h1>
            {subtitle && <p className="mx-auto mt-5 max-w-2xl text-[18px] leading-relaxed text-ink/70">{subtitle}</p>}
          </div>
        </Pop>
      </div>
    </section>
  );
}
