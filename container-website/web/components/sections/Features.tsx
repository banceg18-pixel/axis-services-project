"use client";

import { useState } from "react";
import Image from "next/image";
import { Container, cn } from "@/components/ui";
import type { Feature } from "@/lib/types";

export default function Features({ features }: { features: Feature[] }) {
  const [active, setActive] = useState(0);

  return (
    <section className="bg-surface-raised py-14 md:py-20">
      <Container>
        <h2 className="t-h2 text-ink">Nos atouts</h2>
        <div className="mt-10 flex flex-col gap-4 lg:h-[460px] lg:flex-row">
          {features.map((f, i) => {
            const on = active === i;
            return (
              <button
                key={f.index}
                type="button"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                aria-pressed={on}
                className={cn(
                  "group relative flex min-h-[340px] flex-col overflow-hidden rounded-md border text-left shadow-sm transition-all duration-500 ease-out lg:min-h-0",
                  on ? "border-primary shadow-md lg:flex-[2.4]" : "border-line lg:flex-[1]"
                )}
              >
                <div className={cn("relative overflow-hidden bg-surface-sunken transition-all duration-500", on ? "h-44 lg:h-[55%]" : "h-28 lg:h-[38%]")}>
                  <Image
                    src={f.image}
                    alt=""
                    fill
                    aria-hidden
                    className="object-cover"
                    sizes="(max-width:1024px) 100vw, 40vw"
                  />
                </div>
                <div className="flex flex-1 flex-col bg-surface-raised p-6">
                  <span className="t-code text-primary">{f.index}</span>
                  <h3 className="t-h3 mt-2 text-ink">{f.title}</h3>
                  <p
                    className={cn(
                      "t-body-sm mt-2 text-ink-muted transition-all duration-500",
                      on ? "lg:opacity-100" : "lg:opacity-0"
                    )}
                  >
                    {f.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
