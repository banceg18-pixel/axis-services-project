import { Container, Button } from "@/components/ui";
import PageHeader from "@/components/site/PageHeader";
import type { LegalBlock, LegalDoc } from "@/lib/legal";

const CHECK = "M20 6 9 17l-5-5";
const PHONE = "07 87 03 61 69";
const EMAIL = "contacts@simontransit.fr";

const anchor = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// Headings like "3. Remboursements" carry their own numbering.
const split = (h: string) => {
  const m = h.match(/^(\d+)\.\s+(.*)$/);
  return m ? { n: m[1].padStart(2, "0"), t: m[2] } : { n: "", t: h };
};

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p className="t-body text-ink-muted">{block}</p>;

  if ("list" in block) {
    return (
      <ul className="space-y-2.5">
        {block.list.map((li) => {
          const [lead, ...rest] = li.split(" : ");
          const hasLead = rest.length > 0 && lead.length < 40;
          return (
            <li key={li} className="flex items-start gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden>
                  <path d={CHECK} />
                </svg>
              </span>
              <span className="t-body text-ink-muted">
                {hasLead ? (
                  <>
                    <span className="font-semibold text-ink">{lead} : </span>
                    {rest.join(" : ")}
                  </>
                ) : (
                  li
                )}
              </span>
            </li>
          );
        })}
      </ul>
    );
  }

  const { head, rows } = block.table;

  // Two-column tables without header are key / value sheets.
  if (!head && rows.every((r) => r.length === 2)) {
    return (
      <dl className="divide-y divide-line overflow-hidden rounded-md border border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 bg-surface px-4 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4">
            <dt className="t-body-sm text-ink-muted">{k}</dt>
            <dd className="t-body-sm font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-line">
      <table className="t-body-sm w-full min-w-[560px] border-collapse text-left">
        {head && (
          <thead>
            <tr className="bg-surface-inverse text-ink-inverse">
              {head.map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-line">
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 ? "bg-surface" : "bg-surface-raised"}>
              {row.map((cell, j) => (
                <td key={j} className={j === 0 ? "px-4 py-3 align-top font-semibold text-ink" : "px-4 py-3 align-top text-ink-muted"}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LegalPage({ doc }: { doc: LegalDoc; slug: string }) {
  return (
    <>
      <PageHeader title={doc.title} subtitle={doc.intro}>
        {doc.highlights ? (
          <dl className="mt-10 grid max-w-4xl grid-cols-2 gap-x-8 gap-y-6 border-t border-white/15 pt-8 md:grid-cols-4">
            {doc.highlights.map((h) => (
              <div key={h.label}>
                <dt className="sr-only">{h.label}</dt>
                <dd>
                  <span className="tnum block font-display text-[30px] font-semibold leading-none text-white">{h.value}</span>
                  <span className="t-body-sm mt-2 block text-white/70">{h.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          doc.updated && <p className="t-body-sm mt-6 text-white/60">Dernière mise à jour : {doc.updated}</p>
        )}
      </PageHeader>

      <section className="bg-surface-sunken py-12 md:py-16">
        <Container className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
          {/* Table of contents */}
          <aside className="hidden lg:block">
            <nav className="sticky top-28 rounded-md border border-line bg-surface-raised p-5 shadow-sm" aria-label="Sommaire">
              <p className="t-label text-ink">Sommaire</p>
              <ol className="mt-3 space-y-1">
                {doc.sections.map((s) => {
                  const { n, t } = split(s.heading);
                  return (
                    <li key={s.heading}>
                      <a href={`#${anchor(s.heading)}`} className="t-body-sm flex gap-2 rounded-sm px-2 py-1.5 text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink">
                        {n && <span className="tnum text-primary">{n}</span>}
                        <span>{t}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </aside>

          <div className="min-w-0 space-y-5">
            {doc.sections.map((s) => {
              const { n, t } = split(s.heading);
              return (
                <article
                  key={s.heading}
                  id={anchor(s.heading)}
                  className="scroll-mt-28 rounded-md border border-line bg-surface-raised p-6 shadow-sm md:p-8"
                >
                  <h2 className="t-h3 flex items-baseline gap-3 text-ink">
                    {n && <span className="tnum font-display text-primary">{n}</span>}
                    {t}
                  </h2>
                  <div className="mt-4 space-y-4">
                    {s.body.map((b, i) => (
                      <Block key={i} block={b} />
                    ))}
                  </div>
                </article>
              );
            })}

            <div className="ct-on-dark flex flex-col gap-5 rounded-md bg-surface-brand p-6 text-on-brand md:flex-row md:items-center md:justify-between md:p-8">
              <div>
                <p className="t-h3 text-white">Une question ? Parlons-en.</p>
                <p className="t-body mt-1 text-white/75">
                  <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="hover:text-white">{PHONE}</a> · {" "}
                  <a href={`mailto:${EMAIL}`} className="hover:text-white">{EMAIL}</a> · lun.-ven., 8 h – 18 h
                </p>
              </div>
              <Button href="/contact" className="shrink-0">Nous contacter</Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
