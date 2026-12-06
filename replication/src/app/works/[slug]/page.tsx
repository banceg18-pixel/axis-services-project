import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import { projects, getProject, getAdjacentProjects } from "@/data/projects";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.name} – Halo Studio`,
    description: project.overview,
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { previous, next } = getAdjacentProjects(slug);

  return (
    <>
      <section className="pt-10 md:pt-16">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <Reveal>
              <h1 className="font-black uppercase leading-[0.9] tracking-tight text-[13vw] sm:text-[9vw] lg:text-[5.6vw] xl:text-[84px] text-neutral-400/80">
                {project.name}
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="flex gap-10 text-sm">
                <div>
                  <p className="uppercase text-muted mb-2">Service</p>
                  <p className="font-semibold">{project.service}</p>
                </div>
                <div>
                  <p className="uppercase text-muted mb-2">Category</p>
                  <p className="font-semibold">{project.category}</p>
                </div>
                <div>
                  <p className="uppercase text-muted mb-2">Year</p>
                  <p className="font-semibold">{project.year}</p>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15} className="mt-10 md:mt-14">
            <div className="relative aspect-[16/10] rounded-[8px] overflow-hidden bg-mist">
              <Image
                src={project.hero}
                alt={project.name}
                fill
                sizes="100vw"
                className="object-cover"
                priority
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <Reveal>
            <p className="uppercase text-sm tracking-wide font-semibold text-muted mb-4">
              Project Overview
            </p>
            <p className="text-lg md:text-xl text-ink/80 max-w-4xl leading-relaxed">
              {project.overview}
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-6 mt-14">
            {project.gallery.map((src, i) => (
              <Reveal key={src} delay={i * 0.1}>
                <div className="relative aspect-[4/3] rounded-[8px] overflow-hidden bg-mist">
                  <Image
                    src={src}
                    alt={`${project.name} gallery ${i + 1}`}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </Reveal>
            ))}
          </div>

          <div className="grid md:grid-cols-[220px_1fr] gap-8 mt-20">
            <Reveal>
              <p className="uppercase text-sm tracking-wide font-semibold text-muted">
                The Challenge
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-muted max-w-3xl leading-relaxed">
                {project.challenge}
              </p>
            </Reveal>
          </div>

          <div className="grid md:grid-cols-[220px_1fr] gap-8 mt-16">
            <Reveal>
              <p className="uppercase text-sm tracking-wide font-semibold text-muted">
                Results &amp; Impact
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-muted max-w-3xl leading-relaxed">
                {project.results}
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="mt-16">
            <div className="relative aspect-[16/8] rounded-[8px] overflow-hidden bg-mist">
              <Image
                src={project.fullWidth}
                alt={`${project.name} showcase`}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <div className="grid md:grid-cols-[220px_1fr] gap-8 mt-16">
            <Reveal>
              <p className="uppercase text-sm tracking-wide font-semibold text-muted">
                Conclusion
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="text-muted max-w-3xl leading-relaxed">
                {project.conclusion}
              </p>
            </Reveal>
          </div>

          <div className="flex justify-between mt-16">
            <div>
              {previous && (
                <Link
                  href={`/works/${previous.slug}`}
                  className="inline-flex items-center rounded-[10px] bg-black text-white px-8 py-4 font-semibold hover:bg-accent transition-colors"
                >
                  Previous
                </Link>
              )}
            </div>
            <div>
              {next && (
                <Link
                  href={`/works/${next.slug}`}
                  className="inline-flex items-center rounded-[10px] bg-black text-white px-8 py-4 font-semibold hover:bg-accent transition-colors"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
