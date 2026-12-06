import Link from "next/link";
import Reveal from "./Reveal";
import NewsletterForm from "./NewsletterForm";
import { footerColumns } from "@/data/nav";

export default function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8 pt-16 md:pt-24">
        <Reveal>
          <div className="select-none leading-[0.85] font-black tracking-tight text-[15vw] md:text-[8.2vw] flex items-center flex-wrap text-neutral-700/70">
            <span className="text-accent/80 mr-2 md:mr-4">✕</span>
            HALO
            <sup className="text-[3vw] md:text-[1.6vw] -top-[4vw] md:-top-[3vw] relative mr-2 md:mr-4">
              TM
            </sup>
            STUDIO
          </div>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-10 mt-14 md:mt-16">
          <Reveal>
            <div className="max-w-sm">
              <p className="text-lg font-semibold text-white/90">
                Halo Studio is a creative agency focused on brand identity, UI/UX
                design, and digital experiences.
              </p>
              <div className="mt-8 space-y-2 text-white/70">
                <p className="text-lg">hello@halostudio.co</p>
                <p className="text-lg">+1 (415) 555-0189</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="max-w-md md:ml-auto">
              <p className="text-white/70">
                Insights, studio updates, and curated inspiration — delivered
                occasionally, never spam.
              </p>
              <NewsletterForm />
            </div>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16 md:mt-20 pb-10 border-t border-white/10 pt-10 text-sm">
          {footerColumns.map((col, i) => (
            <div key={i} className="flex flex-col gap-3 text-white/70">
              {col.links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="hover:text-accent transition-colors w-fit"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="col-span-2 md:col-span-1 text-white/50 text-sm md:text-right">
            <p>©2026 Halostudio. All Rights Reserved.</p>
            <p className="mt-1">
              Made with love by{" "}
              <span className="text-white/70">TempBix.</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
