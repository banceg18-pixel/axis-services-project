"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type AccountNavItem = { href: string; label: string };

/** Tabs of the customer space; the current section is underlined (aria-current). */
export function AccountNav({ items, label }: { items: AccountNavItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul className="flex min-w-max items-center gap-6 border-b-[0.5px] border-line">
        {items.map((item) => {
          const active = item.href === "/espace" ? pathname === "/espace" || pathname.startsWith("/espace/rdp") : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "type-nav -mb-px block border-b py-3 transition-colors",
                  active ? "border-night text-ink" : "border-transparent text-subtle hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
