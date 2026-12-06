import Loader from "@/components/Loader";
import HomeHero from "@/sections/home/HomeHero";
import HomeIntro from "@/sections/home/HomeIntro";
import HomeAbout from "@/sections/home/HomeAbout";
import HomeFeatured from "@/sections/home/HomeFeatured";
import HomeQuote from "@/sections/home/HomeQuote";
import HomeTicker from "@/sections/home/HomeTicker";
import HomePopular from "@/sections/home/HomePopular";
import HomeCta from "@/sections/home/HomeCta";

// Loader belongs to the home page only and replays on every arrival on "/" (docs/audit/shared.md)
export default function Home() {
  return (
    <main data-page="home">
      <Loader />
      <HomeHero />
      <HomeIntro />
      <HomeAbout />
      <HomeFeatured />
      <HomeQuote />
      <HomeTicker />
      <HomePopular />
      <HomeCta />
    </main>
  );
}
