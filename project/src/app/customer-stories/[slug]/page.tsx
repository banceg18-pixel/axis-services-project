import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Quote } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";
import { ShareButton } from "@/components/sections/share-button";
import { CtaBanner } from "@/components/sections/cta-banner";
import { stories, getStory } from "@/lib/data/customer-stories";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) return {};
  return { title: story.title, description: story.quote };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) notFound();

  const related = stories.filter((s) => s.slug !== story.slug).slice(0, 2);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px]"
          style={{
            background:
              "radial-gradient(55% 55% at 50% 30%, rgba(43,167,255,0.12) 0%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 30%, #f2fbfd 100%)",
          }}
        />
        <div className="fuse-container pt-16 md:pt-24">
          <Reveal>
            <p className="fuse-eyebrow text-[0.72rem]">
              <span className="size-1.5 rounded-full bg-brand-blue" aria-hidden />
              {story.headline}
            </p>
            <h1 className="fuse-h1 mt-4 max-w-4xl text-balance">{story.title}</h1>
          </Reveal>
          <RevealGroup className="mt-10 grid gap-6 rounded-3xl border border-border bg-white p-8 sm:grid-cols-2 lg:grid-cols-4">
            {story.stats.map((s) => (
              <RevealItem key={s.label}>
                <p className="fuse-h3 text-[var(--ink)]">{s.value}</p>
                <p className="mt-1 text-[0.85rem] text-muted-foreground">{s.label}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Body + sidebar */}
      <section className="py-16 md:py-24">
        <div className="fuse-container grid gap-12 lg:grid-cols-[1fr_280px] lg:gap-16">
          <article className="max-w-2xl space-y-10">
            <Block title={`About ${story.company}`} body={story.about} />
            <Block title="Challenge" body={story.challenge} />
            <Block title="Solution" body={story.solution} />

            <figure className="rounded-3xl border border-border bg-muted/30 p-8">
              <Quote className="size-7 text-brand-blue" />
              <blockquote className="mt-4 text-[1.3rem] font-medium leading-snug text-[var(--ink)]">
                &ldquo;{story.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-5">
                <p className="text-[0.95rem] font-medium text-[var(--ink)]">{story.author.name}</p>
                <p className="text-[0.85rem] text-muted-foreground">{story.author.role}</p>
              </figcaption>
            </figure>

            <div>
              <h2 className="fuse-h3 text-[var(--ink)]">Results</h2>
              <ul className="mt-4 space-y-3">
                {story.results.map((r) => (
                  <li key={r} className="flex items-start gap-3 text-[0.98rem] text-[var(--ink)]/85">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>

            <Block title="Impact on the finance team" body={story.impact} />
            <Block title="Looking ahead" body={story.lookingAhead} />
          </article>

          <aside className="lg:sticky lg:top-24 h-fit space-y-6 rounded-3xl border border-border bg-white p-6">
            <Meta label="Industry" value={story.industry} />
            <Meta label="Company size" value={story.companySize} />
            <Meta label="Plan" value={story.plan} />
            <div className="border-t border-border pt-5">
              <ShareButton />
            </div>
          </aside>
        </div>
      </section>

      {/* Related */}
      <section className="pb-16 md:pb-24">
        <div className="fuse-container">
          <h2 className="fuse-h3 text-[var(--ink)]">Related stories</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {related.map((s, i) => (
              <Link
                key={s.slug}
                href={`/customer-stories/${s.slug}`}
                className="group block overflow-hidden rounded-3xl border border-border"
              >
                <div
                  className="flex min-h-[14rem] flex-col justify-between p-6 text-white"
                  style={{ background: `linear-gradient(135deg, ${["#0b2a3a", "#1d5a47"][i % 2]} 0%, #0b171d 130%)` }}
                >
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-[0.68rem] font-medium uppercase tracking-wide">
                      {s.industryTag}
                    </span>
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-[0.68rem] font-medium uppercase tracking-wide">
                      {s.segment}
                    </span>
                  </div>
                  <div>
                    <p className="text-[1.1rem] font-medium leading-snug">{s.title}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[0.9rem] font-medium">
                      Read stories <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

function Block({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="fuse-h3 text-[var(--ink)]">{title}</h2>
      <p className="mt-3 text-[1rem] leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[0.72rem] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-[0.95rem] font-medium text-[var(--ink)]">{value}</p>
    </div>
  );
}
