import Link from "next/link";
import type { ReactNode } from "react";
import { LogoutButton } from "@/components/auth/AccountActions";
import { Logo } from "@/components/layout/Logo";
import type { CurrentUser } from "@/server/session";
import { simulationAllowed } from "@/server/settings";
import { AdminNav, type AdminNavGroup } from "./AdminNav";

const NAV: AdminNavGroup[] = [
  { items: [{ href: "/admin", label: "Tableau de bord" }] },
  {
    title: "Ventes",
    items: [
      { href: "/admin/orders", label: "Commandes" },
      { href: "/admin/servers", label: "RDP" },
      { href: "/admin/customers", label: "Clients" },
    ],
  },
  {
    title: "Relation client",
    items: [
      { href: "/admin/support", label: "Support" },
      { href: "/admin/abuse", label: "Abus" },
      { href: "/admin/emails", label: "E-mails" },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { href: "/admin/catalog/offers", label: "Offres" },
      { href: "/admin/catalog/locations", label: "Villes" },
      { href: "/admin/catalog/plans", label: "Plans fournisseurs" },
      { href: "/admin/catalog/durations", label: "Durées" },
      { href: "/admin/catalog/prices", label: "Prix et marges" },
      { href: "/admin/catalog/fx", label: "Taux de change" },
    ],
  },
  {
    title: "Exploitation",
    items: [
      { href: "/admin/providers", label: "Fournisseurs" },
      { href: "/admin/settings", label: "Paramètres" },
      { href: "/admin/audit", label: "Journal d'audit" },
    ],
  },
];

/** Test bench, absent in production. */
const SIMULATION: AdminNavGroup = { title: "Tests", items: [{ href: "/admin/simulation", label: "Simulation" }] };

/**
 * Back-office layout: dark sidebar (navigation), light dense content area.
 * Same tokens as the site; see docs/DESIGN_SYSTEM.md §9 and §10.
 */
export function AdminShell({ user, children }: { user: CurrentUser; children: ReactNode }) {
  const all = simulationAllowed() ? [...NAV, SIMULATION] : NAV;
  // Support staff do not see the admin-only sections (catalog, operations, tests).
  const groups = user.role === "admin" ? all : all.filter((g) => g.title !== "Catalogue" && g.title !== "Exploitation" && g.title !== "Tests");
  return (
    <div className="flex min-h-screen w-full flex-col bg-canvas lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col gap-6 bg-night px-4 py-5 lg:sticky lg:top-0 lg:h-screen lg:w-[248px] lg:overflow-y-auto lg:py-8">
        <div className="flex items-center justify-between gap-3 px-3">
          <Logo tone="white" href="/admin" />
          <span className="type-label text-white-70">Admin</span>
        </div>
        <details className="group lg:hidden">
          <summary className="type-nav cursor-pointer list-none px-3 py-2 text-white marker:hidden">Menu</summary>
          <div className="pt-3">
            <AdminNav groups={groups} />
          </div>
        </details>
        <div className="hidden lg:block">
          <AdminNav groups={groups} />
        </div>
        <div className="mt-auto hidden flex-col gap-3 border-t-[0.5px] border-grey-20 px-3 pt-5 lg:flex">
          <p className="type-caption break-all text-white-70">{user.email}</p>
          <Link href="/" className="type-caption text-white-70 underline underline-offset-2 hover:text-white">
            Voir le site
          </Link>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-end gap-3 border-b-[0.5px] border-line bg-surface px-6 py-3">
          <span className="type-caption text-subtle lg:hidden">{user.email}</span>
          <LogoutButton label="Se déconnecter" pendingLabel="Déconnexion…" />
        </div>
        <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-8 px-4 py-8 md:px-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="type-heading text-ink">{title}</h1>
        {description && <p className="type-body max-w-[640px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
