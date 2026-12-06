import Image from "next/image";
import Hero from "@/components/Hero";
import SectionHeading from "@/components/SectionHeading";
import ProjectCard from "@/components/ProjectCard";
import BlogCard from "@/components/BlogCard";
import ServiceAccordion from "@/components/ServiceAccordion";
import AwardRow from "@/components/AwardRow";
import PricingCard from "@/components/PricingCard";
import TestimonialCard from "@/components/TestimonialCard";
import Button from "@/components/Button";
import Reveal from "@/components/Reveal";
import Counter from "@/components/Counter";
import { projects } from "@/data/projects";
import { blogPosts } from "@/data/blogs";
import {
  services,
  awards,
  pricingPlans,
  testimonials,
  homeStats,
  brandLogos,
} from "@/data/content";

export default function Home() {
  const selectedWorks = projects.slice(0, 4);
  const latestPosts = blogPosts.slice(0, 2);

  return (
    <>
      <Hero />

      {/* About */}
      <section className="py-24 md:py-32">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className="grid md:grid-cols-[260px_1fr] gap-8">
            <Reveal>
              <div>
                <p className="uppercase text-sm tracking-wide font-semibold text-muted mb-2">
                  About
                </p>
                <p className="font-bold text-xl">Halo Studio</p>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div>
                <h2 className="font-black uppercase leading-[1.05] tracking-tight text-[8.5vw] sm:text-[6vw] md:text-[3.4vw] xl:text-[46px]">
                  Halo Studio is a creative design agency focused on helping
                  brands communicate clearly.
                </h2>
                <p className="text-muted max-w-xl mt-6">
                  We believe great design is not just how something looks —
                  it&rsquo;s how it works, how it feels, and how effectively it
                  solves real business problems.
                </p>
                <Button href="/about" className="mt-8">
                  About us
                </Button>
              </div>
            </Reveal>
          </div>

          <div className="grid md:grid-cols-[1.2fr_1fr_1fr] gap-8 md:gap-10 mt-16 items-center">
            <Reveal delay={0.1}>
              <div className="relative aspect-[4/3] rounded-[8px] overflow-hidden bg-mist">
                <Image
                  src="/images/XlOMXPfQsRxpYlsfrmzGMRhFahw.png"
                  alt="Halo Studio mockup"
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
            {homeStats.map((stat, i) => (
              <Reveal key={stat.label} delay={0.15 + i * 0.1}>
                <div>
                  <p className="font-black text-6xl md:text-7xl tracking-tight">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-muted mt-4 max-w-[220px]">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Selected Works */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["selected", "works"]}
            description="A curated collection of projects crafted with strategy, clarity, and purpose."
            action={<Button href="/works">View all project</Button>}
          />
          <div className="grid md:grid-cols-2 gap-x-6 gap-y-12 mt-14">
            {selectedWorks.map((project, i) => (
              <ProjectCard key={project.slug} project={project} delay={i * 0.08} />
            ))}
          </div>
        </div>
      </section>

      {/* Our Services */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["our", "services"]}
            description="Strategic design services crafted to create clarity, consistency, and growth."
          />
          <ServiceAccordion items={services} />
        </div>
      </section>

      {/* Trusted Partners */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["Trusted", "partners"]}
            description="Strategic design services crafted to create clarity, consistency, and growth."
          />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mt-14">
            {brandLogos.map((logo, i) => (
              <Reveal key={logo.name} delay={i * 0.08}>
                <div className="relative aspect-[3/2] rounded-[8px] bg-mist flex items-center justify-center p-8">
                  <Image
                    src={logo.image}
                    alt={logo.name}
                    fill
                    sizes="33vw"
                    className="object-contain p-10 opacity-70"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Awards & Recognition */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["awards &", "recognition"]}
            description="Our work has been recognized by industry platforms, design communities, and clients who value clarity, usability, and impact."
          />
          <div className="mt-14 border-t border-line">
            {awards.map((award, i) => (
              <AwardRow key={award.name} award={award} delay={i * 0.06} />
            ))}
          </div>
        </div>
      </section>

      {/* Flexible Plans */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["Flexible", "plans"]}
            description="Choose a plan that fits your project scope, timeline, and growth stage."
          />
          <div className="flex flex-col md:flex-row gap-6 mt-14">
            {pricingPlans.map((plan, i) => (
              <PricingCard key={plan.name} plan={plan} delay={i * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <Reveal>
            <p className="uppercase text-sm tracking-wide font-semibold text-muted">
              Trusted partners
            </p>
            <p className="text-muted max-w-md mt-3">
              Real feedback from teams we&rsquo;ve partnered with across
              branding and product.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8 mt-14">
            <Reveal delay={0.1}>
              <div>
                <p className="font-black text-5xl tracking-tight">4.9/5</p>
                <div className="flex gap-1 mt-3 text-star text-xl">
                  {"★★★★★".split("").map((s, i) => (
                    <span key={i}>{s}</span>
                  ))}
                </div>
                <p className="text-muted mt-6 max-w-xs">
                  We&rsquo;ve gathered{" "}
                  <span className="text-accent font-semibold">350+</span>{" "}
                  exceptional reviews on TechReview this year alone
                </p>
              </div>
            </Reveal>
            {testimonials.map((testimonial, i) => (
              <TestimonialCard
                key={testimonial.name}
                testimonial={testimonial}
                delay={0.15 + i * 0.1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Blogs & Articles */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["blogs &", "articles"]}
            description="Strategic design services crafted to create clarity, consistency, and growth."
            action={
              <Button href="/blogs" variant="light">
                All Blogs
              </Button>
            }
          />
          <div className="grid md:grid-cols-2 gap-x-6 gap-y-12 mt-14">
            {latestPosts.map((post, i) => (
              <BlogCard key={post.slug} post={post} delay={i * 0.1} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
