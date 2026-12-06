import { SectionHeading } from "./SectionHeading";
import { Stagger, StaggerItem } from "@/components/animations/Pop";
import { ProductIcon } from "@/components/ui/icons";
import { FEATURES } from "@/data/home";

export function Features() {
  return (
    <section className="bg-white">
      <div className="container-x py-20 md:py-28">
        <SectionHeading
          eyebrow="Pourquoi QuickConso"
          title="Un crédit pensé pour vous simplifier la vie"
          subtitle="On a repris le crédit conso de zéro pour le rendre rapide, clair et vraiment flexible."
        />
        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <StaggerItem key={f.title}>
              <div className="h-full rounded-3xl bg-mint p-7 transition-colors hover:bg-brand-50">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-brand-700 shadow-card">
                  <ProductIcon name={f.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-[19px] font-semibold text-ink">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink/65">{f.body}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
