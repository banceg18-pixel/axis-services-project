import LegacyBlock from "@/components/LegacyBlock";
import LegacyWidgets from "@/components/LegacyWidgets";
import ServicesBand from "@/components/ServicesBand";
import LocationFinder from "@/components/LocationFinder/LocationFinder";
import { LatestNewsSection, SpecialistsSection } from "@/components/HomeSections";
import NewsletterSection from "@/components/NewsletterSection";
import HomeFaqSection from "@/components/HomeFaqSection";
import blocks from "@/../crawl-data/blocks/home.json";

// The news section reads live from WordPress when configured (see
// HomeSections.tsx); without `force-dynamic` this page would be prerendered
// once at build time and never see a WordPress edit until the next deploy.
export const dynamic = "force-dynamic";

// Same sections, same order as before. The news section only renders once a
// post is published (see HomeSections.tsx).
export default function HomePage() {
  const hero = blocks[0];

  return (
    <>
      <div className="home-hero">
        <LegacyBlock block={hero} />
      </div>

      <ServicesBand
        sectionClassName="glb-diensten-overzicht padding grijs-100 home-services-band"
        dienstenClassName="diensten home-services"
        heading={<h2><strong>QU&rsquo;EST-CE QUE VOUS VOULEZ FAIRE&nbsp;?</strong></h2>}
        services={[
          { label: "Acheter", href: "/acheter/", slug: "kopen", icon: "buy" },
          { label: "Vendre", href: "/vendre/", slug: "verkopen", icon: "sell" },
        ]}
      />

      <SpecialistsSection />

      <LocationFinder />

      <LatestNewsSection />

      <NewsletterSection />

      <HomeFaqSection />

      <LegacyWidgets />
    </>
  );
}
