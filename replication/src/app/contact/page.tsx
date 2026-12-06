import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Contact – Halo Studio",
  description:
    "Get in touch with Halo Studio for project inquiries and general questions.",
};

export default function ContactPage() {
  return (
    <section className="pt-10 md:pt-16 pb-20 md:pb-28">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">
        <SectionHeading
          title={["Contact", "us"]}
          description="A curated collection of projects crafted with strategy, clarity, and purpose."
        />

        <Reveal delay={0.15} className="mt-16">
          <p className="uppercase text-sm tracking-wide font-semibold text-muted mb-8">
            Start Here
          </p>
        </Reveal>

        <div className="grid md:grid-cols-2 gap-10">
          <Reveal delay={0.2}>
            <div>
              <p className="font-black uppercase text-xl tracking-tight text-accent">
                hello@halostudio.co
              </p>
              <p className="text-muted mt-1">
                For project inquiries and general questions
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.25}>
            <div>
              <p className="font-black uppercase text-xl tracking-tight">
                +1 (415) 555-0189
              </p>
              <p className="text-muted mt-1">
                Available monday to friday, 10am – 6pm (pst)
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.3} className="mt-10">
          <p className="uppercase text-sm font-semibold mb-2">Address</p>
          <p className="text-muted">
            1234 market st, ste 500, san francisco, ca 94103, usa
          </p>
        </Reveal>

        <Reveal delay={0.3} className="mt-16 border-t border-line pt-14">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
