import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { LogoMark } from "@/components/ui/LogoMark";
import { ArrowUpRight } from "@/components/ui/icons";
import { NAV } from "@/data/site";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-mint">
      <div className="blob h-72 w-72 -left-16 -top-20 bg-brand" style={{ opacity: 0.4 }} />
      <div className="blob h-64 w-64 right-0 top-20 bg-coral animate-float" style={{ opacity: 0.22 }} />
      <div className="container-x relative flex min-h-[84vh] flex-col items-center justify-center py-24 text-center">
        <span className="block h-14">
          <LogoMark tone="brand" />
        </span>
        <div className="mt-8"><SectionLabel className="mx-auto">Erreur 404</SectionLabel></div>
        <h1 className="display mt-5 text-[80px] leading-none text-ink md:text-[120px]">404</h1>
        <p className="mt-3 text-[22px] font-semibold text-ink">Oups, cette page a disparu</p>
        <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink/60">
          La page que vous cherchez n'existe pas ou a été déplacée. Mais votre projet, lui, est toujours là.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="/" variant="primary" arrow>Retour à l'accueil</Button>
          <Button href="/simulation" variant="outline" arrow>Simuler mon crédit</Button>
        </div>

        <div className="mt-14 w-full max-w-2xl rounded-[2rem] border border-ink/5 bg-white/70 p-8 backdrop-blur">
          <p className="text-sm font-semibold uppercase tracking-wide text-ink/40">Pages utiles</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href}
                className="group flex items-center justify-between rounded-2xl bg-mint px-5 py-4 text-left text-[15px] font-medium text-ink transition-colors hover:bg-brand-50">
                {item.label}
                <ArrowUpRight className="h-4 w-4 text-brand-700 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
