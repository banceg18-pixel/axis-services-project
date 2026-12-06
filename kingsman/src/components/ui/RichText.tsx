import { Fragment } from "react";

/**
 * Renders the content rich-text convention: "\n" = line break,
 * "*words*" = accent span (see src/content/types.ts).
 */
export function RichText({ text, lineClassName }: { text: string; lineClassName?: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          <span className={lineClassName} style={{ display: "block" }}>
            {line.split(/(\*[^*]+\*)/g).map((part, j) =>
              part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
                <span key={j} className="accent">
                  {part.slice(1, -1)}
                </span>
              ) : (
                <Fragment key={j}>{part}</Fragment>
              ),
            )}
          </span>
        </Fragment>
      ))}
    </>
  );
}

/** Plain-text version (aria-labels, metadata). */
export function plainText(text: string) {
  return text.replace(/\*/g, "").replace(/\n/g, " ");
}
