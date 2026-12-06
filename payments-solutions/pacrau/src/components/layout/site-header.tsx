"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  KeyRound,
  Menu,
  QrCode,
  Radar,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Container } from "@/components/layout/container";
import { Wordmark } from "@/components/brand/logo";
import { mainNav, products } from "@/lib/site";

const productIcons: Record<string, LucideIcon> = {
  paiements: Wallet,
  suivi: Radar,
  checkout: QrCode,
  "non-custodial": KeyRound,
};

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setProductOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProductOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-colors duration-300",
        scrolled
          ? "border-b border-border/70 bg-background/80 backdrop-blur-xl"
          : "border-b border-transparent bg-background/0",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Wordmark />

          <nav className="hidden items-center gap-1 lg:flex">
            {/* Produit dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setProductOpen(true)}
              onMouseLeave={() => setProductOpen(false)}
            >
              <button
                type="button"
                aria-expanded={productOpen}
                onClick={() => setProductOpen((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  productOpen && "text-foreground",
                )}
              >
                Produit
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform duration-200",
                    productOpen && "rotate-180",
                  )}
                />
              </button>

              <div
                className={cn(
                  "absolute left-0 top-full pt-3 transition-all duration-200",
                  productOpen
                    ? "pointer-events-auto translate-y-0 opacity-100"
                    : "pointer-events-none -translate-y-1 opacity-0",
                )}
              >
                <div className="w-[560px] rounded-2xl border border-border/80 bg-popover p-2 shadow-xl shadow-foreground/5">
                  <div className="grid grid-cols-2 gap-1">
                    {products.map((p) => {
                      const Icon = productIcons[p.slug] ?? Wallet;
                      return (
                        <Link
                          key={p.slug}
                          href={p.href}
                          className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-muted"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-strong transition-colors group-hover:bg-brand group-hover:text-brand-foreground">
                            <Icon className="size-[18px]" />
                          </span>
                          <span className="space-y-0.5">
                            <span className="block text-sm font-medium text-foreground">
                              {p.nav}
                            </span>
                            <span className="block text-xs leading-relaxed text-muted-foreground">
                              {p.tagline}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  pathname.startsWith(item.href) && "text-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ButtonLink
            href="/contact"
            variant="ghost"
            size="xl"
            className="hidden sm:inline-flex"
          >
            Se connecter
          </ButtonLink>
          <ButtonLink
            href="/contact"
            size="xl"
            className="hidden sm:inline-flex"
          >
            Commencer
          </ButtonLink>

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="outline" size="icon-lg" className="lg:hidden">
                  <Menu />
                  <span className="sr-only">Ouvrir le menu</span>
                </Button>
              }
            />
            <SheetContent side="right" className="w-full max-w-sm p-0">
              <SheetHeader className="border-b border-border/70">
                <SheetTitle className="text-left">
                  <Wordmark />
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 overflow-y-auto p-4">
                <p className="px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Produit
                </p>
                {products.map((p) => {
                  const Icon = productIcons[p.slug] ?? Wallet;
                  return (
                    <SheetClose
                      key={p.slug}
                      render={
                        <Link
                          href={p.href}
                          className="flex items-center gap-3 rounded-xl p-3 text-sm font-medium transition-colors hover:bg-muted"
                        >
                          <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand-strong">
                            <Icon className="size-[18px]" />
                          </span>
                          {p.nav}
                        </Link>
                      }
                    />
                  );
                })}

                <p className="px-3 pb-1 pt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Explorer
                </p>
                {mainNav.map((item) => (
                  <SheetClose
                    key={item.href}
                    render={
                      <Link
                        href={item.href}
                        className="rounded-xl p-3 text-sm font-medium transition-colors hover:bg-muted"
                      >
                        {item.label}
                      </Link>
                    }
                  />
                ))}

                <div className="mt-4 flex flex-col gap-2">
                  <ButtonLink href="/contact" variant="outline" size="xl">
                    Se connecter
                  </ButtonLink>
                  <ButtonLink href="/contact" size="xl">
                    Commencer gratuitement
                  </ButtonLink>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </Container>
    </header>
  );
}
