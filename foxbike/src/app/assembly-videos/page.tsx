import { InfoPage } from "@/components/ui/InfoPage";

export default function AssemblyVideosPage() {
  return (
    <InfoPage
      title="Bike assembly videos"
      subtitle="Step-by-step setup guides for your new bike."
      paragraphs={[
        "Every bike we ship arrives mostly assembled. This page collects short guides for the final setup steps: mounting the front wheel, adjusting the handlebar and saddle height, and a pre-ride safety check.",
      ]}
    />
  );
}
