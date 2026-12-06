import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@/components/ui";

export interface Crumb {
  label: string;
  href: string;
}

// Dark photo banner used at the top of inner pages.
export default function PageHeader({
  title,
  subtitle,
  image = "/images/cta-bg.jpg",
  children,
}: {
  title: string;
  subtitle?: string;
  breadcrumb?: Crumb[];
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="ct-on-dark relative overflow-hidden bg-surface-brand text-on-brand">
      <Image src={image} alt="" fill priority className="object-cover" sizes="100vw" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/95 via-[#121212]/85 to-[#121212]/55" aria-hidden />
      <Container className="relative py-14 md:py-20">
        <h1 className="t-display-lg max-w-3xl text-white">{title}</h1>
        {subtitle && <p className="t-lead mt-4 max-w-2xl text-white/80">{subtitle}</p>}
        {children}
      </Container>
    </section>
  );
}
