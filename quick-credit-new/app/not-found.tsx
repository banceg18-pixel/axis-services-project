import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { LogoMark } from "@/components/ui/LogoMark";
import { ArrowUpRight } from "@/components/ui/icons";
import { NAV } from "@/data/site";

export default function NotFound() {
  return (
    <section className="bg-white">
      <div className="container-x flex min-h-[82vh] flex-col items-center justify-center py-24 text-center">
        <span className="block h-12">
          <LogoMark tone="navy" />
        </span>

        <div className="mt-8">
          <SectionLabel className="justify-center">Erreur 404</SectionLabel>
        </div>

        <h1 className="h-display mt-5 text-[72px] leading-none md:text-[110px]">404</h1>
        <p className="mt-4 text-[22px] font-medium text-navy">Cette page est introuvable</p>
        <p className="mt-3 max-w-md text-[16px] leading-relaxed text-navy/60">
          La page que vous recherchez n'existe pas, a été déplacée, ou le lien est erroné.
          Pas d'inquiétude : reprenons votre projet depuis le début.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <Button href="/" variant="primary" arrow>
            Retour à l'accueil
          </Button>
          <Button href="/simulation" variant="ghost" arrow>
            Simuler mon prêt
          </Button>
        </div>

        {/* Liens utiles */}
        <div className="mt-14 w-full max-w-2xl border-t border-ice-2 pt-8">
          <p className="text-sm font-medium uppercase tracking-wide text-navy/40">
            Pages utiles
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between rounded-xl border border-ice-2 bg-white px-5 py-4 text-left text-[15px] font-medium text-navy transition-colors hover:border-navy/20"
              >
                {item.label}
                <ArrowUpRight className="h-4 w-4 text-blue-brand transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
