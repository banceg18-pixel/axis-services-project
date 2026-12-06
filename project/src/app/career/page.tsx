import type { Metadata } from "next";
import {
  Globe2,
  BadgeDollarSign,
  PieChart,
  HeartPulse,
  GraduationCap,
  Home,
  ArrowRight,
} from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";
import { Eyebrow, SectionHeading } from "@/components/section";
import { PrimaryButton } from "@/components/cta";

export const metadata: Metadata = {
  title: "Careers",
  description: "Build the future of financial operations with us.",
};

const benefits = [
  { icon: Globe2, title: "Remote-first", body: "Work from anywhere. We have team members in 12 countries. Async friendly culture with optional offsites twice a year." },
  { icon: BadgeDollarSign, title: "Competitive pay", body: "Competitive, market-benchmarked compensation reviewed regularly, plus equity for every full time employee." },
  { icon: PieChart, title: "Meaningful equity", body: "Every full time employee receives equity, ensuring everyone shares in the long term success and growth of Fuse." },
  { icon: HeartPulse, title: "Health & benefits", body: "Full health, dental, and vision coverage for you and your dependents. 401(k) with company match." },
  { icon: GraduationCap, title: "Learning budget", body: "Receive a $2,000 annual learning budget for courses, conferences, certifications, books, and professional development opportunities." },
  { icon: Home, title: "Home office setup", body: "Receive a $1,500 one time stipend to create a comfortable, productive, and fully equipped home office workspace." },
];

const roles = [
  { title: "Software Engineer", team: "Engineering", location: "Remote", type: "Full-time" },
  { title: "Backend Manager", team: "Engineering", location: "Remote", type: "Full-time" },
  { title: "Product Designer", team: "Design", location: "Remote", type: "Full-time" },
  { title: "HR Executive", team: "Human Resource", location: "Remote (US)", type: "Full-time" },
  { title: "Account Executive", team: "Sales", location: "Remote (US)", type: "Full-time" },
  { title: "Data Engineer", team: "Engineering", location: "Remote", type: "Full-time" },
];

export default function CareerPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[460px]"
          style={{
            background:
              "radial-gradient(55% 55% at 50% 30%, rgba(43,167,255,0.12) 0%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 30%, #f2fbfd 100%)",
          }}
        />
        <div className="fuse-container pt-16 pb-10 md:pt-24 text-center">
          <Reveal className="flex flex-col items-center gap-5">
            <Eyebrow>Careers</Eyebrow>
            <h1 className="fuse-h1 mx-auto max-w-3xl text-balance">
              Build the future of financial operations with us.
            </h1>
            <p className="fuse-lead mx-auto max-w-xl text-pretty">
              We&apos;re a team of 85 people across 12 countries, building modern financial software
              for ambitious companies.
            </p>
            <PrimaryButton href="#open-roles" className="mt-2">View open roles</PrimaryButton>
          </Reveal>
        </div>
      </section>

      {/* Life at Fuse */}
      <section className="py-16 md:py-24">
        <div className="fuse-container grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="right">
            <Eyebrow>Life at Fuse</Eyebrow>
            <h2 className="fuse-h2 mt-4 text-balance">Where ambitious people do their best work.</h2>
          </Reveal>
          <Reveal direction="left" delay={0.1} className="space-y-4 text-[1rem] leading-relaxed text-muted-foreground">
            <p>We&apos;re not interested in building another software company.</p>
            <p>
              We&apos;re building a place where talented people can do the best work of their careers.
              A place where curiosity is encouraged, ownership is expected, and great ideas move
              quickly from conversation to reality.
            </p>
            <p>
              Our team spans countries, backgrounds, and disciplines, but we share the same mindset:
              solve real problems, support each other, and keep raising the bar.
            </p>
            <p>
              If you&apos;re looking for meaningful work, smart teammates, and the freedom to make an
              impact, we&apos;d love to meet you.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Why Fuse */}
      <section className="bg-muted/40 py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading eyebrow="Why Fuse" title="Work that moves fast and makes a difference." />
          <RevealGroup className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => (
              <RevealItem key={b.title}>
                <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-6">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                    <b.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-[1.1rem] font-medium text-[var(--ink)]">{b.title}</h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-muted-foreground">{b.body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Open positions */}
      <section id="open-roles" className="py-16 md:py-24 scroll-mt-20">
        <div className="fuse-container">
          <SectionHeading eyebrow="Open positions" title="Find your next role." />
          <RevealGroup className="mx-auto mt-12 max-w-3xl divide-y divide-border rounded-3xl border border-border bg-white">
            {roles.map((r) => (
              <RevealItem key={r.title}>
                <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[1.05rem] font-medium text-[var(--ink)]">{r.title}</p>
                    <div className="mt-1 flex flex-wrap gap-2 text-[0.8rem] text-muted-foreground">
                      <span className="rounded-full bg-muted px-2.5 py-0.5">{r.team}</span>
                      <span className="rounded-full bg-muted px-2.5 py-0.5">{r.location}</span>
                      <span className="rounded-full bg-muted px-2.5 py-0.5">{r.type}</span>
                    </div>
                  </div>
                  <PrimaryButton href="/contact" className="px-5 py-2.5 text-[0.85rem]">
                    Apply
                  </PrimaryButton>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Life gallery */}
      <section className="pb-16 md:pb-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow="Life at Fuse"
            title="We take breaks and have fun together"
            lead="Give every finance team the real-time visibility, automated controls, and intelligent tools that were previously only available to companies large enough to afford enterprise software and a 10 person finance team."
          />
          <RevealGroup className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <RevealItem key={i}>
                <div
                  className="aspect-[4/5] rounded-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${["#0b2a3a", "#114b63", "#1d5a47", "#2a3f73"][i % 4]} 0%, #0b171d 120%)`,
                  }}
                  aria-hidden
                />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* No role CTA */}
      <section className="pb-16 md:pb-24">
        <div className="fuse-container">
          <Reveal className="relative overflow-hidden rounded-[2rem] border border-border px-6 py-14 text-center md:px-16">
            <div
              aria-hidden
              className="absolute inset-0 -z-10"
              style={{ background: "radial-gradient(120% 120% at 50% 0%, #cdeafd 0%, #e8f5fd 40%, #ffffff 85%)" }}
            />
            <h2 className="fuse-h3 text-balance">Don&apos;t see the right role?</h2>
            <p className="fuse-lead mx-auto mt-4 max-w-xl text-pretty">
              We&apos;re always looking for exceptional people. Send your resume and a note about how
              you&apos;d like to contribute to Fuse.
            </p>
            <PrimaryButton href="/contact" className="mt-7">
              Send your resume <ArrowRight className="size-4" />
            </PrimaryButton>
          </Reveal>
        </div>
      </section>
    </>
  );
}
