import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { SocialIcon } from "@/components/ui/icons";
import { FOOTER, SOCIALS, CONTACT, CONSULT_HREF } from "@/data/site";
import { Pop } from "@/components/animations/Pop";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      {/* Carte CTA flottante */}
      <div className="container-x">
        <Pop>
          <div className="relative -mb-10 overflow-hidden rounded-[2rem] bg-brand px-8 py-12 text-ink md:px-14 md:py-16">
            <div className="blob h-64 w-64 -right-10 -top-16" style={{ background: "#ffffff", opacity: 0.25, position: "absolute" }} />
            <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
              <h2 className="display max-w-[16ch] text-[30px] leading-[1.1] md:text-[44px]">
                Votre projet n'attend pas. Et si on le finançait ?
              </h2>
              <Button href={CONSULT_HREF} variant="dark" arrow className="shrink-0">
                Faire ma demande
              </Button>
            </div>
          </div>
        </Pop>
      </div>

      <div className="container-x pb-12 pt-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo tone="white" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              Le crédit à la consommation simple, rapide et 100 % en ligne. Simulez,
              déposez votre dossier et recevez une réponse rapide.
            </p>
            <div className="mt-6 space-y-1 text-sm text-white/55">
              <p>{CONTACT.address}</p>
              <a href={CONTACT.phoneHref} className="block transition-colors hover:text-white">{CONTACT.phone}</a>
              <a href={CONTACT.emailHref} className="block transition-colors hover:text-white">{CONTACT.email}</a>
            </div>
          </div>

          <nav className="md:col-span-2" aria-label="Liens utiles">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white/40">Navigation</h3>
            <ul className="mt-5 space-y-3 text-[15px]">
              {FOOTER.quickLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/70 transition-colors hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="md:col-span-3" aria-label="Nos prêts">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white/40">Nos prêts</h3>
            <ul className="mt-5 space-y-3 text-[15px]">
              {FOOTER.prets.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/70 transition-colors hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <nav aria-label="Informations légales">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-white/40">Informations</h3>
              <ul className="mt-5 space-y-3 text-[15px]">
                {FOOTER.legal.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-white/70 transition-colors hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            <h3 className="mt-8 text-sm font-semibold uppercase tracking-wide text-white/40">Suivez-nous</h3>
            <div className="mt-4 flex gap-3">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-brand hover:text-white"
                >
                  <SocialIcon name={s.icon} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-white/45 md:flex-row md:items-center md:justify-between">
          <p>{FOOTER.copyright}</p>
          <p>{FOOTER.sub}</p>
        </div>
        <p className="mt-6 text-xs leading-relaxed text-white/35">
          Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de
          remboursement avant de vous engager. QuickConso est un intermédiaire et
          n'octroie pas de crédit.
        </p>
      </div>
    </footer>
  );
}
