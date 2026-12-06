import type { Metadata } from "next";
import { CtaBanner } from "@/components/sections/cta-banner";
import { IntegrationsExplorer } from "@/components/sections/integrations-explorer";

export const metadata: Metadata = {
  title: "Integrations",
  description: "Fuse connects to every tool in your finance stack with two-way sync.",
};

export default function IntegrationsPage() {
  return (
    <>
      <IntegrationsExplorer />
      <CtaBanner />
    </>
  );
}
