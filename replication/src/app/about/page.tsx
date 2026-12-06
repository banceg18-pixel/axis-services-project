import type { Metadata } from "next";
import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import AwardRow from "@/components/AwardRow";
import FaqAccordion from "@/components/FaqAccordion";
import Counter from "@/components/Counter";
import Reveal from "@/components/Reveal";
import { awards, faqs, howWeWork, aboutStats, teamMembers } from "@/data/content";

export const metadata: Metadata = {
  title: "About – Halo Studio",
  description:
    "Halo Studio is a creative design agency specializing in brand identity, ui/ux design, and digital experiences.",
};

export default function AboutPage() {
  return (
    <>
      <section className="pt-10 md:pt-16">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["About", "our studio"]}
            description="A curated collection of projects crafted with strategy, clarity, and purpose."
          />
          <Reveal delay={0.15} className="mt-10 md:mt-14">
            <div className="relative aspect-[16/9] rounded-[8px] overflow-hidden bg-mist">
              <Image
                src="/images/ieaLQvZp3V1lVTK5iPkShah0Kxc.png"
                alt="Halo Studio team"
                fill
                sizes="100vw"
                className="object-cover"
                priority
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <div className="grid md:grid-cols-[220px_1fr] gap-8">
            <Reveal>
              <p className="uppercase text-sm tracking-wide font-semibold text-muted">
                Our Story
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div>
                <h2 className="font-black uppercase leading-[1.05] tracking-tight text-[8vw] sm:text-[5.5vw] md:text-[3.2vw] xl:text-[44px]">
                  We believe great design is not about decoration — it&rsquo;s
                  about solving real problems.
                </h2>
                <p className="text-muted max-w-2xl mt-6">
                  After working with fast-moving startups and product teams,
                  we saw how often users struggle due to unclear interfaces
                  and rushed. We created halo studio to bridge that gap —
                  combining strategic thinking, thoughtful ui/ux design, and
                  clean visual systems to help products communicate clearly
                  and scale effectively.
                </p>
              </div>
            </Reveal>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 mt-16">
            {aboutStats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.08}>
                <div>
                  <p className="font-black text-5xl md:text-6xl tracking-tight">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-muted mt-4">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How We Work */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["How", "we work"]}
            description="Purpose-driven designs that turns complex ideas into clear, usable digital experiences"
          />
          <div className="grid md:grid-cols-2 gap-x-10 gap-y-12 mt-14">
            {howWeWork.map((step, i) => (
              <Reveal key={step.step} delay={i * 0.08}>
                <div className="border-t border-line pt-6">
                  <p className="font-black uppercase text-xl md:text-2xl tracking-tight">
                    {step.step}. {step.title}
                  </p>
                  <p className="text-muted mt-4 max-w-md">{step.description}</p>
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
            title={["Awards &", "recognition"]}
            description="Our work has been recognized by industry platforms, design communities, and clients who value clarity, usability, and impact."
          />
          <div className="mt-14 border-t border-line">
            {awards.map((award, i) => (
              <AwardRow key={award.name} award={award} delay={i * 0.06} />
            ))}
          </div>
        </div>
      </section>

      {/* Meet the Team */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["Meet", "the team"]}
            description="A small, focused team dedicated to clarity, craft, and meaningful design"
          />
          <div className="grid md:grid-cols-2 gap-x-6 gap-y-12 mt-14">
            {teamMembers.map((member, i) => (
              <Reveal key={member.name} delay={(i % 4) * 0.06}>
                <div className="relative aspect-[4/3] rounded-[8px] overflow-hidden bg-mist">
                  <Image
                    src={member.photo}
                    alt={member.name}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <p className="font-black uppercase text-xl mt-4 tracking-tight">
                  {member.name}
                </p>
                <p className="text-muted">{member.role}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1320px] px-5 md:px-8">
          <SectionHeading
            title={["Questions &", "answers"]}
            description="Everything you need to know before starting a project with halo studio."
          />
          <FaqAccordion items={faqs} />
        </div>
      </section>
    </>
  );
}
