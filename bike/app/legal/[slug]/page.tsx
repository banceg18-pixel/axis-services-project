import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/sections/PageHero";
import { getLegalDoc, legalDocs } from "@/data/legal";

export function generateStaticParams() {
  return legalDocs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) return {};
  return {
    title: doc.title,
    description: doc.description,
    alternates: { canonical: `/legal/${doc.slug}` },
  };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) notFound();

  return (
    <>
      <PageHero eyebrow="Legal" title={doc.title} subtitle={`Last updated: ${doc.updated}`} />
      <section className="bg-paper py-16 lg:py-20">
        <div className="container-px">
          <div className="max-w-3xl space-y-10">
            {doc.sections.map((sec) => (
              <div key={sec.heading}>
                <h2 className="text-xl font-medium text-ink">{sec.heading}</h2>
                <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-muted">
                  {sec.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                {sec.items && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-muted">
                    {sec.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
