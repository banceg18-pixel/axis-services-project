import {
  Activity,
  LayoutDashboard,
  QrCode,
  Wallet,
  ShieldCheck,
  Lock,
  Radar,
  Check,
  ArrowRight,
} from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";
import { Eyebrow, SectionHeading } from "@/components/section";
import { ArrowLink, SecondaryButton } from "@/components/cta";
import {
  TransactionsCard,
  NotificationStack,
  BudgetCard,
  InvoiceScanCard,
  ConnectionsCard,
} from "@/components/fintech/feature-visuals";
import { IntegrationTile } from "@/components/fintech/integration-tile";
import { integrations } from "@/lib/data/integrations";
import { cn } from "@/lib/utils";

/* ---- Feature grid: everything to accept crypto payments ---------------- */

const gridFeatures = [
  {
    icon: Activity,
    title: "Suivi des paiements en temps réel",
    body: "Pacrau surveille la blockchain pour vous : chaque paiement est détecté, rapproché de la bonne commande et confirmé automatiquement.",
    href: "/product/suivi-on-chain",
    visual: <TransactionsCard />,
  },
  {
    icon: LayoutDashboard,
    title: "Tableau de bord marchand",
    body: "Encaissements, paiements en attente, confirmés ou échoués, et l'historique complet de vos transactions, réunis au même endroit.",
    href: "/product/tableau-de-bord",
    visual: <BudgetCard />,
  },
  {
    icon: QrCode,
    title: "Page de paiement prête à l'emploi",
    body: "Intégrez Pacrau à votre site e-commerce ou utilisez une page de paiement générée par la plateforme. Le client obtient le montant exact et l'adresse à payer.",
    href: "/product/page-de-paiement",
    visual: <InvoiceScanCard />,
  },
  {
    icon: Wallet,
    title: "Portefeuille non-custodial",
    body: "Connectez votre propre portefeuille, par exemple Trust Wallet. Les paiements arrivent directement chez vous : Pacrau ne conserve jamais vos fonds.",
    href: "/product/portefeuille-non-custodial",
    visual: <ConnectionsCard />,
  },
];

