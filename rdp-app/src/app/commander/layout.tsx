import type { ReactNode } from "react";
import { ClientMessages } from "@/i18n/ClientMessages";

/** Order funnel: translations used by its client components. */
export default function OrderFunnelLayout({ children }: { children: ReactNode }) {
  return <ClientMessages scopes={["funnel"]}>{children}</ClientMessages>;
}
