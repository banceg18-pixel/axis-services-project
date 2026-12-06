"use client";

import { useState } from "react";
import type { ProductImage } from "@/server/types";

/**
 * Product photo viewer. The strip renders the 125 px thumbnails and the main
 * frame the 1000 px master, mirroring the source shop's MagicZoom gallery —
 * feeding the thumbnail to the main frame is what made product photos blurry.
 */
export default function ProductGallery({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const [index, setIndex] = useState(0);
  // Hover zoom: the point under the cursor (in %), or null when not zooming.
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  const track = (event: React.MouseEvent<HTMLDivElement>) => {
    // Touch screens emulate mouse events on tap; zoom only where hover really exists.
    if (!window.matchMedia("(hover: hover)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    setZoom({
      x: Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100)),
      y: Math.min(100, Math.max(0, ((event.clientY - box.top) / box.height) * 100)),
    });
  };

  const safeImages = Array.isArray(images) ? images : [];
  if (safeImages.length === 0) {
    return <div className="product-gallery__main" aria-hidden="true" />;
  }

  const active = safeImages[Math.min(index, safeImages.length - 1)] || safeImages[0];

  return (
    <div className={`product-gallery${images.length > 1 ? "" : " product-gallery--single"}`}>
      {images.length > 1 ? (
        <ul className="product-gallery__thumbs">
          {images.map((image, i) => (
            <li key={image.id}>
              <button
                type="button"
                aria-pressed={i === index}
                aria-label={`Image ${i + 1} sur ${images.length}`}
                onClick={() => {
                  setIndex(i);
                  setZoom(null);
                }}
              >
                <picture>
                  {image.thumbWebp ? <source srcSet={image.thumbWebp} type="image/webp" /> : null}
                  <img src={image.thumb} alt="" loading="lazy" width={125} height={125} />
                </picture>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div
        className="product-gallery__main"
        data-zoomed={zoom ? "true" : "false"}
        onMouseEnter={track}
        onMouseMove={track}
        onMouseLeave={() => setZoom(null)}
      >
        <picture>
          {active.webp ? <source srcSet={active.webp} type="image/webp" /> : null}
          <img
            src={active.src}
            alt={active.alt ?? name}
            width={1000}
            height={1000}
            /* The cover is above the fold on every product page. */
            fetchPriority="high"
            style={
              zoom
                ? { transform: "scale(2.4)", transformOrigin: `${zoom.x}% ${zoom.y}%` }
                : undefined
            }
            draggable={false}
          />
        </picture>
      </div>
    </div>
  );
}
