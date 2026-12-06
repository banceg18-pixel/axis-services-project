import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { SocialIcon } from "@/components/ui/icons";
import { FOOTER, SOCIALS, CONSULT_HREF } from "@/data/site";
import { Reveal } from "@/components/animations/Reveal";
import { IMAGES } from "@/lib/images";

export function Footer() {
  return (
    <footer>
      {/* Bandeau CTA sur image */}
      <section className="relative overflow-hidden">
        <Image
          src={IMAGES.heroBg}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="container-x relative py-20 md:py-28">
          <Reveal>
            <div className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
              <h2 className="h-display text-white text-[34px] md:text-[48px] max-w-[18ch]">
                Votre projet immobilier commence par une simulation.
              </h2>
              <Button href={CONSULT_HREF} variant="light" arrow className="shrink-0">
                Simuler mon prêt
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pied de page */}
      <div className="bg-navy text-white">
        <div className="container-x py-16">
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-4">
              <Logo tone="white" />
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">
                Courtier en prêt immobilier. Nous négocions votre financement au
                meilleur taux auprès de nos banques partenaires, de l'étude du projet
                à la signature.
              </p>
            </div>

            <nav className="md:col-span-2" aria-label="Liens utiles">
              <h3 className="text-sm font-medium uppercase tracking-wide text-white/50">
                Liens utiles
              </h3>
              <ul className="mt-5 space-y-3 text-[15px]">
                {FOOTER.quickLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-white/80 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav className="md:col-span-3" aria-label="Nos solutions">
              <h3 className="text-sm font-medium uppercase tracking-wide text-white/50">
                Nos solutions
              </h3>
              <ul className="mt-5 space-y-3 text-[15px]">
                {FOOTER.solutions.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-white/80 transition-colors hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="md:col-span-3">
              <nav aria-label="Informations légales">
                <h3 className="text-sm font-medium uppercase tracking-wide text-white/50">
                  Informations
                </h3>
                <ul className="mt-5 space-y-3 text-[15px]">
                  {FOOTER.legal.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-white/80 transition-colors hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <h3 className="mt-8 text-sm font-medium uppercase tracking-wide text-white/50">
                Réseaux
              </h3>
              <div className="mt-4 flex gap-3">
                {SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex h-9 w-9 items-center justify-center border border-white/15 text-white/80 transition-colors hover:bg-white hover:text-navy"
                  >
                    <SocialIcon name={s.icon} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-14 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-white/50 md:flex-row md:items-center md:justify-between">
            <p>{FOOTER.copyright}</p>
            <p>{FOOTER.sub}</p>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-white/40">
            Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de
            remboursement avant de vous engager. Aucun versement ne peut être exigé
            avant l'obtention d'un prêt. QuickConfort est un intermédiaire et
            n'octroie pas de crédit.
          </p>
        </div>
      </div>
    </footer>
  );
}
