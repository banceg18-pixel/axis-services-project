"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth";

export default function EspaceClientLayout({ children }: { children: React.ReactNode }) {
  const { user, pret } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!pret) return;
    if (!user) {
      router.replace(`/connexion?suite=${encodeURIComponent(pathname)}`);
    } else if (user.role === "nettoyeur") {
      router.replace("/espace-nettoyeur");
    }
  }, [pret, user, router, pathname]);

  if (!pret || !user || user.role === "nettoyeur") {
    return (
      <div className="container-site flex min-h-[50vh] items-center justify-center py-24">
        <span className="text-ink/40">Chargement…</span>
      </div>
    );
  }

  return <>{children}</>;
}
