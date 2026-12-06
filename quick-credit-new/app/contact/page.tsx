import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";
import { Reveal } from "@/components/animations/Reveal";
import { PhoneIcon, MailIcon, PinIcon, SocialIcon } from "@/components/ui/icons";
import { CONTACT, SOCIALS } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez QuickConfort pour échanger sur votre projet de financement immobilier. Étude gratuite et sans engagement.",
};

const infoItems = [
  { icon: PinIcon, label: "Adresse", value: CONTACT.address, href: undefined },
  { icon: PhoneIcon, label: "Téléphone", value: CONTACT.phone, href: CONTACT.phoneHref },
  { icon: MailIcon, label: "E-mail", value: CONTACT.email, href: CONTACT.emailHref },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Parlons de votre projet"
        subtitle="Nous sommes là pour vous écouter, étudier votre situation et vous proposer un financement clair et adapté, sans engagement."
      />
      <section className="bg-white">
        <div className="container-x pb-20 md:pb-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-16">
            {/* Infos */}
            <Reveal className="lg:col-span-5">
              <div className="space-y-8">
                {infoItems.map(({ icon: Icon, label, value, href }) => (
                  <div key={label} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-ice text-blue-brand">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-medium uppercase tracking-wide text-navy/50">
                        {label}
                      </p>
                      {href ? (
                        <a href={href} className="mt-1 block text-[17px] text-navy transition-colors hover:text-blue-brand">
                          {value}
                        </a>
                      ) : (
                        <p className="mt-1 text-[17px] text-navy">{value}</p>
                      )}
                    </div>
                  </div>
                ))}

                <div>
                  <p className="text-sm font-medium uppercase tracking-wide text-navy/50">
                    Réseaux
                  </p>
                  <div className="mt-3 flex gap-3">
                    {SOCIALS.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className="flex h-10 w-10 items-center justify-center border border-ice-2 text-navy/70 transition-colors hover:bg-navy hover:text-white"
                      >
                        <SocialIcon name={s.icon} className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Formulaire */}
            <Reveal className="lg:col-span-7" delay={0.1}>
              <div className="border border-ice-2 bg-white p-7 md:p-10">
                <ContactForm />
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
