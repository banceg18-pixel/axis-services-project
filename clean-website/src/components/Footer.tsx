import Link from "next/link";
import { SocialIcon } from "./Icons";

const colonnes = [
  {
    titre: "Services",
    liens: [
      { label: "Comment ça marche", href: "/#comment-ca-marche" },
      { label: "Prestations", href: "/#prestations" },
      { label: "Tarifs", href: "/#tarifs" },
      { label: "Créer une demande", href: "/espace-client/nouvelle-demande" },
    ],
  },
  {
    titre: "Nettoyeurs",
    liens: [
      { label: "Devenir nettoyeur", href: "/devenir-nettoyeur" },
      { label: "Inscription en groupe", href: "/devenir-nettoyeur" },
    ],
  },
  {
    titre: "Aide",
    liens: [
      { label: "Questions fréquentes", href: "/#faq" },
      { label: "Contact", href: "mailto:bonjour@sparkles.fr" },
    ],
  },
  {
    titre: "Légal",
    liens: [
      { label: "Mentions légales", href: "/legal" },
      { label: "CGU / CGV", href: "/legal" },
      { label: "Confidentialité (RGPD)", href: "/legal" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-cream text-ink">
      <div className="mx-auto max-w-site px-5 pb-10 pt-16 lg:px-10 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Sparkles accueil" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/logos/logo-footer.svg" alt="Sparkles" className="h-8 w-auto" />
            </Link>
            <p className="mt-5 max-w-xs text-sm text-ink/60">
              La plateforme qui met en relation les particuliers avec des équipes de nettoyage vérifiées,
              partout en France.
            </p>
          </div>
          {colonnes.map((col) => (
            <div key={col.titre}>
              <p className="eyebrow !text-ink/45">{col.titre}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.liens.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="text-ink/70 transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink/55">© {new Date().getFullYear()} Sparkles — Nettoyage à domicile en France</p>
          <div className="flex items-center gap-3">
            {["Facebook", "Instagram", "LinkedIn"].map((s) => (
              <a
                key={s}
                href="#"
                aria-label={s}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 transition-colors hover:bg-ink/5"
              >
                <SocialIcon name={s} className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
