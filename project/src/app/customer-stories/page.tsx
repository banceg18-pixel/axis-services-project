import type { Metadata } from "next";
import { StoriesStrip } from "@/components/sections/stories-strip";
import { StoriesExplorer } from "@/components/sections/stories-explorer";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "Customer stories",
  description: "How finance teams are moving faster with Fuse.",
};

export default function CustomerStoriesPage() {
  return (
    <>
      <StoriesExplorer />
      <StoriesStrip
        eyebrow="Featured"
        title="Finance teams that moved faster with Fuse"
      />
      <CtaBanner />
    </>
  );
}
