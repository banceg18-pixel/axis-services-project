import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEGAL, getLegal } from "@/data/legal";
import { Pop } from "@/components/animations/Pop";

export function generateStaticParams() {
  return LEGAL.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegal(slug);
  if (!doc) return {};
  return { title: doc.title, description: doc.intro };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = getLegal(slug);
  if (!doc) notFound();

  return (
    <section className="bg-white">
      <div className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Pop>
            <h1 className="display text-[34px] md:text-[48px]">{doc.title}</h1>
            <p className="mt-4 text-sm text-ink/55">Dernière mise à jour : <span className="text-ink">{doc.updated}</span></p>
            <p className="mt-8 text-[16px] leading-relaxed text-ink/75">{doc.intro}</p>
          </Pop>

          <div className="mt-10 space-y-10">
            {doc.sections.map((sec, i) => (
              <Pop key={i}>
                {sec.heading && <h2 className="font-display text-[20px] font-semibold text-ink">{sec.heading}</h2>}
                <div className="mt-3 space-y-4 text-[16px] leading-relaxed text-ink/75">
                  {sec.body.map((p, j) => <p key={j}>{p}</p>)}
                </div>
                {sec.items && (
                  <ul className="mt-4 space-y-2.5">
                    {sec.items.map((it, j) => (
                      <li key={j} className="flex gap-3 text-[16px] leading-relaxed text-ink/75">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{it}
                      </li>
                    ))}
                  </ul>
                )}
              </Pop>
            ))}

            {doc.footerNote && (
              <Pop>
                <div className="rounded-2xl bg-mint p-6">
                  <h2 className="font-display text-[20px] font-semibold text-ink">{doc.footerNote.heading}</h2>
                  <p className="mt-3 text-[16px] leading-relaxed text-ink/75">{doc.footerNote.body}</p>
                </div>
              </Pop>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
