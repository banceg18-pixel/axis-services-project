import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** 4-step progress indicator shown next to each bento card title. */
export function SquareDetails({ filled }: { filled: 1 | 2 | 3 | 4 }) {
  return (
    <div aria-hidden className="relative z-[1] flex h-[7px] w-[34px] shrink-0 items-center justify-center gap-0.5 overflow-clip">
      {[1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className={cn(
            "relative h-full w-px flex-1",
            i <= filled ? "bg-navy" : "after:absolute after:inset-0 after:border after:border-line after:content-['']",
          )}
        />
      ))}
    </div>
  );
}

type CardHeadingProps = {
  index: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  className?: string;
  descriptionClassName?: string;
};

/** Title row (title + square indicator) and description of a bento card. */
export function CardHeading({ index, title, description, className, descriptionClassName }: CardHeadingProps) {
  return (
    <div className={cn("flex w-full flex-col items-center gap-2 overflow-hidden", className)}>
      <div className="flex w-full items-center justify-center gap-2.5">
        <h3 className="type-lead w-px flex-1 text-left break-words whitespace-pre-wrap text-navy">{title}</h3>
        <SquareDetails filled={index} />
      </div>
      <p className={cn("type-body w-full text-left break-words whitespace-pre-wrap text-navy-80", descriptionClassName)}>
        {description}
      </p>
    </div>
  );
}

type BentoCardProps = {
  children: ReactNode;
  className?: string;
  /** Card background (#f7f7f7 by default). */
  tone?: "surface" | "surface-2";
};

/** Bento card shell: 25px padding, 1px inner hairline border, clipped content. */
export function BentoCard({ children, className, tone = "surface" }: BentoCardProps) {
  return (
    <article
      className={cn(
        "relative flex h-full w-full flex-col items-center justify-center gap-2.5 overflow-hidden p-[25px]",
        "after:pointer-events-none after:absolute after:inset-0 after:border after:border-solid after:content-['']",
        tone === "surface" ? "bg-surface after:border-line" : "bg-surface-2 after:border-line-soft",
        className,
      )}
    >
      {children}
    </article>
  );
}
