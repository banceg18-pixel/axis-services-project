import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { brand, footer } from "@/data/site";

/**
 * Site footer, reproduced from the reference: brand blurb + socials, link
 * columns, contact info, a large "FOX BIKE" wordmark, and a bottom bar.
 * Social links are placeholders pending real FoxBike accounts (documented
 * in docs/reference-audit/interactions.md).
 */
export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="container-px pt-16 pb-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-4 text-sm leading-relaxed text-white/60">
              {footer.tagline}
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel={s.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-accent hover:text-ink"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {footer.columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h4 className="text-base font-medium text-white">{col.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/60 transition-colors hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Contact info */}
          <div>
            <h4 className="text-base font-medium text-white">Contact info</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li>
                <a href={`mailto:${brand.email}`} className="flex items-center gap-2.5 transition-colors hover:text-accent">
                  <IconMail /> {brand.email}
                </a>
              </li>
              <li>
                <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 transition-colors hover:text-accent">
                  <IconPhone /> {brand.phone}
                </a>
              </li>
              <li>
                <a href={brand.mapHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 transition-colors hover:text-accent">
                  <IconPin /> {brand.location}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Big wordmark */}
        <div className="mt-12 overflow-hidden">
          <div className="display-wordmark select-none text-center text-[clamp(3.5rem,15vw,12rem)]">
            {footer.bigText}
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-white/50 sm:flex-row">
          <p>
            {footer.copyright} <span className="mx-1 text-white/25">•</span> {footer.credit}
          </p>
          <p>Premium cycles crafted for every rider</p>
        </div>
      </div>
    </footer>
  );
}

const socials = [
  { label: "Email FoxBike", href: `mailto:${brand.email}`, icon: <IconMail /> },
  { label: "FoxBike on LinkedIn", href: "https://www.linkedin.com", icon: <IconLinkedIn /> },
  { label: "FoxBike on X", href: "https://x.com", icon: <IconX /> },
  { label: "FoxBike on Instagram", href: "https://www.instagram.com", icon: <IconInstagram /> },
];

function IconMail() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
function IconPhone() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2Z" />
    </svg>
  );
}
function IconPin() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function IconLinkedIn() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M6.94 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM3.5 8.5h3V21h-3V8.5Zm5 0h2.9v1.7h.04c.4-.76 1.4-1.56 2.86-1.56 3.06 0 3.7 2 3.7 4.6V21h-3v-5.5c0-1.3 0-3-1.84-3s-2.12 1.43-2.12 2.9V21h-3V8.5Z" />
    </svg>
  );
}
function IconX() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M18.9 2H22l-7 8 8.2 12H17l-5-7.3L6.2 22H3l7.5-8.6L2.5 2h6.9l4.6 6.7L18.9 2Zm-1.1 18h1.7L7.3 3.8H5.5L17.8 20Z" />
    </svg>
  );
}
function IconInstagram() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
