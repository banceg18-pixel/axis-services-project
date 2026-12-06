import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EXPERTISE, getExpertise } from "@/data/expertise";
import { CtaBand } from "@/components/sections/CtaBand";
import { Testimonials } from "@/components/sections/Testimonials";
import { Reveal } from "@/components/animations/Reveal";
import { ArrowRight } from "@/components/ui/icons";

export function generateStaticParams() {
  return EXPERTISE.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getExpertise(slug);
  if (!item) return {};
  return { title: item.title, description: item.excerpt };
}

export default async function SolutionDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getExpertise(slug);
  if (!item) notFound();

  return (
    <>
      <section className="bg-white">
        <div className="container-x pt-10 md:pt-14">
          <Link
            href="/solutions"
            className="inline-flex items-center gap-2 text-sm font-medium text-navy/60 transition-colors hover:text-navy"
          >
            <ArrowRight className="h-4 w-4 rotate-180" />
            Toutes nos solutions
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-x-12">
            <Reveal className="lg:col-span-7">
              <h1 className="h-display text-[34px] md:text-[48px]">{item.title}</h1>
              <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-navy/70">
                {item.excerpt}
              </p>
            </Reveal>
            <Reveal className="lg:col-span-5" delay={0.1}>
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width:1024px) 100vw, 40vw"
                  className="object-cover"
                  priority
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="container-x py-16 md:py-20">
          <article className="max-w-3xl space-y-12">
            {item.sections.map((sec) => (
              <Reveal key={sec.heading}>
                <div>
                  <h2 className="text-[24px] font-medium text-navy">{sec.heading}</h2>
                  <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-navy/70">
                    {sec.body.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </article>
        </div>
      </section>

      <CtaBand
        eyebrow="Contact"
        title="Discutons de votre projet, gratuitement"
        subtitle="Faites simuler votre financement et profitez d'une étude personnalisée, sans engagement, par l'un de nos conseillers."
        ctaLabel="Simuler mon prêt"
      />
      <Testimonials />
    </>
  );
}
