import Link from "next/link";
import type { Pret } from "@/lib/types";
import { ProductIcon, ArrowUpRight } from "@/components/ui/icons";

export function ProductCard({ pret, featured = false }: { pret: Pret; featured?: boolean }) {
  return (
    <Link
      href={`/prets/${pret.slug}`}
      className={`group flex h-full flex-col rounded-3xl border border-ink/5 bg-white p-7 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-brand/30 hover:shadow-soft ${
        featured ? "md:p-9" : ""
      }`}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand group-hover:text-white">
        <ProductIcon name={pret.icon} className="h-7 w-7" />
      </span>
      <h3 className={`mt-6 font-display font-semibold text-ink ${featured ? "text-[26px]" : "text-[21px]"}`}>
        {pret.title}
      </h3>
      <p className="mt-2 text-[15px] font-medium text-brand-700">{pret.tagline}</p>
      <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink/65">{pret.excerpt}</p>
      <div className="mt-6 flex items-center justify-between">
        <span className="rounded-full bg-mint px-3 py-1 text-[13px] font-medium text-ink/70">{pret.amountRange}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-ink transition-colors group-hover:bg-brand group-hover:text-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
