import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { CheckIcon, StarIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Devenir nettoyeur",
  description:
    "Rejoignez Sparkles en groupe de 3 nettoyeurs indépendants, choisissez votre zone et recevez des missions près de chez vous.",
};

const avantages = [
  { titre: "Des missions près de chez vous", desc: "Vous définissez votre zone d'intervention en kilomètres. On vous envoie les missions compatibles." },
  { titre: "Vous gardez le contrôle", desc: "Vous recevez les missions par SMS/WhatsApp et vous acceptez celles qui vous conviennent." },
  { titre: "Paiement sécurisé", desc: "Le client paie à la réservation. Vous êtes réglé après la prestation." },
  { titre: "Planning sans conflit", desc: "Notre système évite les chevauchements et garde 1 h entre deux missions." },
];

const etapes = [
  "Constituez un groupe d'au moins 3 nettoyeurs, avec un référent.",
  "Vérification de l'identité et de l'assurance de chaque membre.",
  "Définissez votre zone et vos disponibilités.",
  "Recevez et acceptez vos premières missions.",
];

export default function DevenirNettoyeur() {
  return (
    <>
      <section className="container-site pb-6 pt-14 lg:pt-20">
        <p className="eyebrow">
          <StarIcon className="h-3.5 w-3.5 text-sunny" /> Espace nettoyeurs
        </p>
        <h1 className="mt-6 max-w-4xl text-5xl leading-[0.95] sm:text-6xl lg:text-8xl">
          Rejoignez le réseau en groupe de 3
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-ink/65">
          Sparkles réunit des nettoyeurs indépendants en équipes. Constituez votre groupe, choisissez
          votre secteur et recevez des missions rémunérées près de chez vous.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/inscription-nettoyeur" className="btn btn-primary">
            Inscrire mon groupe
          </Link>
          <Link href="/connexion" className="btn btn-ghost">
            Déjà inscrit ? Se connecter
          </Link>
        </div>
      </section>

      <section className="container-site py-16 lg:py-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {avantages.map((a, i) => (
            <Reveal key={a.titre} delay={i * 80}>
              <div className="flex h-full flex-col rounded-card bg-beige p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-periwinkle text-ink">
                  <CheckIcon className="h-5 w-5" />
                </span>
                <h3 className="mt-6 text-xl">{a.titre}</h3>
                <p className="mt-3 text-sm text-ink/65">{a.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-ink text-cream">
        <div className="container-site py-20 lg:py-28">
          <p className="eyebrow !text-cream/60">Comment rejoindre</p>
          <h2 className="mt-5 max-w-2xl text-4xl lg:text-6xl">4 étapes pour démarrer</h2>
          <ol className="mt-12 space-y-4">
            {etapes.map((e, i) => (
              <li key={e} className="flex items-start gap-4 rounded-card border border-cream/10 bg-cream/[0.04] p-6">
                <span className="font-display text-3xl text-periwinkle">0{i + 1}</span>
                <span className="pt-1.5 text-cream/80">{e}</span>
              </li>
            ))}
          </ol>
          <Link href="/inscription-nettoyeur" className="btn btn-primary mt-12">Inscrire mon groupe</Link>
        </div>
      </section>
    </>
  );
}
