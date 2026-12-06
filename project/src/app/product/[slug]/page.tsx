import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";
import { SectionHeading } from "@/components/section";
import { PrimaryButton, SecondaryButton } from "@/components/cta";
import { CtaBanner } from "@/components/sections/cta-banner";
import {
  TransactionsCard,
  InvoiceScanCard,
  BudgetCard,
  ConnectionsCard,
  NotificationStack,
  ReceiptCard,
} from "@/components/fintech/feature-visuals";
import { products, getProduct, type ProductFeatureRow } from "@/lib/data/products";
import { siteConfig } from "@/lib/data/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return { title: product.eyebrow, description: product.subtitle };
}

function Visual({ kind }: { kind: ProductFeatureRow["visual"] }) {
  const map = {
    transactions: <TransactionsCard />,
    invoice: <InvoiceScanCard />,
    budget: <BudgetCard className="mx-auto max-w-sm" />,
    connections: <ConnectionsCard className="mx-auto max-w-sm" />,
    notifications: (
      <div className="rounded-3xl border border-border bg-muted/40 p-5">
        <NotificationStack />
      </div>
    ),
    receipt: <ReceiptCard />,
  };
  return map[kind];
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px]"
          style={{
            background:
              "radial-gradient(55% 55% at 50% 30%, rgba(43,167,255,0.14) 0%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 30%, #f2fbfd 100%)",
          }}
        />
        <div className="fuse-container pt-16 pb-10 md:pt-24 text-center">
          <Reveal className="flex flex-col items-center gap-5">
            <h1 className="fuse-h1 mx-auto max-w-3xl text-balance">{product.title}</h1>
            <p className="fuse-lead mx-auto max-w-xl text-pretty">{product.subtitle}</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              <PrimaryButton href="/contact">Créer mon compte</PrimaryButton>
              <SecondaryButton href="/contact">Nous contacter</SecondaryButton>
            </div>
            <p className="mt-4 max-w-2xl text-[0.9rem] text-muted-foreground">{siteConfig.trustLine}</p>
          </Reveal>
        </div>
      </section>

      {/* Stat cards */}
      <section className="py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow={product.sectionEyebrow}
            title={product.sectionTitle}
            lead={product.sectionSubtitle}
          />
          <RevealGroup className="mt-12 grid gap-6 md:grid-cols-3">
            {product.cards.map((c) => (
              <RevealItem key={c.title}>
                <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-7">
                  <h3 className="text-[1.15rem] font-medium text-[var(--ink)]">{c.title}</h3>
                  <p className="mt-3 flex-1 text-[0.92rem] leading-relaxed text-muted-foreground">
                    {c.body}
                  </p>
                  <div className="mt-6 border-t border-border pt-5">
                    <p className="fuse-h3 text-[var(--ink)]">{c.stat.value}</p>
                    <p className="mt-1 text-[0.85rem] text-muted-foreground">{c.stat.label}</p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Alternating features */}
      <section className="py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow={product.featuresEyebrow}
            title={product.featuresTitle}
            lead={product.featuresSubtitle}
          />
          <div className="mt-16 flex flex-col gap-16 md:gap-24">
            {product.features.map((f, i) => {
              const reverse = i % 2 === 1;
              return (
                <div
                  key={f.title}
                  className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
                >
                  <Reveal
                    direction={reverse ? "left" : "right"}
                    className={reverse ? "lg:order-2" : ""}
                  >
                    <h3 className="fuse-h3 text-balance">{f.title}</h3>
                    <p className="fuse-lead mt-4 text-pretty">{f.body}</p>
                    <ul className="mt-6 space-y-3">
                      {f.points.map((p) => (
                        <li key={p} className="flex items-start gap-3 text-[0.95rem] text-[var(--ink)]/85">
                          <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                            <Check className="size-3" strokeWidth={3} />
                          </span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                  <Reveal
                    direction={reverse ? "right" : "left"}
                    delay={0.1}
                    className={reverse ? "lg:order-1" : ""}
                  >
                    <div className="rounded-3xl border border-border bg-muted/30 p-6">
                      <Visual kind={f.visual} />
                    </div>
                  </Reveal>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
