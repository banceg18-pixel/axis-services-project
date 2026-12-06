import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRETS, getPret } from "@/data/prets";
import { Button } from "@/components/ui/Button";
import { CtaBand } from "@/components/sections/CtaBand";
import { Faq } from "@/components/sections/Faq";
import { Pop } from "@/components/animations/Pop";
import { ProductIcon, ArrowRight, CheckIcon } from "@/components/ui/icons";

export function generateStaticParams() {
  return PRETS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPret(slug);
  if (!p) return {};
  return { title: p.title, description: p.excerpt };
}

export default async function PretDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pret = getPret(slug);
  if (!pret) notFound();

  return (
    <>
      <section className="relative overflow-hidden bg-mint">
        <div className="blob h-64 w-64 -left-16 -top-20 bg-brand" style={{ opacity: 0.4 }} />
        <div className="container-x relative pt-10 md:pt-14">
          <Link href="/prets" className="inline-flex items-center gap-2 text-sm font-medium text-ink/60 transition-colors hover:text-ink">
            <ArrowRight className="h-4 w-4 rotate-180" /> Tous nos prêts
          </Link>
          <div className="mt-8 grid items-center gap-10 pb-16 lg:grid-cols-2 lg:gap-x-12 md:pb-20">
            <Pop>
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-soft">
                <ProductIcon name={pret.icon} className="h-8 w-8" />
              </span>
              <h1 className="display mt-6 text-[38px] leading-[1.05] md:text-[52px]">{pret.title}</h1>
              <p className="mt-3 text-[18px] font-medium text-brand-700">{pret.tagline}</p>
              <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-ink/70">{pret.excerpt}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button href="/demande" variant="primary" arrow>Faire ma demande</Button>
                <Button href="/simulation" variant="outline" arrow>Simuler</Button>
              </div>
              <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-ink shadow-card">
                <span className="text-ink/50">Montant :</span> {pret.amountRange}
              </p>
            </Pop>
            <Pop delay={0.1}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-soft">
                <Image src={pret.image} alt={pret.title} fill sizes="(max-width:1024px) 100vw, 45vw" className="object-cover" priority />
              </div>
            </Pop>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="container-x py-16 md:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-16">
            <div className="lg:col-span-7">
              <div className="space-y-10">
                {pret.sections.map((sec) => (
                  <Pop key={sec.heading}>
                    <h2 className="font-display text-[24px] font-semibold text-ink">{sec.heading}</h2>
                    <div className="mt-3 space-y-4 text-[16px] leading-relaxed text-ink/70">
                      {sec.body.map((b, i) => <p key={i}>{b}</p>)}
                    </div>
                  </Pop>
                ))}
              </div>
            </div>
            <aside className="lg:col-span-5">
              <div className="lg:sticky lg:top-28 rounded-[2rem] border border-ink/5 bg-mint p-8">
                <h3 className="font-display text-[20px] font-semibold text-ink">En bref</h3>
                <ul className="mt-5 space-y-3 text-[15px] text-ink/75">
                  {["Montant " + pret.amountRange, "100 % en ligne, sans paperasse", "Réponse de principe immédiate", "Remboursement anticipé possible"].map((t) => (
                    <li key={t} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white"><CheckIcon className="h-3 w-3" /></span>
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-7">
                  <Button href="/demande" variant="primary" arrow className="w-full">Faire ma demande</Button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <Faq limit={4} />
      <CtaBand />
    </>
  );
}
