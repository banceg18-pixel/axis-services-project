"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/components/ui";

export default function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const imgs = images.filter(Boolean);
  const [active, setActive] = useState(0);
  if (imgs.length === 0) return null;
  const current = imgs[Math.min(active, imgs.length - 1)];

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-line bg-surface-sunken shadow-md">
        <Image
          key={current}
          src={current}
          alt={alt}
          fill
          priority
          className="object-cover"
          sizes="(max-width:1024px) 100vw, 50vw"
        />
      </div>

      {imgs.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {imgs.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Voir l'image ${i + 1}`}
              aria-current={i === active}
              className={cn(
                "relative aspect-square overflow-hidden rounded-sm border bg-surface-sunken transition-colors",
                i === active ? "border-primary ring-2 ring-primary/30" : "border-line hover:border-ink-muted"
              )}
            >
              <Image src={src} alt="" fill className="object-cover" sizes="120px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
