import Link from "next/link";
import { Phone, MapPin, Mail } from "lucide-react";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "@/components/ui/SocialIcons";
import { stores } from "@/data/brands";

const serviceLinks = [
  { label: "Shipping information", href: "/shipping" },
  { label: "Leasing", href: "/leasing" },
  { label: "Withdrawal form", href: "/withdrawal" },
  { label: "Warranty Claim", href: "/warranty" },
  { label: "Delete account", href: "/account/delete" },
];

const helpLinks = [
  { label: "Bike assembly videos", href: "/assembly-videos" },
  { label: "Bikefinder", href: "/bikefinder" },
  { label: "FAQ", href: "/faq" },
  { label: "Information for Swiss", href: "/info-swiss" },
  { label: "Information in French", href: "/info-french" },
];

const legalLinks = [
  { label: "About us", href: "/about" },
  { label: "Cancellation policy", href: "/cancellation" },
  { label: "Payment options", href: "/payment-options" },
  { label: "Best Price Guarantee", href: "/best-price-guarantee" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Imprint", href: "/imprint" },
  { label: "Cookie settings", href: "/cookie-settings" },
  { label: "Battery Disposal", href: "/battery-disposal" },
];

const paymentMethods = [
  "Visa",
  "Mastercard",
  "PayPal",
  "Amazon Pay",
  "TARGOBANK",
  "Bank transfer",
  "Cash on delivery",
  "Payment in store",
  "Leasing",
];

export function Footer() {
  return (
    <footer className="bg-navy-900 text-neutral-300">
      <div className="mx-auto max-w-[1600px] px-6 py-14 sm:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-white">
              #wirhabendeinbike
            </p>
            <div className="mt-4 flex items-center gap-3">
              {[FacebookIcon, InstagramIcon, YoutubeIcon].map((Icon, i) => (
                <span
                  key={i}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-800 text-neutral-300"
                >
                  <Icon className="h-4 w-4" />
                </span>
              ))}
            </div>
            <div className="mt-6 flex items-start gap-2 text-white">
              <Phone className="mt-1 h-4 w-4 shrink-0" />
              <div>
                <p className="text-lg font-bold">089 125 01 01 01</p>
                <p className="text-xs text-neutral-400">
                  Mon. - Fri. 10:00 - 12:00
                  <br />
                  14:00 - 17:00
                </p>
              </div>
            </div>
          </div>

          <FooterColumn title="Service" links={serviceLinks} />
          <FooterColumn title="Help" links={helpLinks} />
          <FooterColumn title="Legal" links={legalLinks} />
        </div>

        <div className="mt-12">
          <p className="mb-4 text-xs uppercase tracking-wide text-neutral-400">Payment options</p>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg bg-navy-700 sm:grid-cols-3 lg:grid-cols-5">
            {paymentMethods.map((method) => (
              <div
                key={method}
                className="flex min-h-[64px] items-center justify-center bg-neutral-100 px-3 text-center text-xs font-semibold text-navy-900"
              >
                {method}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-navy-700 pt-6 text-sm sm:flex-row sm:items-center">
          <p>© Foxbike GmbH</p>
        </div>

        <div className="mt-8 space-y-2 text-xs leading-relaxed text-neutral-400">
          <p>
            * All prices include VAT but do not include delivery costs{" "}
            <Link href="/shipping" className="text-neutral-300 underline">
              Shipping Costs
            </Link>
          </p>
          <p>** This is the non-binding price recommendation of the manufacturer.</p>
          <p>
            *** Valid for deliveries to Germany. Delivery times to other countries:{" "}
            <Link href="/shipping" className="text-neutral-300 underline">
              Table of Shipping costs
            </Link>
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 border-t border-navy-700 pt-10 text-sm sm:grid-cols-2 lg:grid-cols-5">
          {stores.map((store) => (
            <div key={store.name}>
              <p className="text-xs font-bold uppercase tracking-wide text-white">
                {store.name}
              </p>
              <p className="mt-2 flex items-start gap-2 text-neutral-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {store.street}
                  <br />
                  {store.zip} {store.city}
                </span>
              </p>
              <p className="mt-2 flex items-center gap-2 text-neutral-400">
                <Mail className="h-4 w-4 shrink-0" />
                {store.email}
              </p>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <p className="mb-4 text-xs font-bold uppercase tracking-wide text-white">{title}</p>
      <ul className="space-y-3 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="transition-colors hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
