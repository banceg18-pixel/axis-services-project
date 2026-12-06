import Link from "next/link";
import { after } from "next/server";
import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { AccountNav } from "@/components/account/AccountNav";
import { LogoutButton } from "@/components/auth/AccountActions";
import { Logo } from "@/components/layout/Logo";
import { ClientMessages } from "@/i18n/ClientMessages";
import { Button } from "@/components/ui/Button";
import { runInlineWork } from "@/server/inline-worker";
import { requireUser, STAFF_ROLES } from "@/server/session";

/**
 * Customer space shell (docs/RDPFLEX_SPEC.md §8): light canvas with the
 * site's hatched background, compact header, section tabs. Same tokens as
 * the public site (docs/DESIGN_SYSTEM.md).
 */
export default async function SpaceLayout({ children }: { children: ReactNode }) {
  const user = await requireUser("/espace");
  after(runInlineWork); // demo hosting without a worker process
  const t = await getTranslations("space");
  const items = [
    { href: "/espace", label: t("nav.servers") },
    { href: "/espace/commandes", label: t("nav.orders") },
    { href: "/espace/compte", label: t("nav.account") },
    { href: "/espace/support", label: t("nav.support") },
  ];
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center bg-canvas">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-clip">
        <div className="bg-lines absolute inset-0 opacity-10" />
      </div>
      <header className="relative z-[1] w-full border-b-[0.5px] border-line bg-surface">
        <div className="mx-auto flex h-[64px] w-full max-w-[1040px] items-center justify-between gap-4 px-4 md:px-8">
          <Logo href="/" />
          <div className="flex items-center gap-3">
            {STAFF_ROLES.includes(user.role) && (
              <Link href="/admin" className="type-caption-regular hidden text-navy underline underline-offset-2 md:inline">
                {t("admin")}
              </Link>
            )}
            <span className="hidden md:inline">
              <Button href="/commander" variant="primary" size="small" className="h-10 py-0">
                {t("newOrder")}
              </Button>
            </span>
            <LogoutButton label={t("logout")} pendingLabel="…" />
          </div>
        </div>
      </header>
      <div className="relative z-[1] flex w-full max-w-[1040px] flex-1 flex-col gap-8 px-4 pt-6 pb-20 md:px-8">
        <AccountNav items={items} label={t("nav.label")} />
        <main className="flex flex-col gap-8">
          <ClientMessages scopes={["space"]}>{children}</ClientMessages>
        </main>
      </div>
    </div>
  );
}
