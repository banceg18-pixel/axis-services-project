import { after } from "next/server";
import type { ReactNode } from "react";
import { ClientMessages } from "@/i18n/ClientMessages";
import { runInlineWork } from "@/server/inline-worker";

/** Order follow-up (payment, delivery): translations used by its client components. */
export default function OrderLayout({ children }: { children: ReactNode }) {
  // Without a worker process (demo hosting), delivery advances as the page refreshes.
  after(runInlineWork);
  return <ClientMessages scopes={["funnel"]}>{children}</ClientMessages>;
}
