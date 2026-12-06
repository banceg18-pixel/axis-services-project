import type { Metadata } from "next";
import { getHomeContent } from "@/lib/wordpress";
import { Container } from "@/components/ui";
import PageHeader from "@/components/site/PageHeader";
import ContactForm from "@/components/ContactForm";
import CompanyInfo from "@/components/CompanyInfo";

export const metadata: Metadata = {
  title: "Contact — Simon Transit",
  description:
    "Contactez Simon Transit pour un devis conteneur : téléphone, e-mail et formulaire. Réponse sous 24 h ouvrées avec un prix ferme, transport et mise au sol compris.",
};

const ICONS = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L7.6 9.8a16 16 0 0 0 6 6l1.4-1.1a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z",
  mail: "M4 4h16v16H4zM4 6l8 6 8-6",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2",
};

const QUOTE_TIPS = [
  "L’usage prévu : stockage, chantier, froid, aménagement, atelier.",
  "La taille envisagée ou, si vous hésitez, le volume à stocker.",
  "Achat ou location, et pour quelle durée.",
  "La commune de livraison (le code postal suffit).",
  "L’accès au site : largeur de rue, pente, sol, obstacles en hauteur.",
  "Le délai souhaité, même approximatif.",
];

const AFTER = [
  "Votre message arrive directement chez nous, sans plateforme intermédiaire. Les pièces jointes sont consultées.",
  "Si un point manque (accès, taille, délai), on vous rappelle pour clarifier avant de chiffrer.",
  "Sous 24 h ouvrées : un prix unique, transport et mise au sol inclus, valable 30 jours.",
  "Après validation, on fixe ensemble la date et le créneau de livraison.",
];

const CHECK = "M20 6 9 17l-5-5";

export default async function Page() {
  const { contact } = await getHomeContent();
  const methods: { icon: keyof typeof ICONS; label: string; value: string; note: string; href?: string }[] = [
    { icon: "phone", label: "Téléphone", value: contact.phone, note: "Le plus rapide pour un conseil", href: `tel:${contact.phone.replace(/\s/g, "")}` },
    { icon: "mail", label: "E-mail", value: contact.email, note: "Photos, plan, cahier des charges", href: `mailto:${contact.email}` },
    { icon: "clock", label: "Horaires", value: contact.hours, note: "Réponse sous 24 h ouvrées" },
    { icon: "pin", label: "Zone de livraison", value: "France métropolitaine", note: "Camion-grue, déchargement inclus" },
  ];

  return (
    <>
      <PageHeader
        title="Parlons de votre projet"
        subtitle="Un besoin précis ou juste une question ? Décrivez-nous la situation, on répond sous 24 h ouvrées avec un prix ferme, transport et mise au sol compris."
        image="/images/hero-2.jpg"
      />

      {/* Contact methods, overlapping the banner */}
      <section className="relative z-[1] -mt-10">
        <Container>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {methods.map((m) => {
              const body = (
                <>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
                      <path d={ICONS[m.icon]} />
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span className="t-caption block text-ink-muted">{m.label}</span>
                    <span className="t-body mt-0.5 block break-words font-semibold text-ink">{m.value}</span>
                    <span className="t-caption mt-1 block text-ink-muted">{m.note}</span>
                  </span>
                </>
              );
              const cls = "flex h-full gap-4 rounded-md border border-line bg-surface-raised p-5 shadow-md";
              return (
                <li key={m.label}>
                  {m.href ? (
                    <a href={m.href} className={`${cls} transition-shadow hover:shadow-lg`}>{body}</a>
                  ) : (
                    <div className={cls}>{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* Form + quote tips */}
      <section className="py-14 md:py-20">
        <Container className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start lg:gap-10">
          <div className="rounded-md border border-line bg-surface-raised p-6 shadow-sm md:p-10">
            <h2 className="t-h2 text-ink">Écrivez-nous</h2>
            <p className="t-body mt-2 text-ink-muted">Nom et e-mail sont nécessaires pour vous répondre ; le reste nous aide à chiffrer plus vite.</p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>

          <aside className="ct-on-dark rounded-md bg-surface-brand p-6 text-on-brand shadow-sm md:p-8 lg:sticky lg:top-28">
            <h2 className="t-h3 text-white">Ce qui accélère votre devis</h2>
            <p className="t-body-sm mt-2 text-white/70">Si vous avez ces éléments sous la main, indiquez-les dans le message :</p>
            <ul className="mt-5 space-y-3">
              {QUOTE_TIPS.map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden>
                      <path d={CHECK} />
                    </svg>
                  </span>
                  <span className="t-body-sm text-white/90">{t}</span>
                </li>
              ))}
            </ul>
            <p className="t-body-sm mt-6 border-t border-white/15 pt-5 text-white/70">
              Une photo de l&apos;emplacement vaut dix lignes d&apos;explication : joignez-la à votre e-mail, c&apos;est souvent ce qui évite un mauvais choix de camion.
            </p>
          </aside>
        </Container>
      </section>

      {/* What happens next */}
      <section className="bg-surface-sunken py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Ce qui se passe après votre message</h2>
          <p className="t-body-lg mt-2 text-ink-muted">Pas de boîte noire : voici le parcours exact de votre demande.</p>
          <ol className="relative mt-10 grid gap-6 md:grid-cols-4">
            <span className="absolute left-0 right-0 top-5 hidden h-px bg-line-strong/40 md:block" aria-hidden />
            {AFTER.map((t, i) => (
              <li key={t} className="relative">
                <span className="relative grid h-10 w-10 place-items-center rounded-full bg-primary font-display text-lg font-semibold text-on-primary ring-4 ring-surface-sunken">
                  {i + 1}
                </span>
                <p className="t-body mt-4 text-ink">{t}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Company */}
      <section className="py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Informations société</h2>
          <div className="mt-8">
            <CompanyInfo contact={contact} />
          </div>
          <p className="t-body-sm mt-4 text-ink-muted">
            Vos données ne servent qu&apos;à traiter votre demande. Détails dans notre politique de confidentialité.
          </p>
        </Container>
      </section>
    </>
  );
}
