import { InfoPage } from "@/components/ui/InfoPage";

export default function AboutPage() {
  return (
    <InfoPage
      title="About us"
      subtitle="#wirhabendeinbike"
      paragraphs={[
        "For more than 35 years Foxbike has been a competent partner for high-quality bicycles and e-bikes in Bavaria, with stores across the region.",
        "We offer professional assembly, safe delivery and a Europe-wide best price guarantee for bicycles from top manufacturers such as Orbea, Cannondale, CUBE, Focus, Kalkhoff, KTM and Trek.",
      ]}
    />
  );
}
