"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type AdminNavGroup = { title?: string; items: Array<{ href: string; label: string }> };

/** Sidebar links; the current section is marked with a periwinkle rule. */
export function AdminNav({ groups }: { groups: AdminNavGroup[] }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <nav aria-label="Back-office" className="flex flex-col gap-6">
      {groups.map((group, i) => (
        <div key={group.title ?? i} className="flex flex-col gap-1">
          {group.title && <p className="type-label px-3 pb-1 text-white-70">{group.title}</p>}
          {group.items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "type-nav relative px-3 py-2 transition-colors",
                  active ? "bg-white/10 text-white" : "text-white-70 hover:bg-white/5 hover:text-white",
                )}
              >
                {active && <span aria-hidden className="absolute inset-y-1.5 left-0 w-0.5 bg-periwinkle" />}
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
