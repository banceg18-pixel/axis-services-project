import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/SiteShell";
import { NotFoundContent } from "@/components/sections/NotFoundContent";

export const metadata: Metadata = {
  robots: { index: false },
};

export default function NotFound() {
  return (
    <SiteShell compactBackground>
      <NotFoundContent />
    </SiteShell>
  );
}
