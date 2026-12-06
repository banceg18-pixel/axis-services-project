import Image from "next/image";
import Link from "next/link";
import type { ContactInfo } from "@/lib/types";

const ICONS: Record<string, string> = {
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 11a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  id: "M3 5h18v14H3zM7 9h4M7 13h6M15 9h2v4h-2z",
  tax: "M4 4h16v16H4zM8 15l8-6M9 9.5h.01M15 14.5h.01",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L7.6 9.8a16 16 0 0 0 6 6l1.4-1.1a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z",
  mail: "M4 4h16v16H4zM4 6l8 6 8-6",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2",
};

// Company identity card: brand panel + one tile per legal / contact fact.
export default function CompanyInfo({ contact }: { contact: ContactInfo }) {
  const tiles = [
    { icon: "pin", label: "Siège social", value: contact.address },
    { icon: "id", label: "SIREN", value: contact.siren },
    { icon: "tax", label: "TVA intracommunautaire", value: contact.vat },
    { icon: "phone", label: "Téléphone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
    { icon: "mail", label: "E-mail", value: contact.email, href: `mailto:${contact.email}` },
    { icon: "clock", label: "Horaires", value: contact.hours },
  ];
  return (
    <div className="grid overflow-hidden rounded-md border border-line bg-surface-raised shadow-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="ct-on-dark relative flex flex-col justify-between gap-8 overflow-hidden bg-surface-brand p-7 text-on-brand md:p-8">
        <div className="ct-corrugated pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
        <div className="relative">
          <Image src="/images/logo-simontransit.png" alt={contact.company} width={864} height={128} className="h-7 w-auto" />
          <p className="t-body mt-6 text-white/80">{contact.legalForm}</p>
          <p className="t-body-sm mt-2 text-white/60">Vente et location de conteneurs maritimes et de stockage — France métropolitaine.</p>
        </div>
        <Link href="/mentions-legales" className="t-label relative text-white hover:underline">
          Mentions légales →
        </Link>
      </div>
      <dl className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="flex gap-3 bg-surface-raised p-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden>
                <path d={ICONS[t.icon]} />
              </svg>
            </span>
            <div className="min-w-0">
              <dt className="t-caption text-ink-muted">{t.label}</dt>
              <dd className="t-body-sm mt-0.5 break-words font-medium text-ink">
                {t.href ? (
                  <a href={t.href} className="hover:text-link">{t.value}</a>
                ) : (
                  t.value
                )}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
