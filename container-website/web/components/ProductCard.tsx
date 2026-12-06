import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import { Button } from "@/components/ui";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  const onQuote = !product.price;
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface-raised shadow-sm transition-shadow duration-200 hover:shadow-md">
      <Link href={product.href} className="relative block aspect-[3/2] overflow-hidden bg-surface-sunken">
        {product.image && (
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, (max-width:1280px) 33vw, 25vw"
          />
        )}
        {product.badge && (
          <span className="t-caption absolute left-2.5 top-2.5 rounded-sm bg-primary px-2 py-0.5 font-semibold text-on-primary">
            {product.badge}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link href={product.href} className="block">
          <h3 className="line-clamp-2 font-display text-[18px] font-semibold uppercase leading-[1.15] text-ink transition-colors group-hover:text-link">{product.name}</h3>
        </Link>
        <div className="mt-auto space-y-3 border-t border-line pt-3">
          <div>
            {onQuote ? (
              <div className="font-display text-[20px] font-bold leading-6 text-ink">Sur devis</div>
            ) : (
              <div className="flex items-baseline gap-2">
                <span className="tnum font-display text-[22px] font-bold leading-6 text-ink">{product.price}</span>
                {product.regularPrice && (
                  <span className="tnum t-caption text-ink-muted line-through">{product.regularPrice}</span>
                )}
              </div>
            )}
            <div className="t-caption text-ink-muted">{onQuote ? "Prix ferme sous 24 h" : "Prix HT"}</div>
          </div>
          {onQuote ? (
            <Button href="/contact" size="sm" variant="secondary" block>
              Demander un devis
            </Button>
          ) : (
            <AddToCartButton product={product} size="sm" block />
          )}
        </div>
      </div>
    </div>
  );
}
