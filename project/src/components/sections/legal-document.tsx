import { Reveal } from "@/components/reveal";
import { type LegalDoc } from "@/lib/data/legal";

export function LegalDocument({ doc }: { doc: LegalDoc }) {
  return (
    <section className="py-16 md:py-24">
      <div className="fuse-container">
        <Reveal>
          <p className="fuse-eyebrow text-[0.72rem]">
            <span className="size-1.5 rounded-full bg-brand-blue" aria-hidden /> Dernière mise à jour : {doc.updated}
          </p>
          <h1 className="fuse-h1 mt-4 text-balance">{doc.title}</h1>
          <p className="fuse-lead mt-4 max-w-2xl text-pretty">{doc.intro}</p>
        </Reveal>

        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_1fr] lg:gap-16">
          {/* Topics */}
          <aside className="lg:sticky lg:top-24 h-fit">
            <p className="fuse-eyebrow mb-4 text-[0.68rem]">Sommaire</p>
            <nav className="flex flex-col gap-2">
              {doc.sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="text-[0.9rem] text-muted-foreground transition-colors hover:text-[var(--ink)]"
                >
                  {s.heading}
                </a>
              ))}
            </nav>
          </aside>

          {/* Content */}
          <article className="max-w-2xl space-y-12">
            {doc.sections.map((s) => (
              <div key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="fuse-h3 text-[var(--ink)]">{s.heading}</h2>
                {s.paragraphs?.map((p, i) => (
                  <p key={i} className="mt-3 text-[1rem] leading-relaxed text-muted-foreground">
                    {p}
                  </p>
                ))}
                {s.bullets ? (
                  <ul className="mt-4 space-y-2">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3 text-[0.98rem] text-muted-foreground">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-blue" aria-hidden />
                        {b}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </article>
        </div>
      </div>
    </section>
  );
}
