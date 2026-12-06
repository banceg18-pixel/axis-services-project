import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, Button } from "@/components/ui";
import CtaBand from "@/components/sections/CtaBand";
import { CATEGORIES } from "@/lib/content";
import { productsInCategory } from "@/lib/products";

export const metadata: Metadata = {
  title: "Nos types de conteneurs — Simon Transit",
  description:
    "Stockage standard, frigorifique, spécifique ou conteneur aménagé : le guide pour choisir le conteneur adapté à votre usage avant même de regarder les prix.",
};

const HIGHLIGHTS = [
  { v: "6 à 45", l: "pieds de longueur" },
  { v: "-25 / +25 °C", l: "plage du frigorifique" },
  { v: "CSC", l: "certification maritime" },
  { v: "Corten", l: "acier anti-corrosion" },
];

const COMPARE = {
  head: ["Critère", "Standard", "Frigorifique", "Spécifique", "Aménagé"],
  rows: [
    ["Budget", "Le plus accessible", "Le plus élevé", "Intermédiaire", "Variable selon équipements"],
    ["Délai indicatif", "5 à 10 jours", "5 à 15 jours", "5 à 15 jours", "Plusieurs semaines"],
    ["Électricité requise", "Non", "Oui, en continu", "Non", "Oui, pour l'usage"],
    ["Empilable", "Oui", "Oui", "Selon variante", "Selon aménagement"],
    ["Modifiable", "Oui", "Déconseillé", "Oui", "Déjà modifié"],
    ["Usage type", "Stocker", "Conserver au froid", "Charger autrement", "Travailler dedans"],
  ],
};

const CHOOSE = [
  { t: "Quel volume ?", d: "Un 20 pieds offre environ 28 m³, un 40 pieds le double. Dans le doute, prenez la taille au-dessus : le surcoût est faible, un conteneur trop petit ne sert à rien." },
  { t: "Quelle hauteur ?", d: "Le High Cube gagne 30 cm de hauteur intérieure. Ça compte pour du matériel volumineux ou si vous comptez aménager l'intérieur et poser un plafond." },
  { t: "Du froid ?", d: "Le frigorifique consomme en permanence. Sans point de raccordement fiable sur site, ce n'est pas la bonne solution." },
  { t: "Comment charger ?", d: "Chargement par chariot élévateur ou objets très longs : orientez-vous vers un Open Side ou un Double Door plutôt qu'un Dry classique." },
];

const NEW_VS_USED = [
  {
    t: "Conteneur neuf",
    d: "Dit « premier voyage » : il a effectué au maximum un trajet depuis son usine de fabrication. Peinture intacte, joints neufs, aucune réparation.",
    items: ["Durée de vie maximale, aucune reprise à prévoir", "Garantie écrite sur l'étanchéité et la structure", "Coloris homogène, idéal si l'esthétique compte", "Base la plus saine pour un aménagement"],
  },
  {
    t: "Conteneur d'occasion",
    d: "Il a navigué. Traces d'usage, points de rouille de surface et marques antérieures sont normaux — et décrits précisément sur la fiche produit.",
    items: ["Économie substantielle par rapport au neuf", "Étanchéité vérifiée et garantie fonctionnelle", "État exact décrit avant achat, sans enjolivement", "Parfait pour du stockage pur, moins pour de l'esthétique"],
  },
];

const CHECK = "M20 6 9 17l-5-5";

