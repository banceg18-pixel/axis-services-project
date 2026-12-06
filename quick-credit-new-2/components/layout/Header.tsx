"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { NAV, CONSULT_HREF } from "@/data/site";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-50 pt-3 md:pt-4">
      <div className="container-x">
        <div className="flex h-16 items-center justify-between rounded-full border border-ink/5 bg-white/85 pl-5 pr-3 shadow-card backdrop-blur-md">
          <Logo />

          <nav className="hidden xl:flex items-center gap-7" aria-label="Primary">
            {NAV.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-[15px] font-medium transition-colors ${
                    active ? "text-brand-700" : "text-ink/70 hover:text-ink"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden xl:block">
              <Button href={CONSULT_HREF} variant="primary" arrow>
                Faire ma demande
              </Button>
            </div>
            <MobileMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
