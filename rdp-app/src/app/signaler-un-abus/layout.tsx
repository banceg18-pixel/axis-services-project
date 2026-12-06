import type { ReactNode } from "react";
import { ClientMessages } from "@/i18n/ClientMessages";

/** Public abuse report: translations used by its client components. */
export default function AbuseReportLayout({ children }: { children: ReactNode }) {
  return <ClientMessages scopes={["abuse"]}>{children}</ClientMessages>;
}
