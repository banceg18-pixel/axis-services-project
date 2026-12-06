import type { Metadata } from "next";
import { MessageSquare, LifeBuoy, Clock, CalendarDays } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ContactForm } from "@/components/sections/contact-form";
import { PrimaryButton } from "@/components/cta";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Une question sur Pacrau, les tarifs, le support ou une démo ? Notre équipe est là pour vous aider.",
};

const methods = [
  { icon: MessageSquare, title: "Questions commerciales", body: "Pour vos questions sur les tarifs, les offres sur mesure ou les besoins des grandes organisations. Réponse sous 4 h les jours ouvrés." },
  { icon: LifeBuoy, title: "Support technique", body: "Besoin d'aide avec votre compte, l'intégration, votre portefeuille ou vos paiements ? Notre équipe support est là quand il le faut." },
  { icon: Clock, title: "Temps de réponse", body: "Première réponse en moins de 4 h en moyenne les jours ouvrés. Un support fiable assuré par des spécialistes du produit et du paiement." },
];

export default function ContactPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px]"
          style={{
            background:
              "radial-gradient(55% 55% at 50% 30%, rgba(43,167,255,0.12) 0%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 30%, #f2fbfd 100%)",
          }}
        />
        <div className="fuse-container pt-16 pb-10 md:pt-24 text-center">
          <Reveal className="flex flex-col items-center gap-5">
            <h1 className="fuse-h1 mx-auto max-w-2xl text-balance">Parlons de votre projet.</h1>
            <p className="fuse-lead mx-auto max-w-xl text-pretty">
              Une question sur les tarifs, un besoin de support, ou l&apos;envie de voir Pacrau en
              action ? Notre équipe est là pour vous aider.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="pb-16 md:pb-24">
        <div className="fuse-container grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <Reveal direction="right" className="flex flex-col gap-6">
            {methods.map((m) => (
              <div key={m.title} className="flex gap-4 rounded-3xl border border-border bg-white p-6">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                  <m.icon className="size-5" />
                </span>
                <div>
                  <h3 className="text-[1.05rem] font-medium text-[var(--ink)]">{m.title}</h3>
                  <p className="mt-1.5 text-[0.9rem] leading-relaxed text-muted-foreground">{m.body}</p>
                </div>
              </div>
            ))}
          </Reveal>
          <Reveal direction="left" delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </section>

      {/* Book a demo */}
      <section className="pb-16 md:pb-24">
        <div className="fuse-container">
          <Reveal className="relative overflow-hidden rounded-[2rem] border border-border p-10 md:p-14">
            <div
              aria-hidden
              className="absolute inset-0 -z-10"
              style={{ background: "radial-gradient(120% 120% at 50% 0%, #cdeafd 0%, #e8f5fd 40%, #ffffff 85%)" }}
            />
            <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-[var(--ink)] text-white">
                  <CalendarDays className="size-5" />
                </div>
                <h2 className="fuse-h3 text-balance">Demander une démo</h2>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                  Vous préférez voir Pacrau en action avant de vous lancer ? Réservez une démo de
                  30 minutes avec un spécialiste. Nous vous montrons la plateforme, répondons à vos
                  questions et vous recontactons avec une proposition adaptée à votre activité.
                </p>
              </div>
              <PrimaryButton href="/contact">Réserver une démo de 30 min</PrimaryButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
