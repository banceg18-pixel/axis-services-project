import Link from 'next/link';
import Reveal from '@/components/ui/Reveal';
import BackToTop from '@/components/layout/BackToTop';
import FooterMark from '@/components/layout/FooterMark';
import { getContent } from '@/content';
import { SocialLinks } from '@/components/ui/SocialIcon';
import { site } from '@/data/site';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';

const linkClass = 'text-[15px] text-white/85 transition-colors duration-300 hover:text-white tb:text-[17px]';
const titleClass = 'text-[13px] text-grey-light tb:text-[15px]';

function Plane() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M21 3 3 10.5l7 2.5m11-10-8 18-3-8m11-10L10 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Closes every page, exactly the screen tall on every device — the navbar
 * steps aside as it arrives (<Navbar>), and below 768px the links pack
 * tighter so it all fits a phone; the company name shrinks to the room
 * left. On the black: an invitation to write
 * (the contact email once set, the contact page until then) with its
 * underline filling green on hover, then the pages, the phones once filled
 * in, the days and hours the team is reachable, and round LinkedIn / X /
 * Instagram icons (links once their URLs are set in `data/site.ts`).
 * Below, a light panel carries the company name as big as the logo can go,
 * over the copyright line, the legal notice and privacy policy links, and a
 * way back to the top.
 */
export default function Footer({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const f = t.footer;
  const write = site.email
    ? { label: site.email, href: `mailto:${site.email}` }
    : { label: f.write, href: `${href(lang, '/contact')}#message` };
  const columns = [
    {
      title: f.exploreTitle,
      links: [
        ...t.nav.map((item) => ({ label: item.label, href: href(lang, item.path), external: false })),
        { label: f.faq, href: `${href(lang, '/')}#faq`, external: false },
      ],
    },
    { title: f.contactTitle, links: site.phones.map((p) => ({ label: p, href: `tel:${p.replace(/[^\d+]/g, '')}`, external: true })) },
  ].filter((column) => column.links.length > 0);

  return (
    <footer data-footer className="flex h-[var(--screen-h)] min-h-fit flex-col">
      <div className="section grid gap-6 pb-[clamp(18px,3vh,48px)] pt-[clamp(24px,4vh,64px)] tb:gap-10 dk:grid-cols-[1fr_auto] dk:gap-20">
        <Reveal y={24}>
          <p className={titleClass}>{f.label}</p>
          <Link href={write.href} className="group mt-2 block w-fit max-w-full tb:mt-4">
            <span className="flex items-center gap-4 tb:gap-5">
              <span className="font-display text-[clamp(30px,9vw,40px)] font-medium leading-none tracking-[-0.04em] text-white [overflow-wrap:anywhere] tb:text-[clamp(34px,4.4vw,68px)]">
                {write.label}
              </span>
              <span className="grid h-[clamp(44px,4vw,60px)] w-[clamp(44px,4vw,60px)] shrink-0 place-items-center rounded-full bg-green text-jet transition-transform duration-500 ease-strata group-hover:rotate-[15deg] group-hover:scale-110">
                <Plane />
              </span>
            </span>
            <span className="relative mt-3 block h-px w-full overflow-hidden bg-white/15 tb:mt-5">
              <span className="absolute inset-0 origin-right scale-x-0 bg-green transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:origin-left group-hover:scale-x-100" />
            </span>
          </Link>
        </Reveal>

        {/* phones: the links across the width, then hours and networks side by side */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-5 tb:flex tb:flex-wrap tb:gap-x-24 tb:gap-y-10">
          {columns.map((column, i) => (
            <Reveal key={column.title} y={24} delay={0.1 + i * 0.08} className="col-span-2">
              <p className={titleClass}>{column.title}</p>
              <ul className="mt-2 grid grid-cols-3 gap-x-4 gap-y-1 tb:mt-4 tb:grid-flow-col tb:grid-cols-none tb:grid-rows-3 tb:gap-x-12 tb:gap-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a href={link.href} target={link.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={linkClass}>
                        <span className="nav-underline">{link.label}</span>
                      </a>
                    ) : (
                      <Link href={link.href} className={linkClass}>
                        <span className="nav-underline">{link.label}</span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}

          <Reveal y={24} delay={0.1 + columns.length * 0.08}>
            <p className={titleClass}>{t.site.availability.title}</p>
            <p className="mt-2 text-[15px] leading-[1.5] text-white/85 tb:mt-4 tb:text-[17px] tb:leading-[1.6]">
              {t.site.availability.days}
              <br />
              <span className="inline-block first-letter:uppercase">{t.site.availability.time}</span>
            </p>
          </Reveal>

          <Reveal y={24} delay={0.18 + columns.length * 0.08}>
            <p className={titleClass}>{f.socialTitle}</p>
            <SocialLinks tight className="mt-2 tb:mt-4" />
          </Reveal>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 px-3 pb-3">
        <div className="flex w-full flex-col overflow-hidden rounded-[clamp(14px,1.5vw,22px)] bg-[#ECEAE4]">
          <div className="footer-mark-box flex min-h-[56px] flex-1 items-center justify-center px-[clamp(16px,4vw,72px)] pt-[clamp(12px,2.5vh,32px)] dk:items-end">
            <FooterMark />
          </div>
          {/* legal links on the left, the way back up in the middle, the
              copyright in the right corner — stacked and centred on phones */}
          <div className="flex flex-col items-center gap-2.5 px-[max(16px,calc(var(--gutter)-12px))] pb-[clamp(12px,2.6vh,26px)] pt-[clamp(10px,2.2vh,24px)] text-center text-[13px] text-jet/60 tb:grid tb:grid-cols-[1fr_auto_1fr] tb:gap-6 tb:text-left tb:text-[15px]">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 tb:justify-start">
              {[
                { label: f.legalNotice, path: '/legal' },
                { label: f.privacy, path: '/privacy' },
              ].map((link) => (
                <Link key={link.path} href={href(lang, link.path)} className="transition-colors duration-300 hover:text-jet">
                  <span className="nav-underline">{link.label}</span>
                </Link>
              ))}
            </div>
            <BackToTop label={f.backToTop} className="order-first tb:order-none" />
            <p className="tb:justify-self-end tb:text-right">
              © {new Date().getFullYear()} {t.site.name}. {f.rights}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
