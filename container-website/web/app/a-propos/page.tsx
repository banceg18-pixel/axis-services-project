import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getHomeContent } from "@/lib/wordpress";
import { CATEGORIES } from "@/lib/content";
import { Container } from "@/components/ui";
import PageHeader from "@/components/site/PageHeader";
import Stats from "@/components/sections/Stats";
import CtaBand from "@/components/sections/CtaBand";
import CompanyInfo from "@/components/CompanyInfo";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "À propos — Simon Transit",
  description:
    "Simon Transit, vente et location de conteneurs maritimes et de stockage partout en France : notre histoire, notre façon de travailler et nos engagements.",
};

const STORY = [
  "Simon Transit a démarré comme beaucoup d'activités de ce secteur : avec un besoin concret et aucune solution simple pour y répondre. Willy Simon, à l'origine de l'entreprise, a vu trop de chantiers et de commerces perdre des semaines à chercher un conteneur fiable, livré à temps, sans surprise sur le prix final.",
  "Le constat était toujours le même : des catalogues flous, des prix affichés hors transport, des délais annoncés au conditionnel. Pour un acheteur qui doit organiser un chantier ou libérer un local, c'est ingérable.",
  "L'entreprise s'est construite sur l'inverse de ça : un stock réel, un prix ferme transport et pose compris, et une date de livraison qu'on tient. Aujourd'hui, Simon Transit vend et loue des conteneurs standards, frigorifiques, spécifiques et aménagés sur toute la France métropolitaine.",
];

const DO = [
  "Annoncer un prix tout compris : conteneur, transport, déchargement.",
  "Décrire l'état réel d'un conteneur d'occasion, photos à l'appui.",
  "Vérifier l'étanchéité de chaque unité avant expédition.",
  "Poser des questions sur votre accès avant d'envoyer un camion.",
  "Répondre sous 24 h ouvrées, même pour dire qu'on ne peut pas.",
  "Étudier les demandes hors catalogue (aménagement, coloris, ouverture).",
];
const DONT = [
  "Afficher un prix d'appel puis ajouter le transport à la fin.",
  "Vendre un conteneur d'occasion comme s'il était neuf.",
  "Promettre un délai qu'on sait intenable pour décrocher la commande.",
  "Livrer sans avoir validé que le camion peut accéder au site.",
  "Revendre ou céder vos coordonnées à qui que ce soit.",
  "Facturer le déchargement en supplément après coup.",
];

const PROCESS = [
  { title: "Votre besoin", text: "Usage prévu, volume, contraintes du site, budget. Cinq minutes de discussion évitent un mauvais choix de taille ou de type." },
  { title: "Devis ferme", text: "Un prix unique, transport et mise au sol inclus, valable 30 jours. Pas de ligne cachée, pas de révision à la hausse." },
  { title: "Contrôle", text: "Étanchéité, portes, plancher, et pour un frigorifique la mise en froid. Ce qui part de chez nous a été vérifié." },
  { title: "Livraison", text: "Camion adapté à votre accès, mise au sol par grue, vérification ensemble avant que le chauffeur ne reparte." },
];

const COMMITMENTS = [
  "Devis clair sous 24 h ouvrées, sans frais cachés ni options ajoutées en fin de parcours.",
  "Conteneurs contrôlés avant chaque expédition, neufs comme d'occasion.",
  "État d'un conteneur d'occasion décrit sans enjolivement, photos réelles à l'appui.",
  "Livraison partout en France métropolitaine par camion-grue, déchargement inclus.",
  "Aménagement sur mesure quand le standard ne suffit pas.",
  "Un interlocuteur unique, joignable, du premier appel jusqu'après la livraison.",
];

function Check({ ok }: { ok: boolean }) {
  return (
    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${ok ? "bg-accent text-on-accent" : "bg-primary-soft text-primary"}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
        <path d={ok ? "M20 6 9 17l-5-5" : "M6 6l12 12M18 6 6 18"} />
      </svg>
    </span>
  );
}

