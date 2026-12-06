import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";
import { Eyebrow } from "@/components/section";
import { SecondaryButton } from "@/components/cta";
import { stories, featuredStorySlugs } from "@/lib/data/customer-stories";

const gradients = [
  "linear-gradient(135deg, #0b2a3a 0%, #114b63 100%)",
  "linear-gradient(135deg, #10233a 0%, #2a3f73 100%)",
  "linear-gradient(135deg, #0d2e26 0%, #1d5a47 100%)",
];

export function StoriesStrip({
  eyebrow = "Customer stories",
  title = "Finance teams that moved faster with Fuse",
}: {
  eyebrow?: string;
  title?: string;
}) {
  const featured = featuredStorySlugs
    .map((slug) => stories.find((s) => s.slug === slug)!)
    .filter(Boolean);

  return (
    <section className="py-16 md:py-24">
      <div className="fuse-container">
        <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4 max-w-xl">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="fuse-h2 text-balance">{title}</h2>
          </div>
          <SecondaryButton href="/customer-stories">Read all customer stories</SecondaryButton>
        </Reveal>

        <RevealGroup className="mt-10 grid gap-5 md:grid-cols-3">
          {featured.map((s, i) => (
            <RevealItem key={s.slug}>
              <Link
                href={`/customer-stories/${s.slug}`}
                className="group block h-full overflow-hidden rounded-3xl border border-border"
              >
                <div
                  className="relative flex h-full min-h-[22rem] flex-col justify-end p-6 text-white"
                  style={{ background: gradients[i % gradients.length] }}
                >
                  <div
                    aria-hidden
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        "radial-gradient(60% 60% at 70% 20%, rgba(255,255,255,0.4), transparent)",
                    }}
                  />
                  <div className="relative">
                    <p className="mb-3 text-[0.72rem] font-medium uppercase tracking-wider text-white/70">
                      {s.company}
                    </p>
                    <p className="text-[1.25rem] font-medium leading-snug">{s.headline}</p>
                    <p className="mt-3 text-[0.9rem] leading-relaxed text-white/80">
                      &ldquo;{s.quote}&rdquo;
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-[0.9rem] font-medium">
                      Read stories{" "}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
