"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth";
import { useGroupe } from "@/context/groupe";

export default function EspaceNettoyeurLayout({ children }: { children: React.ReactNode }) {
  const { user, pret: authPret } = useAuth();
  const { monGroupe, pret: groupePret } = useGroupe();
  const router = useRouter();
  const pathname = usePathname();

  const pret = authPret && groupePret;
  const surMonGroupe = pathname.startsWith("/espace-nettoyeur/mon-groupe");

  useEffect(() => {
    if (!pret) return;
    if (!user) {
      router.replace(`/connexion?suite=${encodeURIComponent(pathname)}`);
      return;
    }
    if (user.role !== "nettoyeur") {
      router.replace("/espace-client");
      return;
    }
    if (!monGroupe && !surMonGroupe) {
      router.replace("/espace-nettoyeur/mon-groupe");
    }
  }, [pret, user, monGroupe, surMonGroupe, pathname, router]);

  if (!pret || !user || user.role !== "nettoyeur") {
    return (
      <div className="container-site flex min-h-[50vh] items-center justify-center py-24">
        <span className="text-ink/40">Chargement…</span>
      </div>
    );
  }

  return <>{children}</>;
}
