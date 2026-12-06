import type { ReactNode } from "react";
import { requireStaff } from "@/server/session";

// Catalog, prices, providers, settings, audit log and simulation: admins
// only. The support role (docs/RDPFLEX_SPEC.md §9) works on orders,
// customers, support requests and abuse reports.
export default async function AdminOnlyLayout({ children }: { children: ReactNode }) {
  await requireStaff("/admin", ["admin"]);
  return children;
}
