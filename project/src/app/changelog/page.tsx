import type { Metadata } from "next";
import { ChangelogFeed } from "@/components/sections/changelog-feed";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "Changelog",
  description: "See the latest features, improvements, and fixes shipped across the Fuse platform.",
};

export default function ChangelogPage() {
  return (
    <>
      <ChangelogFeed />
      <CtaBanner />
    </>
  );
}
