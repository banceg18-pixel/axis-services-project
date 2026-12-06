import { SectionHeading } from "./SectionHeading";
import { Stagger, StaggerItem } from "@/components/animations/Pop";
import { STEPS } from "@/data/home";

export function Steps({ bg = "mint" }: { bg?: "mint" | "white" }) {
  return (
    <section className={bg === "mint" ? "bg-mint" : "bg-white"}>
      <div className="container-x py-20 md:py-28">
        <SectionHeading
          eyebrow="Comment ça marche"
          title="Votre crédit en 3 étapes, sans paperasse"
          subtitle="Un parcours pensé pour aller vite, du premier clic au déblocage des fonds."
        />
        <Stagger className="relative mt-16 grid gap-8 md:grid-cols-3">
          {STEPS.map((s) => (
            <StaggerItem key={s.num}>
              <div className="relative h-full rounded-3xl border border-ink/5 bg-white p-8 shadow-card">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand font-display text-[22px] font-bold text-white">
                  {s.num}
                </span>
                <h3 className="mt-6 font-display text-[22px] font-semibold text-ink">{s.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink/65">{s.body}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
