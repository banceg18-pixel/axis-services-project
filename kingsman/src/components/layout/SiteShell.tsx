import { SmoothScroll } from "@/animations/smooth-scroll";
import { CheckoutProvider } from "@/components/checkout/CheckoutProvider";
import type { SiteContent } from "@/content/types";
import { ChartSection } from "@/sections/ChartSection";
import { Faq } from "@/sections/Faq";
import { Features } from "@/sections/Features";
import { FinalCta } from "@/sections/FinalCta";
import { FullBleed } from "@/sections/FullBleed";
import { Hero } from "@/sections/Hero";
import { Intro } from "@/sections/Intro";
import { Marquee } from "@/sections/Marquee";
import { Numbers } from "@/sections/Numbers";
import { Offers } from "@/sections/Offers";
import { Pricing } from "@/sections/Pricing";
import { StackRotator } from "@/sections/StackRotator";
import { Steps } from "@/sections/Steps";
import { Story } from "@/sections/Story";
import { Testimonials } from "@/sections/Testimonials";
import { AgeNotice } from "./AgeNotice";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { SealIntro } from "./SealIntro";
import { StickyCta } from "./StickyCta";

type Props = {
  content: SiteContent;
  theme: "kingsman" | "reference";
};

/**
 * Page composition, in the order of the reference (docs/reference-analysis.md §2).
 * Kingsman adds its own moments: the seal intro (K1), the zigzag seams, the
 * tear (K9), the online shop with card payment, the FAQ and the dark final
 * call with embers (K16).
 */
export function SiteShell({ content, theme }: Props) {
  const k = theme === "kingsman";
  const body = (
    <>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      {k ? <SealIntro /> : null}
      {k ? <SmoothScroll /> : null}
      <Navbar brand={content.brand} nav={content.nav} waitForIntro={k} variant={k ? "pill" : "bar"} />
      {/* tabIndex: the skip link moves focus here even before scripts load */}
      <main id="contenu" className="surface-light" tabIndex={-1}>
        <Hero content={content.hero} waitForIntro={k} />
        <Marquee content={content.marquee} />
        <Intro content={content.intro} />
        <StackRotator content={content.stack} />
        <Numbers content={content.numbers} />
        <Features content={content.features} />
        <FullBleed content={content.fullBleed} />
        <ChartSection content={content.chart} />
        {content.offers ? <Offers content={content.offers} /> : null}
        {!content.offers && content.plan && content.pricing ? <Pricing plan={content.plan} content={content.pricing} /> : null}
        <Steps content={content.steps} />
        <Testimonials content={content.testimonials} />
        {content.story ? <Story content={content.story} /> : null}
        {content.faq ? <Faq content={content.faq} /> : null}
        <FinalCta content={content.finalCta} surface={k ? "dark" : "light"} embers={k} />
      </main>
      <Footer brand={content.brand} content={content.footer} surface={k ? "dark" : "light"} />
      {content.stickyCta ? <StickyCta content={content.stickyCta} /> : null}
      {content.ageNotice ? <AgeNotice content={content.ageNotice} /> : null}
    </>
  );
  // the order dialogs render inside the theme so they inherit its tokens
  return <div data-theme={theme}>{k ? <CheckoutProvider>{body}</CheckoutProvider> : body}</div>;
}
