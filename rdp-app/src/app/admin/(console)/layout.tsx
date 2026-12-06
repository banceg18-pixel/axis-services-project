import type { Metadata } from "next";
import { after } from "next/server";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ClientMessages } from "@/i18n/ClientMessages";
import { runInlineWork } from "@/server/inline-worker";
import { requireStaff } from "@/server/session";

export const metadata: Metadata = {
  title: { default: "Back-office — RDPFlex", template: "%s — Back-office RDPFlex" },
  robots: { index: false, follow: false },
};

// Every back-office page: staff role, verified email and two-factor required.
export default async function AdminConsoleLayout({ children }: { children: ReactNode }) {
  const user = await requireStaff("/admin");
  after(runInlineWork); // demo hosting without a worker process
  return (
    <AdminShell user={user}>
      <ClientMessages scopes={["admin"]}>{children}</ClientMessages>
    </AdminShell>
  );
}