export default function Page() {
  return (
    <>
      {/* Photo banner with key figures */}
      <section className="ct-on-dark relative overflow-hidden bg-surface-brand text-on-brand">
        <Image src="/images/hero-2.jpg" alt="" fill priority className="object-cover" sizes="100vw" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/95 via-[#121212]/80 to-[#121212]/40" aria-hidden />
        <Container className="relative py-16 md:py-24">
          <h1 className="t-display-lg max-w-3xl text-white">Nos types de conteneurs</h1>
          <p className="t-lead mt-4 max-w-2xl text-white/85">
            Quatre familles, des dizaines de configurations. Ce guide vous aide à identifier celle qui correspond à votre usage avant même de regarder les prix.
          </p>
          <dl className="mt-10 grid max-w-4xl grid-cols-2 gap-x-8 gap-y-6 border-t border-white/15 pt-8 md:grid-cols-4">
            {HIGHLIGHTS.map((h) => (
              <div key={h.l}>
                <dt className="sr-only">{h.l}</dt>
                <dd>
                  <span className="tnum block font-display text-[30px] font-semibold leading-none text-white">{h.v}</span>
                  <span className="t-body-sm mt-2 block text-white/70">{h.l}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Quick access to the four families */}
      <section className="py-14 md:py-16">
        <Container>
          <h2 className="t-h2 text-ink">Quelle famille pour votre usage ?</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat, i) => (
              <a
                key={cat.slug}
                href={`#${cat.slug}`}
                className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-md shadow-sm"
              >
                <Image src={cat.image} alt="" fill className="object-cover transition-transform duration-300 group-hover:scale-105" sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121212]/95 via-[#121212]/45 to-transparent" aria-hidden />
                <div className="relative p-5">
                  <span className="t-code text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="t-h3 mt-1 text-white">{cat.title}</h3>
                  <p className="t-body-sm mt-1 text-white/75">{cat.highlights.slice(0, 2).join(" · ")}</p>
                </div>
              </a>
            ))}
          </div>
        </Container>
      </section>

      {/* One sheet per family */}
      <section className="bg-surface-sunken py-14 md:py-20">
        <Container className="space-y-8">
          {CATEGORIES.map((cat, i) => {
            const count = productsInCategory(cat.slug).length;
            return (
              <article
                key={cat.slug}
                id={cat.slug}
                className="grid scroll-mt-28 overflow-hidden rounded-md border border-line bg-surface-raised shadow-sm lg:grid-cols-[5fr_7fr]"
              >
                <div className={`relative min-h-[260px] ${i % 2 ? "lg:order-2" : ""}`}>
                  <Image src={cat.image} alt={cat.title} fill className="object-cover" sizes="(max-width:1024px) 100vw, 42vw" />
                </div>
                <div className="p-6 md:p-8 lg:p-10">
                  <div className="flex items-baseline gap-3">
                    <span className="t-code text-primary">{String(i + 1).padStart(2, "0")}</span>
                    <h2 className="t-h2 text-ink">{cat.title}</h2>
                  </div>
                  <p className="t-body mt-4 text-ink-muted">{cat.intro}</p>

                  <dl className="mt-6 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2">
                    {cat.specs.map(([k, v]) => (
                      <div key={k} className="bg-surface-raised px-4 py-3">
                        <dt className="t-caption text-ink-muted">{k}</dt>
                        <dd className="t-body-sm mt-0.5 font-medium text-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="t-body-sm mt-5 text-ink-muted">
                    <span className="font-semibold text-ink">Usages courants : </span>
                    {cat.uses}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button href={`/nos-conteneurs/${cat.slug}`}>
                      Voir les {count} modèle{count > 1 ? "s" : ""}
                    </Button>
                    <Button href="/contact" variant="secondary">Demander un devis</Button>
                  </div>
                </div>
              </article>
            );
          })}
        </Container>
      </section>

      {/* Comparison */}
      <section className="py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Tableau comparatif</h2>
          <p className="t-body-lg mt-3 text-ink-muted">Les critères qui font vraiment la différence au moment de choisir.</p>
          <div className="mt-8 overflow-x-auto rounded-md border border-line bg-surface-raised shadow-sm">
            <table className="t-body-sm w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line">
                  <th className="w-[18%] px-5 py-4" />
                  {COMPARE.head.slice(1).map((h, j) => (
                    <th key={h} className="px-5 py-4">
                      <Link href={`/nos-conteneurs/${CATEGORIES[j].slug}`} className="t-h4 text-ink hover:text-link">
                        {h}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.rows.map((r, ri) => (
                  <tr key={r[0]} className={ri % 2 ? "bg-surface" : undefined}>
                    {r.map((c, j) => (
                      <td key={j} className={j === 0 ? "px-5 py-3.5 font-semibold text-ink" : "px-5 py-3.5 text-ink-muted"}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      {/* How to choose */}
      <section className="bg-surface-sunken py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Comment choisir sans se tromper</h2>
          <p className="t-body-lg mt-3 max-w-prose text-ink-muted">
            Quatre questions à se poser avant de commander. Si vous hésitez encore après, appelez-nous : c&apos;est plus rapide.
          </p>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CHOOSE.map((c, i) => (
              <li key={c.t} className="rounded-md border border-line bg-surface-raised p-6 shadow-sm">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-primary font-display text-lg font-semibold text-on-primary">
                  {i + 1}
                </span>
                <h3 className="t-h4 mt-4 text-ink">{c.t}</h3>
                <p className="t-body-sm mt-2 text-ink-muted">{c.d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* New or used */}
      <section className="py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Neuf ou occasion ?</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {NEW_VS_USED.map((c, i) => {
              const dark = i === 0;
              return (
                <div
                  key={c.t}
                  className={dark ? "ct-on-dark rounded-md bg-surface-brand p-7 text-on-brand shadow-sm md:p-8" : "rounded-md border border-line bg-surface-raised p-7 shadow-sm md:p-8"}
                >
                  <h3 className={`t-h3 ${dark ? "text-white" : "text-ink"}`}>{c.t}</h3>
                  <p className={`t-body mt-3 ${dark ? "text-white/80" : "text-ink-muted"}`}>{c.d}</p>
                  <ul className="mt-5 space-y-3">
                    {c.items.map((it) => (
                      <li key={it} className="flex items-start gap-3">
                        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
                            <path d={CHECK} />
                          </svg>
                        </span>
                        <span className={`t-body ${dark ? "text-white" : "text-ink"}`}>{it}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      <CtaBand title="Un projet en tête ?" text="Dites-nous ce qu'il vous faut : devis ferme sous 24 h, transport et mise au sol compris." />
    </>
  );
}