export default async function Page() {
  const c = await getHomeContent();
  const { contact } = c;
  return (
    <>
      <PageHeader
        title="Simon Transit"
        subtitle="Vente et location de conteneurs maritimes et de stockage, partout en France. Une entreprise à taille humaine, un interlocuteur unique, des prix annoncés sans mauvaise surprise."
      />

      <div className="bg-surface-sunken">
        <Stats stats={c.stats} />
      </div>

      <section className="py-14 md:py-20">
        <Container className="grid gap-10 md:grid-cols-2 md:items-center md:gap-14">
          <Reveal variant="left">
            <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-line shadow-md">
              <Image src={c.about.image} alt="Conteneurs Simon Transit" fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" />
            </div>
          </Reveal>
          <Reveal variant="right">
            <h2 className="t-h2 text-ink">Notre histoire</h2>
            <div className="mt-5 space-y-4">
              {STORY.map((p) => (
                <p key={p} className="t-body-lg text-ink-muted">{p}</p>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="bg-surface-raised py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Notre façon de travailler</h2>
          <p className="t-body-lg mt-3 max-w-prose text-ink-muted">
            Autant être clair dès le départ sur ce qu'on fait, et sur ce qu'on ne fera pas.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {[
              { title: "Ce qu'on fait", items: DO, ok: true },
              { title: "Ce qu'on ne fait pas", items: DONT, ok: false },
            ].map((col) => (
              <div key={col.title} className="rounded-md border border-line bg-surface p-6 shadow-sm md:p-7">
                <h3 className="t-h3 text-ink">{col.title}</h3>
                <ul className="mt-5 space-y-3">
                  {col.items.map((it) => (
                    <li key={it} className="flex items-start gap-3">
                      <Check ok={col.ok} />
                      <span className="t-body text-ink">{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">De la demande à la livraison</h2>
          <p className="t-body-lg mt-3 max-w-prose text-ink-muted">Quatre étapes, un seul interlocuteur du début à la fin.</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((s, i) => (
              <Reveal key={s.title} delay={i * 100} className="h-full rounded-md border border-line bg-surface-raised p-6 shadow-sm">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-primary font-display text-lg font-semibold text-on-primary">{i + 1}</span>
                <h3 className="t-h4 mt-5 text-ink">{s.title}</h3>
                <p className="t-body-sm mt-2 text-ink-muted">{s.text}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-surface-sunken py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Nos quatre familles de conteneurs</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {CATEGORIES.map((cat) => (
              <Link key={cat.slug} href={`/nos-conteneurs/${cat.slug}`} className="group rounded-md border border-line bg-surface-raised p-6 shadow-sm transition-shadow hover:shadow-md">
                <h3 className="t-h4 text-ink group-hover:text-link">{cat.title}</h3>
                <p className="t-body-sm mt-2 text-ink-muted">{cat.description}</p>
                <span className="t-label mt-3 inline-block text-link">Voir le stock →</span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14 md:py-20">
        <Container>
          <div className="max-w-3xl">
            <h2 className="t-h2 text-ink">Notre vision</h2>
            <p className="t-body-lg mt-4 text-ink-muted">
              Rendre l'achat ou la location d'un conteneur aussi simple qu'un achat classique : un catalogue lisible, un prix ferme, une livraison qui respecte les délais annoncés. Rien de révolutionnaire, juste ce que tout acheteur est en droit d'attendre.
            </p>
            <h3 className="t-h4 mt-8 text-ink">Nos engagements concrets</h3>
            <ul className="mt-4 space-y-3">
              {COMMITMENTS.map((it) => (
                <li key={it} className="flex items-start gap-3">
                  <Check ok />
                  <span className="t-body text-ink">{it}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="bg-surface-sunken py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Informations légales</h2>
          <div className="mt-8">
            <CompanyInfo contact={contact} />
          </div>
        </Container>
      </section>

      <CtaBand title="Une question ? Parlons-en." text="Décrivez-nous votre besoin : prix ferme sous 24 h, transport et mise au sol compris." />
    </>
  );
}
