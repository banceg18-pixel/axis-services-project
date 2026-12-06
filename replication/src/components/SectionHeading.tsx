import type { ReactNode } from "react";
import Reveal from "./Reveal";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string | string[];
  description?: string;
  action?: ReactNode;
  dark?: boolean;
  titleClassName?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  dark = false,
  titleClassName = "",
}: SectionHeadingProps) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
      <Reveal>
        <div>
          {eyebrow && (
            <p
              className={`uppercase text-sm tracking-wide font-semibold mb-3 ${
                dark ? "text-white/60" : "text-muted"
              }`}
            >
              {eyebrow}
            </p>
          )}
          <h2
            className={`font-black uppercase leading-[0.92] tracking-tight text-[13vw] sm:text-[9vw] lg:text-[5.6vw] xl:text-[84px] ${titleClassName}`}
          >
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
        </div>
      </Reveal>
      {(description || action) && (
        <Reveal delay={0.1} className="max-w-sm lg:text-right shrink-0">
          {description && (
            <p className={dark ? "text-white/60" : "text-muted"}>
              {description}
            </p>
          )}
          {action && <div className="mt-5 inline-flex">{action}</div>}
        </Reveal>
      )}
    </div>
  );
}
