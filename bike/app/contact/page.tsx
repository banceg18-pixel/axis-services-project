import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { Reveal } from "@/components/animations/Reveal";
import { ContactForm } from "@/components/contact/ContactForm";
import { Cta } from "@/components/sections/Cta";
import { contactPage, brand } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with FoxBike — we're here to help you find the perfect ride.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow={contactPage.eyebrow} title={contactPage.title} subtitle={contactPage.subtitle} />

      <section className="bg-paper py-16 lg:py-20">
        <div className="container-px grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          {/* Contact info */}
          <Reveal>
            <div>
              <h2 className="text-2xl font-medium text-ink">Let&rsquo;s talk</h2>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">
                Questions about a cycle, availability, or support? Send us a message and the
                FoxBike team will get back to you.
              </p>
              <dl className="mt-8 space-y-4 text-sm">
                <div>
                  <dt className="text-muted">Email</dt>
                  <dd>
                    <a href={`mailto:${brand.email}`} className="font-medium text-ink hover:text-accent-dark">
                      {brand.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Phone</dt>
                  <dd>
                    <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="font-medium text-ink hover:text-accent-dark">
                      {brand.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Location</dt>
                  <dd className="font-medium text-ink">{brand.location}</dd>
                </div>
              </dl>
            </div>
          </Reveal>

          {/* Form */}
          <Reveal delay={0.1}>
            <div className="rounded-card bg-white p-6 shadow-sm sm:p-8">
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </section>

      <Cta />
    </>
  );
}
