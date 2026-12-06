import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LEGAL, getLegal } from "@/data/legal";
import { Reveal } from "@/components/animations/Reveal";

export function generateStaticParams() {
  return LEGAL.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegal(slug);
  if (!doc) return {};
  return { title: doc.title, description: doc.intro };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getLegal(slug);
  if (!doc) notFound();

  return (
    <section className="bg-white">
      <div className="container-x py-16 md:py-24">
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <h1 className="h-display text-[34px] md:text-[48px]">{doc.title}</h1>
            <p className="mt-4 text-sm text-navy/60">
              Dernière mise à jour : <span className="text-navy">{doc.effectiveDate}</span>
            </p>
            <p className="mt-8 text-[16px] leading-relaxed text-navy/75">{doc.intro}</p>
          </Reveal>

          <div className="mt-10 space-y-10">
            {doc.sections.map((sec, i) => (
              <Reveal key={i}>
                <div>
                  {sec.heading && (
                    <h2 className="text-[20px] font-medium text-navy">{sec.heading}</h2>
                  )}
                  <div className="mt-3 space-y-4 text-[16px] leading-relaxed text-navy/75">
                    {sec.body.map((p, j) => (
                      <p key={j}>{p}</p>
                    ))}
                  </div>
                  {sec.items && (
                    <ul className="mt-4 space-y-2.5">
                      {sec.items.map((it, j) => (
                        <li key={j} className="flex gap-3 text-[16px] leading-relaxed text-navy/75">
                          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-brand" />
                          {it}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Reveal>
            ))}

            {doc.footerNote && (
              <Reveal>
                <div className="border-t border-ice-2 pt-8">
                  <h2 className="text-[20px] font-medium text-navy">{doc.footerNote.heading}</h2>
                  <p className="mt-3 text-[16px] leading-relaxed text-navy/75">
                    {doc.footerNote.body}
                  </p>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
