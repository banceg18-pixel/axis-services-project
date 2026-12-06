import { useTranslations } from "next-intl";
import { legalLinks, navLinks } from "@/data/site";
import { Logo } from "./Logo";

function FooterLink({ href, label, small }: { href: string; label: string; small?: boolean }) {
  return (
    <a
      href={href}
      className="relative flex items-center justify-center overflow-hidden pb-0.5 after:pointer-events-none after:absolute after:inset-0 after:border-b after:border-b-white/0 after:transition-[border-color] after:duration-[400ms] after:content-[''] hover:after:border-b-white"
    >
      <span className={small ? "type-legal whitespace-pre text-white-70" : "type-footer-link whitespace-pre text-white"}>{label}</span>
    </a>
  );
}

/** Dark footer: brand, navigation, legal links and copyright. */
export function Footer() {
  const t = useTranslations();
  return (
    <footer className="relative flex w-full flex-col items-start justify-start gap-6 overflow-hidden bg-night px-5 py-10 after:pointer-events-none after:absolute after:inset-0 after:border-t after:border-solid after:border-grey-20 after:content-[''] md:min-h-[240px] md:flex-row md:items-center md:justify-center md:gap-0 md:px-10 md:pt-[50px] md:pb-10 lg:px-[100px] lg:pt-10 lg:pb-[50px]">
      {/* Phone: one column (brand, links, legal, copyright). Tablet+: two columns. */}
      <div className="flex w-full max-w-[1200px] flex-col items-start justify-start gap-6 md:min-h-[150px] md:w-px md:flex-1 md:flex-row md:items-stretch md:justify-between md:gap-8">
        <div className="contents md:flex md:flex-col md:items-start md:justify-center">
          <div className="order-1 flex flex-col items-start justify-start gap-4 md:order-none md:gap-[18px]">
            <Logo tone="white" href="/#hero" />
            <p className="type-body text-left whitespace-pre text-white">{t("site.tagline")}</p>
          </div>
        </div>
        <div className="contents md:flex md:flex-col md:items-end md:justify-between md:gap-6">
          <nav aria-label={t("site.title")} className="order-2 flex flex-col items-start justify-center gap-2 md:order-none md:flex-row md:flex-wrap md:items-center md:justify-end md:gap-[18px]">
            {navLinks.map((l) => (
              <FooterLink key={l.href} href={l.href} label={t(`site.nav.${l.key}`)} />
            ))}
          </nav>
          <nav aria-label={t("site.legalNav")} className="order-3 flex flex-wrap items-center gap-x-4 gap-y-2 md:order-none md:justify-end">
            {legalLinks.map((l) => (
              <FooterLink key={l.href} href={l.href} label={t(`legal.pages.${l.key}`)} small />
            ))}
            <FooterLink href="/guide" label={t("guide.eyebrow")} small />
            <FooterLink href="/signaler-un-abus" label={t("abuse.footer")} small />
          </nav>
          <p className="type-legal order-4 text-white-70 md:order-none">
            <span className="md:hidden lg:inline">{t("site.copyright")}</span>
            <span className="hidden md:inline lg:hidden">{t("site.copyrightShort")}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
