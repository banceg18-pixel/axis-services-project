"use client";

import { m } from "framer-motion";
import type { CSSProperties, MouseEventHandler } from "react";
import { cn } from "@/lib/cn";
import { spring } from "@/lib/motion";
import { Brackets } from "./Brackets";
import { DashedBorder } from "./DashedBorder";

export type ButtonVariant = "primary" | "secondary" | "ghost";
/** desktop: 18/32 · small & phone: 14/20 · large: 12/32 */
export type ButtonSize = "desktop" | "small" | "phone" | "large";

type ButtonProps = {
  href: string;
  children: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  newTab?: boolean;
  className?: string;
  style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

const padding: Record<ButtonSize, string> = {
  desktop: "px-8 py-[18px]",
  small: "px-5 py-3.5",
  phone: "px-5 py-3.5",
  large: "px-8 py-3",
};

const bg: Record<ButtonVariant, { rest: string; hover: string }> = {
  primary: { rest: "rgb(7, 10, 17)", hover: "rgba(25, 25, 27, 0.9)" },
  secondary: { rest: "rgb(255, 255, 255)", hover: "rgb(248, 249, 250)" },
  // Bare label, no frame: used next to the main CTA in the header.
  ghost: { rest: "rgba(255, 255, 255, 0)", hover: "rgb(240, 240, 240)" },
};

/**
 * Call-to-action link. On hover: background shifts, the label rolls up to a
 * duplicate copy and (secondary) corner brackets snap in while the dashed
 * border speeds up.
 */
export function Button({ href, children, variant = "primary", size = "desktop", newTab, className, style, onClick }: ButtonProps) {
  const isPrimary = variant === "primary";
  const isSecondary = variant === "secondary";
  return (
    <m.a
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      onClick={onClick}
      initial="rest"
      animate="rest"
      whileHover="hover"
      variants={{ rest: { backgroundColor: bg[variant].rest }, hover: { backgroundColor: bg[variant].hover } }}
      transition={spring.button}
      className={cn(
        "group/button relative flex cursor-pointer items-center justify-center overflow-hidden no-underline",
        padding[size],
        className,
      )}
      style={style}
    >
      {/* Corner brackets (visible on secondary buttons only) */}
      <m.span
        className="pointer-events-none absolute inset-0 z-[1]"
        variants={{
          rest: { opacity: 0, scale: 1.1 },
          hover: { opacity: isSecondary ? 1 : 0, scale: 1 },
        }}
        transition={spring.button}
      >
        <Brackets size="m" tone="grey" />
      </m.span>

      {/* Rolling label: two stacked copies inside a 20px window */}
      <span className="relative flex h-5 flex-col items-center overflow-hidden">
        <m.span
          className="flex flex-col items-center"
          variants={{ rest: { y: 0 }, hover: { y: -19.2 } }}
          transition={spring.button}
        >
          <span className={cn("type-button whitespace-pre", isPrimary ? "text-white" : "text-ink")}>{children}</span>
          <span aria-hidden className={cn("type-button whitespace-pre", isPrimary ? "text-white" : "text-ink")}>
            {children}
          </span>
        </m.span>
      </span>

      {/* Animated dashed outline (secondary only) */}
      {isSecondary && (
        <DashedBorder
          color="#e1e1e1"
          dash={5}
          gap={5}
          width={1}
          speed={2}
          className="z-0 [--dash-speed:2s] group-hover/button:[--dash-speed:0.5s]"
        />
      )}
    </m.a>
  );
}
