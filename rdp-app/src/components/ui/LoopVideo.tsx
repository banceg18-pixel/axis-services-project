"use client";

import { useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Silent looping motion design video (docs/RDPFLEX_SPEC.md §10).
 * - The poster is an optimized image (Next.js: AVIF/WebP at the right width)
 *   under the video, so it is what loads first and what the browser paints.
 * - The video is only downloaded near the screen, plays muted and inline,
 *   pauses off screen. Above the fold it waits 2.5 s after the page load (the
 *   hero card is still finishing its entrance): the poster, which is the
 *   video's first frame, carries the first paint and the switch is invisible,
 *   and the video never competes with the page's own resources.
 * - With reduced motion: the poster alone.
 * Files: public/videos/<name>.mp4 (H.264) and .jpg (rendered by apps/videos).
 */
export function LoopVideo({
  name,
  label,
  className,
  priority = false,
  sizes = "(min-width: 1200px) 1100px, 100vw",
}: {
  name: string;
  /** What the video shows, for screen readers. */
  label: string;
  className?: string;
  /** Above the fold: the poster is preloaded, the video follows the page load. */
  priority?: boolean;
  sizes?: string;
}) {
  const reduced = useReducedMotion();
  const container = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [pageLoaded, setPageLoaded] = useState(!priority);

  useEffect(() => {
    if (pageLoaded) return;
    let timer = 0;
    const ready = () => {
      timer = window.setTimeout(() => setPageLoaded(true), 2500);
    };
    if (document.readyState === "complete") ready();
    else window.addEventListener("load", ready, { once: true });
    return () => {
      window.removeEventListener("load", ready);
      window.clearTimeout(timer);
    };
  }, [pageLoaded]);

  useEffect(() => {
    const el = container.current;
    if (!el || reduced) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (entry.isIntersecting) void video.current?.play().catch(() => undefined);
        else video.current?.pause();
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduced]);

  const load = near && pageLoaded && !reduced;
  const [loaded, setLoaded] = useState(false);
  if (load && !loaded) setLoaded(true);

  useEffect(() => {
    if (!loaded || !video.current) return;
    video.current.load();
    void video.current.play().catch(() => undefined);
  }, [loaded]);

  return (
    <div ref={container} className={cn("relative aspect-video w-full overflow-hidden bg-canvas", className)}>
      <Image src={`/videos/${name}.jpg`} alt={reduced ? label : ""} fill sizes={sizes} preload={priority} fetchPriority={priority ? "high" : undefined} className="object-cover" />
      {!reduced && (
        <video
          ref={video}
          className="absolute inset-0 size-full object-cover"
          muted
          loop
          playsInline
          autoPlay
          preload="none"
          aria-label={label}
          disablePictureInPicture
          disableRemotePlayback
        >
          {loaded && <source src={`/videos/${name}.mp4`} type="video/mp4" />}
        </video>
      )}
    </div>
  );
}
