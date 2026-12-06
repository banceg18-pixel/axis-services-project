import { formatEuro } from "@/lib/format";

export function PriceTag({
  price,
  originalPrice,
  size = "base",
}: {
  price: number;
  originalPrice?: number;
  size?: "base" | "lg";
}) {
  const isSale = originalPrice && originalPrice > price;
  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span
        className={
          size === "lg"
            ? "text-3xl font-extrabold sm:text-4xl"
            : "text-lg font-extrabold"
        }
        style={{ color: isSale ? "var(--color-brand-red)" : "var(--foreground)" }}
      >
        {formatEuro(price)} €<sup className="ml-0.5 text-xs font-bold">*</sup>
      </span>
      {isSale && (
        <span className="text-sm text-navy-700/60 line-through">
          {formatEuro(originalPrice)} €<sup className="text-[10px]">**</sup>
        </span>
      )}
    </div>
  );
}
