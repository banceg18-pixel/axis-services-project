import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

type MaskImageProps = {
  src: string;
  color: string;
  width: number | string;
  height?: number | string;
  aspect?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

/** Monochrome vector rendered as a CSS mask filled with `color`. */
export function MaskImage({ src, color, width, height, aspect, label, className, style }: MaskImageProps) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("shrink-0", className)}
      style={{
        width,
        height,
        aspectRatio: aspect,
        backgroundColor: color,
        mask: `url("${src}")`,
        WebkitMask: `url("${src}")`,
        ...style,
      }}
    />
  );
}
