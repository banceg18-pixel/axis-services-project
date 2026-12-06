"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/auth";
import { ChevronDown } from "./Icons";

const liensPublics = [
  { label: "Comment ça marche", href: "/#comment-ca-marche" },
  { label: "Prestations", href: "/#prestations" },
  { label: "Tarifs", href: "/#tarifs" },
  { label: "Devenir nettoyeur", href: "/devenir-nettoyeur" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, pret, deconnecter } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuCompte, setMenuCompte] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuCompte(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const initiales = user ? `${user.prenom[0] ?? ""}${user.nom[0] ?? ""}`.toUpperCase() : "";
  const nettoyeur = user?.role === "nettoyeur";
  const espace = nettoyeur ? "/espace-nettoyeur" : "/espace-client";

  function seDeconnecter() {
    deconnecter();
    router.push("/");
  }

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled ? "bg-cream/90 backdrop-blur-md shadow-[0_1px_0_rgba(13,21,38,0.06)]" : "bg-cream/0"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-site items-center justify-between gap-6 px-5 lg:px-10">
        <Link href="/" aria-label="Sparkles accueil" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logos/sparkles-logo.svg" alt="Sparkles" className="h-7 w-auto" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {liensPublics.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-pill px-4 py-2 text-[15px] transition-colors hover:bg-ink/5">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {!pret ? null : user ? (
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setMenuCompte((v) => !v)}
                className="flex items-center gap-2 rounded-pill border border-ink/12 py-1.5 pl-1.5 pr-3 transition-colors hover:bg-ink/5"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-periwinkle text-sm font-bold text-ink">
                  {initiales}
                </span>
                <span className="text-sm font-medium">{user.prenom}</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${menuCompte ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {menuCompte && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-ink/10 bg-white p-2 shadow-[0_24px_60px_-24px_rgba(13,21,38,0.3)]"
                  >
                    <Link href={espace} className="block rounded-xl px-4 py-2.5 text-sm transition-colors hover:bg-beige">
                      Tableau de bord
                    </Link>
                    <Link
                      href={nettoyeur ? "/espace-nettoyeur/mon-groupe" : "/espace-client/profil"}
                      className="block rounded-xl px-4 py-2.5 text-sm transition-colors hover:bg-beige"
                    >
                      {nettoyeur ? "Mon groupe" : "Mon profil"}
                    </Link>
                    <button
                      type="button"
                      onClick={seDeconnecter}
                      className="block w-full rounded-xl px-4 py-2.5 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                    >
                      Se déconnecter
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link href="/connexion" className="btn btn-ghost btn-sm hidden sm:inline-flex">
                Connexion
              </Link>
              <Link href="/inscription" className="btn btn-primary btn-sm hidden sm:inline-flex">
                Créer un compte
              </Link>
            </>
          )}

          {pret && user && !nettoyeur && (
            <Link href="/espace-client/nouvelle-demande" className="btn btn-dark btn-sm hidden sm:inline-flex lg:hidden xl:inline-flex">
              Nouvelle demande
            </Link>
          )}

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 lg:hidden"
            aria-label="Ouvrir le menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-0.5 w-5 bg-ink transition-all ${mobileOpen ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 top-1.5 h-0.5 w-5 bg-ink transition-all ${mobileOpen ? "opacity-0" : "opacity-100"}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-ink transition-all ${mobileOpen ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-[72px] z-40 overflow-y-auto bg-cream px-5 pb-10 pt-4 lg:hidden"
          >
            <nav className="flex flex-col">
              {liensPublics.map((l) => (
                <Link key={l.href} href={l.href} className="border-b border-ink/10 py-3 text-lg">
                  {l.label}
                </Link>
              ))}
            </nav>
            {pret && user ? (
              <div className="mt-6 space-y-3">
                {nettoyeur ? (
                  <>
                    <Link href="/espace-nettoyeur" className="btn btn-primary w-full">
                      Mon espace nettoyeur
                    </Link>
                    <Link href="/espace-nettoyeur/mon-groupe" className="btn btn-ghost w-full">
                      Mon groupe
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/espace-client/nouvelle-demande" className="btn btn-primary w-full">
                      Nouvelle demande
                    </Link>
                    <Link href="/espace-client" className="btn btn-ghost w-full">
                      Mon tableau de bord
                    </Link>
                  </>
                )}
                <button type="button" onClick={seDeconnecter} className="btn btn-ghost w-full !text-red-600">
                  Se déconnecter
                </button>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                <Link href="/inscription" className="btn btn-primary w-full">
                  Créer un compte
                </Link>
                <Link href="/connexion" className="btn btn-ghost w-full">
                  Connexion
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
