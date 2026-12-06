import Link from "next/link";
import Image from "next/image";
import type { Expertise } from "@/lib/types";
import { ArrowUpRight } from "@/components/ui/icons";

export function ExpertiseCard({
  item,
  cta = "En savoir plus",
}: {
  item: Expertise;
  cta?: string;
}) {
  const href = `/solutions/${item.slug}`;
  return (
    <Link
      href={href}
      className="group flex flex-col border border-ice-2 bg-white transition-colors hover:border-navy/20"
    >
      <div className="relative aspect-[16/11] overflow-hidden">
        <Image
          src={item.image}
          alt={item.title}
          fill
          sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
      </div>
      <div className="flex flex-1 flex-col p-7">
        <h3 className="text-[22px] font-medium leading-snug text-navy">{item.title}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-navy/70">{item.excerpt}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-blue-brand">
          {cta}
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
