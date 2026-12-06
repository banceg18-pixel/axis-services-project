import Image from "next/image";
import Link from "next/link";
import type { ContactInfo, FooterColumn } from "@/lib/types";
import { Container } from "@/components/ui";

export default function Footer({
  siteName,
  tagline,
  columns,
  contact,
  legal,
}: {
  siteName: string;
  tagline: string;
  columns: FooterColumn[];
  contact: ContactInfo;
  legal: string;
}) {
  const wordmark = siteName.replace(/\s+/g, "");
  return (
    <footer className="relative overflow-hidden bg-surface-inverse text-ink-inverse">
      <Container className="relative z-10 pb-24 pt-14 md:pb-32 md:pt-16">
        {/* Link columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-10">
          {columns.map((col) => (
            <div key={col.title}>
              <h3 className="t-h4 text-ink-inverse">{col.title}</h3>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="t-body-sm text-ink-inverse-muted transition-colors hover:text-accent"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="t-h4 text-ink-inverse">Contact</h3>
            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={`mailto:${contact.email}`}
                  className="t-body-sm text-ink-inverse-muted transition-colors hover:text-accent"
                >
                  {contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className="t-body-sm text-ink-inverse-muted transition-colors hover:text-accent"
                >
                  {contact.phone}
                </a>
              </li>
              <li className="t-body-sm text-ink-inverse-muted">{contact.address}</li>
              <li className="t-body-sm text-ink-inverse-muted">{contact.hours}</li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="my-10 border-t border-white/10" />

        {/* Bottom row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <Image src="/images/logo-simontransit.png" alt={siteName} width={864} height={128} className="h-8 w-auto" />
            <p className="t-body-sm mt-4 text-ink-inverse-muted">{tagline}</p>
          </div>
          <div className="md:text-right">
            <p className="t-caption text-ink-inverse-muted">
              SIREN {contact.siren} · TVA {contact.vat}
            </p>
            <p className="t-caption mt-1 text-ink-inverse-muted">{legal}</p>
          </div>
        </div>
      </Container>

      {/* Oversized wordmark watermark */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex select-none justify-center overflow-hidden"
        aria-hidden
      >
        <span className="ct-wordmark translate-y-[0.16em] whitespace-nowrap text-[20vw] leading-[0.8] text-white/[0.05]">
          {wordmark}
        </span>
      </div>
    </footer>
  );
}
