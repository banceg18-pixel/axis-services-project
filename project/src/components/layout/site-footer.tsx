import Link from "next/link";
import { Globe, AtSign, Camera } from "lucide-react";
import { Logo } from "@/components/logo";
import { footerColumns, siteConfig } from "@/lib/data/site";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-white pt-16">
      <div className="fuse-container relative z-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-[0.92rem] leading-relaxed text-muted-foreground">
              {siteConfig.tagline}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {[
                { Icon: Globe, label: "Facebook" },
                { Icon: AtSign, label: "X" },
                { Icon: Camera, label: "Instagram" },
              ].map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {footerColumns.map((col) => (
            <div key={col.heading}>
              <p className="text-[0.95rem] font-medium text-[var(--ink)]">{col.heading}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[0.9rem] text-muted-foreground transition-colors hover:text-[var(--ink)]"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border py-6 sm:flex-row">
          <p className="text-[0.82rem] text-muted-foreground">{siteConfig.copyright}</p>
          <div className="flex items-center gap-4 text-[0.78rem] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-brand-green" /> 100 % non-custodial
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-brand-blue" /> Vérification on-chain
            </span>
          </div>
        </div>
      </div>

      {/* Oversized watermark wordmark */}
      <div
        aria-hidden
        className="pointer-events-none select-none px-2 text-center font-medium leading-none text-[var(--ink)]/[0.035]"
        style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(4rem, 20vw, 16rem)" }}
      >
        pacrau
      </div>
    </footer>
  );
}
