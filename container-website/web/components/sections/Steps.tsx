import { Container } from "@/components/ui";
import Reveal from "@/components/Reveal";
import type { HomeContent } from "@/lib/types";

export default function Steps({ steps }: { steps: HomeContent["steps"] }) {
  return (
    <section className="py-14 md:py-20">
      <Container>
        <h2 className="t-h2 text-ink">{steps.title}</h2>
        <p className="t-body-lg mt-3 max-w-prose text-ink-muted">
          Un service complet, de la sélection du conteneur à la livraison sur site.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {steps.items.map((s, i) => (
            <Reveal
              key={s.index}
              delay={i * 130}
              className="group relative flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface-raised p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-primary font-display text-lg font-semibold text-on-primary">
                {s.index}
              </span>
              <h3 className="t-h4 mt-5 text-ink">{s.title}</h3>
              <p className="t-body-sm mt-2 text-ink-muted">{s.description}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
