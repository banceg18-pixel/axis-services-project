import Link from "next/link";
import InlineSvg from "./InlineSvg";

interface Service {
  label: string;
  href: string;
  slug: "kopen" | "verkopen" | "veilen";
  icon: "buy" | "sell" | "auction";
}

const ALL_SERVICES: Service[] = [
  { label: "Acheter", href: "/acheter/", slug: "kopen", icon: "buy" },
  { label: "Vendre", href: "/vendre/", slug: "verkopen", icon: "sell" },
  { label: "Enchères", href: "/vente-aux-encheres/", slug: "veilen", icon: "auction" },
];

export default function ServicesBand({
  heading,
  services = ALL_SERVICES,
  sectionClassName = "padding gwk-blauw",
  dienstenClassName = "diensten diensten--inline gwk-blauw",
}: {
  heading: React.ReactNode;
  services?: Service[];
  sectionClassName?: string;
  dienstenClassName?: string;
}) {
  return (
    <section className={sectionClassName}>
      <div className="container">
        <div className="row">
          <div className="col-12">{heading}</div>
          <div className="col-12">
            <div className={dienstenClassName}>
              {services.map((s) => (
                <Link key={s.slug} href={s.href} className={`dienst dienst--${s.slug}`}>
                  <InlineSvg publicPath={`/icons/services/service-${s.icon}.svg`} />
                  <span>{s.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
