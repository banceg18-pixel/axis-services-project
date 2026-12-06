import { cn } from "@/lib/utils";
import { Reveal } from "@/components/reveal";

export function Eyebrow(props: {
  children: React.ReactNode;
  className?: string;
}) {
  // Eyebrow "badges" are intentionally not rendered (removed per design
  // request). Kept as a no-op so existing call sites and the `eyebrow`
  // prop API across sections continue to type-check.
  void props;
  return null;
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center mx-auto max-w-2xl" : "items-start text-left max-w-xl",
        className,
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className="fuse-h2 text-balance">{title}</h2>
      {lead ? <p className="fuse-lead text-pretty">{lead}</p> : null}
    </Reveal>
  );
}

export function Section({
  children,
  className,
  containerClassName,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("py-16 md:py-24", className)}>
      <div className={cn("fuse-container", containerClassName)}>{children}</div>
    </section>
  );
}
