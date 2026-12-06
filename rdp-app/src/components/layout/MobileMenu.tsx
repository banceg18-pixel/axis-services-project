"use client";

import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { headerCtas, navLinks } from "@/data/site";
import { ease } from "@/lib/motion";
import { Button } from "@/components/ui/Button";

/** Menu panel shown under the bar on tablet / phone once the hamburger is open. */
export function MobileMenu({ onNavigate, signedIn = false }: { onNavigate: () => void; signedIn?: boolean }) {
  const t = useTranslations("site");
  return (
    <div className="flex w-full flex-col items-start gap-12 pt-8 pr-0 pb-8 pl-3 md:pl-4">
      <ul className="flex w-full flex-col items-start gap-4">
        {navLinks.map((l, i) => (
          <li key={l.href} className="flex overflow-clip">
            <m.a
              href={l.href}
              onClick={onNavigate}
              className="block text-[16px] leading-[1.4em] font-normal tracking-[-0.01em] whitespace-pre text-ink"
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              transition={{ duration: 1.4, ease: ease.outExpo, delay: i * 0.05 }}
            >
              {t(`nav.${l.key}`)}
            </m.a>
          </li>
        ))}
      </ul>
      <div className="flex w-full flex-col items-stretch gap-2 pr-3 md:pr-4">
        <Button href={headerCtas.order} variant="primary" size="phone" className="w-full" onClick={onNavigate}>
          {t("order")}
        </Button>
        <Button href={signedIn ? headerCtas.space : headerCtas.login} variant="secondary" size="phone" className="w-full" onClick={onNavigate}>
          {signedIn ? t("mySpace") : t("login")}
        </Button>
      </div>
    </div>
  );
}
