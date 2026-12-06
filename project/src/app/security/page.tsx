import type { Metadata } from "next";
import {
  ShieldCheck,
  EyeOff,
  Users,
  Lock,
  BadgeCheck,
  FileLock2,
  KeyRound,
  Fingerprint,
  ScrollText,
  ArrowRightLeft,
  Database,
} from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";
import { SectionHeading } from "@/components/section";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "Sécurité",
  description:
    "Pacrau est non-custodial par conception : vos fonds restent dans votre portefeuille et chaque paiement est vérifié sur la blockchain.",
};

const builtIn = [
  { icon: ShieldCheck, title: "Non-custodial par conception", body: "Pacrau ne détient jamais vos cryptomonnaies. Les paiements vont directement dans le portefeuille que vous connectez." },
  { icon: EyeOff, title: "Vos données restent privées", body: "Nous collectons le strict nécessaire et n'utilisons jamais vos données pour entraîner des modèles d'IA." },
  { icon: Lock, title: "Infrastructure chiffrée", body: "Données et identifiants protégés par un chiffrement de niveau professionnel, en transit comme au repos." },
];

const commitments = [
  { title: "Architecture non-custodial", body: "Par conception, Pacrau n'a jamais accès à vos fonds ni à vos clés privées. Vous gardez le contrôle total." },
  { title: "Vérification on-chain", body: "Chaque paiement est vérifié directement sur la blockchain avant d'être marqué comme confirmé." },
  { title: "Chiffrement AES-256", body: "Les données sensibles sont chiffrées au repos en AES-256 et en transit via TLS 1.3." },
  { title: "Conformité RGPD", body: "Traitement des données conforme au RGPD, avec accords de traitement disponibles sur demande." },
  { title: "Surveillance continue", body: "Les paiements sont surveillés en permanence pour détecter retards, montants incorrects et échecs." },
  { title: "Journaux d'audit", body: "Connexions, paiements et changements de configuration sont enregistrés pour une traçabilité complète." },
];

const identity = [
  { icon: KeyRound, title: "Contrôle d'accès par rôle", body: "Définissez des permissions par rôle : propriétaire, comptable, développeur ou administrateur du compte marchand." },
  { icon: Fingerprint, title: "Authentification renforcée", body: "Protégez l'accès à votre compte grâce à l'authentification à deux facteurs pour les actions sensibles." },
  { icon: Users, title: "Gestion d'équipe", body: "Invitez votre équipe et attribuez à chacun le niveau d'accès adapté à son rôle, sans partager d'identifiants." },
];

const dataHandling = [
  { icon: ArrowRightLeft, title: "En transit", body: "Toutes les données échangées entre vos appareils et nos serveurs sont chiffrées via TLS 1.3, afin que chaque connexion reste privée." },
  { icon: Database, title: "Au repos", body: "Les données sensibles sont chiffrées au repos en AES-256, et les clés de chiffrement sont gérées de façon sécurisée." },
  { icon: Lock, title: "Clés & fonds", body: "Pacrau ne stocke jamais vos clés privées ni vos fonds. Les paiements arrivent directement dans votre propre portefeuille." },
  { icon: ScrollText, title: "Journaux d'audit", body: "Chaque connexion, paiement et changement de configuration est enregistré dans des journaux horodatés pour une visibilité totale." },
];

export default function SecurityPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[500px]"
          style={{
            background:
              "radial-gradient(55% 55% at 50% 30%, rgba(43,167,255,0.12) 0%, rgba(255,255,255,0) 70%), linear-gradient(#ffffff 30%, #f2fbfd 100%)",
          }}
        />
        <div className="fuse-container pt-16 pb-10 md:pt-24 text-center">
          <Reveal className="flex flex-col items-center gap-5">
            <h1 className="fuse-h1 mx-auto max-w-3xl text-balance">
              Vos fonds et vos données, protégés par conception.
            </h1>
            <p className="fuse-lead mx-auto max-w-xl text-pretty">
              Pacrau est non-custodial : nous ne détenons jamais vos cryptomonnaies. Chaque paiement
              est vérifié directement sur la blockchain, et vos données sont chiffrées de bout en bout.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Built-in security */}
      <section className="py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow="Sécurité intégrée"
            title="La sécurité intégrée à chaque paiement."
            lead="Encaissez en crypto en toute confiance : fonds non détenus, vérification on-chain et chiffrement de niveau professionnel, sans ralentir votre activité."
          />
          <RevealGroup className="mt-12 grid gap-6 md:grid-cols-3">
            {builtIn.map((c) => (
              <RevealItem key={c.title}>
                <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-6">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                    <c.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-[1.1rem] font-medium text-[var(--ink)]">{c.title}</h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-muted-foreground">{c.body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Commitments */}
      <section className="bg-muted/40 py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow="Nos engagements"
            title="La sécurité à chaque niveau."
            lead="Nos principes de sécurité et de conformité, pensés pour protéger vos paiements, vos données et vos fonds."
          />
          <RevealGroup className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {commitments.map((c) => (
              <RevealItem key={c.title}>
                <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-6">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[var(--ink)] text-white">
                    <BadgeCheck className="size-5" />
                  </span>
                  <h3 className="mt-4 text-[1.05rem] font-medium text-[var(--ink)]">{c.title}</h3>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-muted-foreground">{c.body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Identity & permissions */}
      <section className="py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow="Accès & permissions"
            title="Un contrôle d'accès adapté à votre équipe."
            lead="Des contrôles granulaires et des standards d'authentification pensés pour les commerçants qui avancent vite, sans sacrifier la gouvernance."
          />
          <RevealGroup className="mt-12 grid gap-6 md:grid-cols-3">
            {identity.map((c) => (
              <RevealItem key={c.title}>
                <div className="flex h-full flex-col rounded-3xl border border-border bg-white p-6">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                    <c.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-[1.1rem] font-medium text-[var(--ink)]">{c.title}</h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-muted-foreground">{c.body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Data handling */}
      <section className="bg-muted/40 py-16 md:py-24">
        <div className="fuse-container">
          <SectionHeading
            eyebrow="Traitement des données"
            title="Vos données protégées à chaque étape."
            lead="Comment Pacrau protège vos données, de leur création jusqu'à leur stockage à long terme."
          />
          <RevealGroup className="mt-12 grid gap-6 sm:grid-cols-2">
            {dataHandling.map((c) => (
              <RevealItem key={c.title}>
                <div className="flex h-full gap-4 rounded-3xl border border-border bg-white p-6">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
                    <c.icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-[1.05rem] font-medium text-[var(--ink)]">{c.title}</h3>
                    <p className="mt-2 text-[0.9rem] leading-relaxed text-muted-foreground">{c.body}</p>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
          <Reveal className="mt-10">
            <div className="flex items-center gap-2 text-[0.9rem] text-muted-foreground">
              <FileLock2 className="size-4" /> Une question sur la sécurité ? Contactez notre équipe.
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