export function FeatureGrid() {
  return (
    <section id="produit" className="scroll-mt-24 py-16 md:py-24">
      <div className="fuse-container">
        <SectionHeading
          eyebrow="Tout ce qu'il faut pour encaisser en crypto"
          title="Une seule plateforme pour accepter les paiements crypto."
          lead="Pacrau réunit la page de paiement, le suivi on-chain et le tableau de bord — sans que vous ayez à développer vous-même la technologie blockchain."
        />
        <RevealGroup className="mt-12 grid gap-6 md:grid-cols-2">
          {gridFeatures.map((f) => (
            <RevealItem key={f.title}>
              <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-6 md:p-7">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                    <f.icon className="size-5" />
                  </span>
                  <h3 className="text-[1.2rem] font-medium text-[var(--ink)]">{f.title}</h3>
                </div>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{f.body}</p>
                <ArrowLink href={f.href} className="mt-4">
                  En savoir plus
                </ArrowLink>
                <div className="mt-6 rounded-2xl bg-muted/50 p-4">{f.visual}</div>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

/* ---- Generic split feature section (text + checklist + visual) ---------- */

export function FeatureSplit({
  eyebrow,
  title,
  body,
  points,
  visual,
  reverse = false,
  tint = false,
  id,
}: {
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  visual: React.ReactNode;
  reverse?: boolean;
  tint?: boolean;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(tint ? "bg-muted/40" : "", "scroll-mt-24 py-16 md:py-24")}
    >
      <div className="fuse-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal direction={reverse ? "left" : "right"} className={reverse ? "lg:order-2" : ""}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="fuse-h2 mt-4 text-balance">{title}</h2>
          <p className="fuse-lead mt-4 text-pretty">{body}</p>
          <ul className="mt-6 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[0.95rem] text-[var(--ink)]/85">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal direction={reverse ? "right" : "left"} delay={0.1} className={reverse ? "lg:order-1" : ""}>
          {visual}
        </Reveal>
      </div>
    </section>
  );
}

export function VisibilitySection() {
  return (
    <FeatureSplit
      eyebrow="Suivi en temps réel"
      title="Chaque paiement, suivi automatiquement."
      body="La plupart des solutions crypto laissent le commerçant vérifier les transactions à la main. Pacrau surveille la blockchain et vous informe dès qu'un paiement est confirmé."
      points={[
        "Détection automatique des paiements sur la blockchain",
        "Rapprochement entre le paiement et la bonne commande",
        "Statuts clairs : en attente, confirmé, échoué",
        "Notifications et webhooks en temps réel",
        "Historique complet, exportable à tout moment",
      ]}
      visual={
        <div className="rounded-3xl border border-border bg-muted/40 p-5">
          <NotificationStack />
        </div>
      }
    />
  );
}

export function ControlsSection() {
  return (
    <FeatureSplit
      reverse
      tint
      eyebrow="Vos fonds, votre contrôle"
      title="Vos cryptomonnaies restent toujours chez vous."
      body="Pacrau ne détient jamais vos fonds et ne se substitue pas à votre portefeuille. Vous connectez votre wallet, vos clients paient, et vous recevez directement."
      points={[
        "100 % non-custodial : les fonds vont droit dans votre portefeuille",
        "Compatible avec Trust Wallet et les portefeuilles courants",
        "Paiements en USDT, le stablecoin le plus utilisé",
        "Pacrau n'a jamais accès à vos fonds",
        "Vous gardez vos clés, vous gardez le contrôle",
      ]}
      visual={<BudgetCard className="mx-auto max-w-sm" />}
    />
  );
}

export function IntegrationSection() {
  return (
    <FeatureSplit
      id="fonctionnement"
      eyebrow="Intégration simple"
      title="Encaissez en crypto, sans compétences techniques."
      body="Pas besoin de développer toute la technologie blockchain. Ajoutez Pacrau à votre boutique comme une solution de paiement classique et commencez à encaisser."
      points={[
        "Page de paiement hébergée, prête en quelques clics",
        "Intégration à votre site e-commerce via une API",
        "Montant exact et adresse générés pour chaque commande",
        "Notification automatique dès la confirmation du paiement",
        "Documentation claire pour vos développeurs",
      ]}
      visual={<ConnectionsCard className="mx-auto max-w-sm" />}
    />
  );
}

/* ---- Stats row --------------------------------------------------------- */

const stats = [
  { value: "0 %", label: "Commission sur vos paiements", sub: "Vous ne payez qu'un abonnement" },
  { value: "100 %", label: "Non-custodial", sub: "Vos fonds, dans votre portefeuille" },
  { value: "< 5 min", label: "Pour intégrer Pacrau", sub: "Page de paiement ou API" },
  { value: "24/7", label: "Surveillance on-chain", sub: "Confirmation automatique des paiements" },
];

export function StatsRow() {
  return (
    <section className="py-16 md:py-20">
      <div className="fuse-container">
        <RevealGroup className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <RevealItem key={s.label} className="text-center">
              <p className="fuse-h2 text-[var(--ink)]">{s.value}</p>
              <p className="mt-2 text-[0.95rem] font-medium text-[var(--ink)]">{s.label}</p>
              <p className="mt-1 text-[0.85rem] text-muted-foreground">{s.sub}</p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}

/* ---- Integrations teaser ----------------------------------------------- */

export function IntegrationsTeaser() {
  // Decorative sparse grid (6 cols x 4 rows) with logos scattered.
  const picks = integrations.slice(0, 12);
  const cells = Array.from({ length: 24 });
  const placement = [1, 3, 6, 8, 10, 12, 13, 16, 18, 20, 22, 2];
  return (
    <section className="py-16 md:py-24">
      <div className="fuse-container grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal direction="right">
          <Eyebrow>Intégrations</Eyebrow>
          <h2 className="fuse-h2 mt-4 text-balance">S&apos;intègre à votre boutique et à vos portefeuilles</h2>
          <p className="fuse-lead mt-4 text-pretty">
            Pacrau se connecte à votre stack e-commerce et à vos portefeuilles crypto en quelques
            minutes. Pas de migration, pas de friction : juste des paiements crypto qui s&apos;intègrent
            comme une solution de paiement classique.
          </p>
          <SecondaryButton href="/contact" className="mt-6">
            Créer mon compte <ArrowRight className="size-4" />
          </SecondaryButton>
        </Reveal>
        <Reveal direction="left" delay={0.1}>
          <div className="grid grid-cols-6 gap-3">
            {cells.map((_, i) => {
              const idx = placement.indexOf(i);
              const integ = idx >= 0 ? picks[idx] : null;
              return (
                <div
                  key={i}
                  className="flex aspect-square items-center justify-center rounded-xl bg-muted/50"
                >
                  {integ ? (
                    <IntegrationTile initial={integ.initial} color={integ.color} />
                  ) : null}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---- Security teaser ---------------------------------------------------- */

const securityCards = [
  {
    icon: Lock,
    title: "Non-custodial par conception",
    body: "Pacrau ne détient jamais vos cryptomonnaies. Les paiements vont directement dans le portefeuille que vous connectez à votre compte.",
  },
  {
    icon: Radar,
    title: "Vérification on-chain",
    body: "Chaque transaction est vérifiée directement sur la blockchain avant d'être marquée comme confirmée. Pas de confirmation à l'aveugle.",
  },
  {
    icon: ShieldCheck,
    title: "Surveillance continue",
    body: "Pacrau surveille en permanence les paiements pour détecter les retards, les montants incorrects et les transactions échouées.",
  },
];

export function SecurityTeaser() {
  return (
    <section id="securite" className="scroll-mt-24 bg-muted/40 py-16 md:py-24">
      <div className="fuse-container">
        <SectionHeading
          eyebrow="Sécurité & confiance"
          title="Conçu pour la confiance et la transparence"
          lead="Pacrau fournit l'infrastructure, vous gardez les fonds. Chaque paiement est vérifié directement sur la blockchain."
        />
        <RevealGroup className="mt-12 grid gap-6 md:grid-cols-3">
          {securityCards.map((c) => (
            <RevealItem key={c.title}>
              <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-6">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[var(--ink)] text-white">
                  <c.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-[1.1rem] font-medium text-[var(--ink)]">{c.title}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-muted-foreground">{c.body}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
        <Reveal className="mt-10 flex justify-center">
          <ArrowLink href="/contact">Discuter de votre cas d&apos;usage</ArrowLink>
        </Reveal>
      </div>
    </section>
  );
}

/* ---- How it works ------------------------------------------------------- */

const steps = [
  {
    n: "01",
    title: "Créez votre compte et connectez votre portefeuille",
    body: "Renseignez les informations de votre activité et associez votre portefeuille crypto, par exemple Trust Wallet, à votre compte marchand.",
  },
  {
    n: "02",
    title: "Intégrez le paiement à votre boutique",
    body: "Ajoutez Pacrau à votre site e-commerce ou utilisez une page de paiement générée par la plateforme. Aucune technologie blockchain à développer.",
  },
  {
    n: "03",
    title: "Encaissez et suivez automatiquement",
    body: "Vos clients paient en crypto, Pacrau vérifie la blockchain et vous notifie. Les fonds arrivent directement dans votre portefeuille.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-16 md:py-24">
      <div className="fuse-container">
        <SectionHeading
          eyebrow="Comment ça marche"
          title="Encaissez en crypto en trois étapes"
          lead="De la création du compte au premier paiement reçu, en quelques minutes."
        />
        <RevealGroup className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <RevealItem key={s.n}>
              <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-7">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-muted text-[0.9rem] font-semibold text-[var(--ink)]">
                  {s.n}
                </span>
                <h3 className="mt-6 text-[1.2rem] font-medium text-[var(--ink)]">{s.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
