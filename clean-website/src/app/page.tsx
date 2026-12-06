import Link from "next/link";
import HeroFr from "@/components/accueil/HeroFr";
import Reveal from "@/components/Reveal";
import Accordion from "@/components/Accordion";
import { ArrowIcon, CheckIcon, StarIcon } from "@/components/Icons";
import { prestations } from "@/data/catalogue";
import { formatPrix } from "@/lib/format";
import { etapesClient, faqAccueil, pourquoi, temoignages } from "@/data/accueil";

export default function Accueil() {
  return (
    <>
      <HeroFr />

      {/* Comment ça marche */}
      <section id="comment-ca-marche" className="container-site scroll-mt-24 py-20 lg:py-28">
        <div className="max-w-2xl">
          <p className="eyebrow">Comment ça marche</p>
          <h2 className="mt-5 text-5xl lg:text-7xl">Simple, du début à la fin</h2>
          <p className="mt-5 text-lg text-ink/65">
            De la demande à l'évaluation, tout se passe en ligne. Vous gardez le contrôle à chaque étape.
          </p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {etapesClient.map((e, i) => (
            <Reveal key={e.n} delay={i * 90}>
              <div className="flex h-full flex-col rounded-card bg-beige p-7">
                <span className="font-display text-5xl text-periwinkle">{e.n}</span>
                <h3 className="mt-8 text-2xl">{e.titre}</h3>
                <p className="mt-3 text-sm text-ink/65">{e.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Prestations */}
      <section id="prestations" className="scroll-mt-24 bg-ink text-cream">
        <div className="container-site py-20 lg:py-28">
          <div className="max-w-2xl">
            <p className="eyebrow !text-cream/60">Prestations</p>
            <h2 className="mt-5 text-5xl lg:text-7xl">Pour chaque besoin</h2>
            <p className="mt-5 text-lg text-cream/70">
              Du ménage régulier au nettoyage de fin de bail, choisissez la prestation adaptée à votre logement.
            </p>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {prestations.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 90}>
                <div className="flex h-full flex-col rounded-card border border-cream/10 bg-cream/[0.04] p-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-periwinkle text-ink">
                    <StarIcon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-6 text-2xl">{p.nom}</h3>
                  <p className="mt-3 flex-1 text-sm text-cream/65">{p.description}</p>
                  <p className="mt-6 text-sm text-cream/50">
                    À partir de <span className="font-display text-xl text-cream">{formatPrix(p.minimum)}</span>
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <Link href="/espace-client/nouvelle-demande" className="btn btn-primary mt-12">
            Obtenir mon devis <ArrowIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Pourquoi Sparkles */}
      <section className="container-site py-20 lg:py-28">
        <div className="max-w-2xl">
          <p className="eyebrow">Pourquoi Sparkles</p>
          <h2 className="mt-5 text-5xl lg:text-7xl">La tranquillité, sans compromis</h2>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pourquoi.map((item, i) => (
            <Reveal key={item.titre} delay={i * 90}>
              <div className="flex h-full flex-col rounded-card bg-beige p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-periwinkle text-ink">
                  <CheckIcon className="h-5 w-5" />
                </span>
                <h3 className="mt-8 text-2xl">{item.titre}</h3>
                <p className="mt-3 text-sm text-ink/65">{item.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Tarifs */}
      <section id="tarifs" className="container-site scroll-mt-24 pb-6">
        <div className="grid items-center gap-10 rounded-[40px] bg-periwinkle p-10 lg:grid-cols-2 lg:p-16">
          <div>
            <p className="eyebrow">Tarifs</p>
            <h2 className="mt-5 text-4xl lg:text-6xl">Un devis clair, au cas par cas</h2>
            <p className="mt-5 text-ink/70">
              Chaque logement est unique. Le prix est calculé selon votre bien et votre prestation, puis
              affiché avant toute réservation — sans frais caché.
            </p>
            <Link href="/espace-client/nouvelle-demande" className="btn btn-dark mt-8">
              Obtenir mon devis gratuit <ArrowIcon className="h-5 w-5" />
            </Link>
          </div>
          <ul className="space-y-4">
            {[
              "Prix affiché avant de réserver",
              "Paiement sécurisé, versé après la prestation",
              "Remises sur les prestations récurrentes",
              "Remboursement si aucune équipe n'est trouvée",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3 rounded-2xl bg-cream/60 p-4">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-cream">
                  <CheckIcon className="h-3.5 w-3.5" />
                </span>
                <span className="font-medium">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Témoignages */}
      <section className="overflow-hidden py-20 lg:py-28">
        <div className="container-site">
          <p className="eyebrow">Témoignages</p>
          <h2 className="mt-5 max-w-3xl text-5xl lg:text-7xl">Ils nous font confiance</h2>
        </div>
        <div className="mt-14">
          <div className="marquee-track">
            {[...temoignages, ...temoignages].map((t, i) => (
              <figure
                key={i}
                className="mx-3 flex w-[340px] shrink-0 flex-col rounded-card bg-beige p-7"
              >
                <div className="flex gap-0.5 text-sunny">
                  {Array.from({ length: t.note }).map((_, j) => (
                    <StarIcon key={j} className="h-3.5 w-3.5" />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 text-[15px] text-ink/80">« {t.texte} »</blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-semibold">{t.auteur}</span>
                  <span className="text-ink/50"> · {t.ville}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Devenir nettoyeur */}
      <section className="container-site pb-6">
        <div className="flex flex-col items-start gap-6 rounded-[40px] bg-ink p-10 text-cream lg:flex-row lg:items-center lg:justify-between lg:p-16">
          <div className="max-w-xl">
            <p className="eyebrow !text-cream/60">Vous êtes nettoyeur ?</p>
            <h2 className="mt-5 text-4xl lg:text-5xl">Rejoignez le réseau en groupe de 3</h2>
            <p className="mt-4 text-cream/70">
              Constituez votre équipe, choisissez votre zone et recevez des missions près de chez vous.
            </p>
          </div>
          <Link href="/devenir-nettoyeur" className="btn btn-primary shrink-0">
            Devenir nettoyeur <ArrowIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-site scroll-mt-24 py-20 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.4fr]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-5 text-5xl lg:text-6xl">Vos questions</h2>
            <p className="mt-5 max-w-sm text-ink/65">Tout ce qu'il faut savoir avant de réserver votre première prestation.</p>
          </div>
          <Accordion items={faqAccueil.map((f) => ({ q: f.q, a: f.a }))} />
        </div>
      </section>

      {/* CTA final */}
      <section className="container-site pb-24">
        <div className="rounded-[40px] bg-beige px-8 py-14 text-center lg:px-16 lg:py-20">
          <h2 className="mx-auto max-w-3xl text-5xl lg:text-7xl">Prêt pour un logement impeccable ?</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-ink/65">
            Créez votre demande en moins de 2 minutes et laissez une équipe vérifiée s'en occuper.
          </p>
          <Link href="/espace-client/nouvelle-demande" className="btn btn-dark mt-9">
            Créer ma demande <ArrowIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </>
  );
}
