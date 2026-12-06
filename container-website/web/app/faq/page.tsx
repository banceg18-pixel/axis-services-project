import type { Metadata } from "next";
import { Container } from "@/components/ui";
import PageHeader from "@/components/site/PageHeader";
import FaqList from "@/components/FaqList";
import { FAQ, homeContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "FAQ — Simon Transit",
  description:
    "Commande, livraison, paiement, garantie, location : les réponses aux questions qu'on nous pose le plus souvent sur les conteneurs Simon Transit.",
};

const slug = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const ICONS = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L7.6 9.8a16 16 0 0 0 6 6l1.4-1.1a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z",
  mail: "M4 4h16v16H4zM4 6l8 6 8-6",
  quote: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5",
};

export default function Page() {
  const { contact } = homeContent;
  const total = FAQ.reduce((n, g) => n + g.items.length, 0);
  const reach = [
    { icon: "phone" as const, title: "Par téléphone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}`, text: "Du lundi au vendredi de 8 h à 18 h. Le plus rapide pour une question technique." },
    { icon: "mail" as const, title: "Par e-mail", value: contact.email, href: `mailto:${contact.email}`, text: "Réponse sous 24 h ouvrées. Idéal pour joindre une photo ou un plan." },
    { icon: "quote" as const, title: "Demande de devis", value: "Formulaire de contact", href: "/contact", text: "Décrivez votre besoin en détail et recevez un devis ferme." },
  ];

  return (
    <>
      <PageHeader
        title="Questions fréquentes"
        subtitle="Commande, livraison, paiement, garantie : les réponses aux questions qu'on nous pose le plus souvent, sans détour et sans jargon commercial."
      >
        <dl className="mt-10 grid max-w-4xl grid-cols-2 gap-x-8 gap-y-6 border-t border-white/15 pt-8 md:grid-cols-4">
          {[
            { v: String(total), l: "questions répondues" },
            { v: "24 h", l: "délai de réponse par e-mail" },
            { v: "5-10 j", l: "délai de livraison courant" },
            { v: "0 €", l: "coût du déchargement" },
          ].map((s) => (
            <div key={s.l}>
              <dt className="sr-only">{s.l}</dt>
              <dd>
                <span className="tnum block font-display text-[30px] font-semibold leading-none text-white">{s.v}</span>
                <span className="t-body-sm mt-2 block text-white/70">{s.l}</span>
              </dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <section className="bg-surface-sunken py-12 md:py-16">
        <Container className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
          <aside>
            <nav className="rounded-md border border-line bg-surface-raised p-5 shadow-sm lg:sticky lg:top-28" aria-label="Thèmes">
              <p className="t-label text-ink">Thèmes</p>
              <ol className="mt-3 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
                {FAQ.map((g, i) => (
                  <li key={g.title}>
                    <a
                      href={`#${slug(g.title)}`}
                      className="t-body-sm flex items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-ink-muted transition-colors hover:bg-surface-sunken hover:text-ink"
                    >
                      <span className="flex gap-2">
                        <span className="tnum text-primary">{String(i + 1).padStart(2, "0")}</span>
                        {g.title}
                      </span>
                      <span className="tnum t-caption text-ink-muted">{g.items.length}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="min-w-0 space-y-12">
            {FAQ.map((g, i) => (
              <div key={g.title} id={slug(g.title)} className="scroll-mt-28">
                <h2 className="t-h2 flex items-baseline gap-3 text-ink">
                  <span className="tnum text-primary">{String(i + 1).padStart(2, "0")}</span>
                  {g.title}
                </h2>
                <div className="mt-5">
                  <FaqList items={g.items} />
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14 md:py-20">
        <Container>
          <h2 className="t-h2 text-ink">Vous ne trouvez pas votre réponse ?</h2>
          <p className="t-body-lg mt-2 text-ink-muted">Trois façons de nous joindre, selon l&apos;urgence.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {reach.map((r) => (
              <a key={r.title} href={r.href} className="group rounded-md border border-line bg-surface-raised p-6 shadow-sm transition-shadow hover:shadow-md">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-on-primary">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
                    <path d={ICONS[r.icon]} />
                  </svg>
                </span>
                <p className="t-h4 mt-4 text-ink">{r.title}</p>
                <p className="t-body mt-1 font-semibold text-primary group-hover:underline">{r.value}</p>
                <p className="t-body-sm mt-2 text-ink-muted">{r.text}</p>
              </a>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
