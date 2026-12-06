import type { Metadata } from "next";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";
import { SectionHeading } from "@/components/section";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Pacrau rend les paiements en cryptomonnaies simples à accepter pour tous les commerçants.",
};

const stats = [
  { value: "2025", label: "Année de lancement de Pacrau" },
  { value: "USDT", label: "Le stablecoin au cœur des paiements" },
  { value: "100 %", label: "Non-custodial, par conception" },
  { value: "0 %", label: "De commission sur vos paiements" },
];

const team = [
  { name: "Alexandra Kim", role: "CEO & cofondatrice" },
  { name: "David Reyes", role: "CTO & cofondateur" },
  { name: "Priya Nair", role: "Responsable produit" },
  { name: "James Reilly", role: "Responsable conformité" },
  { name: "Anika Roy", role: "Responsable succès client" },
  { name: "Ali Hussain", role: "Responsable ingénierie" },
];

const values = [
  { title: "Transparence", body: "Nous construisons avec honnêteté — dans le produit, les tarifs et la communication avec nos marchands." },
  { title: "Obsession du client", body: "Chaque décision produit part d'un vrai problème de commerçant. Nous parlons à nos utilisateurs chaque semaine." },
  { title: "Rapidité maîtrisée", body: "Nous allons vite, mais jamais au détriment de la sécurité, de la fiabilité ou de la confiance qu'on nous accorde." },
  { title: "Simple par design", body: "La crypto est déjà assez complexe. Notre rôle est de masquer cette complexité, pas d'en rajouter." },
];

function Avatar({ name, seed }: { name: string; seed: number }) {
  const gradients = [
    "from-brand-blue to-brand-purple",
    "from-brand-green to-brand-blue",
    "from-brand-purple to-brand-blue-light",
    "from-[#1b2a33] to-brand-blue",
    "from-brand-blue-light to-brand-green",
    "from-brand-purple to-[#1b2a33]",
  ];
  const initials = name.split(" ").map((n) => n[0]).slice(0, 2).join("");
  return (
    <div
      className={`flex aspect-square w-full items-center justify-center rounded-3xl bg-gradient-to-br ${gradients[seed % gradients.length]} text-2xl font-medium text-white`}
      aria-hidden
    >
      {initials}
    </div>
  );
}

export default function AboutPage() {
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
            <h1 className="fuse-h1 mx-auto max-w-3xl text-balance">
              Rendre les paiements crypto simples pour tous les commerçants.
            </h1>
            <p className="fuse-lead mx-auto max-w-2xl text-pretty">
              Accepter la cryptomonnaie demande encore trop de technique. Pacrau fournit
              l&apos;infrastructure pour encaisser en USDT aussi simplement qu&apos;avec une solution
              de paiement classique — tout en laissant les fonds sous le contrôle du marchand.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="pb-8">
        <div className="fuse-container">
          <RevealGroup className="grid gap-8 rounded-3xl border border-border bg-muted/30 p-10 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <RevealItem key={s.label} className="text-center">
                <p className="fuse-h2 text-[var(--ink)]">{s.value}</p>
                <p className="mt-2 text-[0.88rem] text-muted-foreground">{s.label}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 md:py-24">
        <div className="fuse-container grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal direction="right">
            <h2 className="fuse-h2 mt-4 text-balance">Né d&apos;un vrai problème de commerçant.</h2>
          </Reveal>
          <Reveal direction="left" delay={0.1} className="space-y-4 text-[1rem] leading-relaxed text-muted-foreground">
            <p>
              Pacrau est né d&apos;un constat simple : de plus en plus de clients veulent payer en
              crypto, mais rares sont les commerçants capables de mettre en place la technologie
              nécessaire pour les accepter sereinement.
            </p>
            <p>
              Entre la surveillance de la blockchain, la vérification des montants et le
              rapprochement des commandes, tout reposait sur des manipulations manuelles et
              risquées.
            </p>
            <p>
              Nous avons créé Pacrau pour que n&apos;importe quelle boutique puisse encaisser en USDT
              en quelques minutes, sans jamais confier ses fonds à un tiers.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-muted/40 py-16 md:py-24">
        <div className="fuse-container text-center">
          <SectionHeading
            eyebrow="Notre mission"
            title="Rendre les paiements crypto aussi simples qu'un paiement classique."
            lead="Offrir à chaque commerçant l'infrastructure pour créer, suivre et confirmer des paiements en cryptomonnaie de manière automatisée — en gardant toujours les fonds sous le contrôle du marchand."
          />
        </div>
      </section>

      {/* Team */}
      <section className="py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow="Équipe"
            title="Les personnes derrière Pacrau."
            lead="Une équipe de spécialistes du paiement, de la blockchain et du produit, réunis pour rendre la crypto utilisable au quotidien."
          />
          <RevealGroup className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m, i) => (
              <RevealItem key={m.name}>
                <div className="rounded-3xl border border-border bg-white p-4">
                  <Avatar name={m.name} seed={i} />
                  <div className="px-2 pb-1 pt-4">
                    <p className="text-[1.05rem] font-medium text-[var(--ink)]">{m.name}</p>
                    <p className="text-[0.88rem] text-muted-foreground">{m.role}</p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Values */}
      <section className="bg-muted/40 py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow="Nos valeurs"
            title="Les principes derrière chaque décision."
          />
          <RevealGroup className="mt-12 grid gap-6 sm:grid-cols-2">
            {values.map((v) => (
              <RevealItem key={v.title}>
                <div className="h-full rounded-3xl border border-border bg-white p-7">
                  <h3 className="text-[1.15rem] font-medium text-[var(--ink)]">{v.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">{v.body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
