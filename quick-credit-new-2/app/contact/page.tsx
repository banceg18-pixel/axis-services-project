import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";
import { Pop } from "@/components/animations/Pop";
import { PhoneIcon, MailIcon, PinIcon, SocialIcon } from "@/components/ui/icons";
import { CONTACT, SOCIALS } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question sur votre crédit conso ? L'équipe QuickConso vous répond rapidement.",
};

const infos = [
  { icon: PinIcon, label: "Adresse", value: CONTACT.address, href: undefined },
  { icon: PhoneIcon, label: "Téléphone", value: CONTACT.phone, href: CONTACT.phoneHref },
  { icon: MailIcon, label: "E-mail", value: CONTACT.email, href: CONTACT.emailHref },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="On vous répond rapidement"
        subtitle="Une question, un doute, un projet ? Écrivez-nous, notre équipe est là pour vous aider."
      />
      <section className="bg-white">
        <div className="container-x py-16 md:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-16">
            <Pop className="lg:col-span-5">
              <div className="space-y-6">
                {infos.map(({ icon: Icon, label, value, href }) => (
                  <div key={label} className="flex gap-4 rounded-2xl bg-mint p-5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-card">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-medium uppercase tracking-wide text-ink/45">{label}</p>
                      {href ? (
                        <a href={href} className="mt-1 block text-[17px] text-ink transition-colors hover:text-brand-700">{value}</a>
                      ) : (
                        <p className="mt-1 text-[17px] text-ink">{value}</p>
                      )}
                    </div>
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  {SOCIALS.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-mint text-ink/70 transition-colors hover:bg-brand hover:text-white">
                      <SocialIcon name={s.icon} className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </Pop>
            <Pop className="lg:col-span-7" delay={0.1}>
              <div className="rounded-[2rem] border border-ink/5 bg-white p-7 shadow-card md:p-10">
                <ContactForm />
              </div>
            </Pop>
          </div>
        </div>
      </section>
    </>
  );
}
