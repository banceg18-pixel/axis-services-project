import { Check } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { PrimaryButton, SecondaryButton } from "@/components/cta";
import { plans } from "@/lib/data/pricing";
import { cn } from "@/lib/utils";

export function PricingTiers() {
  return (
    <RevealGroup className="grid gap-6 lg:grid-cols-3 items-start">
      {plans.map((plan) => (
        <RevealItem key={plan.name}>
          <div
            className={cn(
              "relative flex h-full flex-col rounded-3xl border p-7",
              plan.popular
                ? "border-transparent bg-white shadow-xl ring-1 ring-black/5"
                : "border-border bg-white",
            )}
          >
            {plan.popular ? (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--ink)] px-3 py-1 text-[0.72rem] font-medium text-white">
                Le plus choisi
              </div>
            ) : null}
            <h3 className="text-[1.15rem] font-medium text-[var(--ink)]">{plan.name}</h3>
            <p className="mt-2 text-[0.9rem] leading-relaxed text-muted-foreground">
              {plan.description}
            </p>
            <div className="mt-6 flex items-end gap-1">
              <span className="text-[2.4rem] font-semibold leading-none text-[var(--ink)]">
                {plan.price}
              </span>
              {plan.priceNote ? (
                <span className="pb-1 text-[0.9rem] text-muted-foreground">{plan.priceNote}</span>
              ) : null}
            </div>
            <ul className="mt-6 flex flex-col gap-3">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-center gap-2.5 text-[0.9rem] text-[var(--ink)]/85">
                  <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-8 pt-2">
              {plan.popular ? (
                <PrimaryButton href="/contact" className="w-full justify-center">
                  {plan.cta}
                </PrimaryButton>
              ) : (
                <SecondaryButton href="/contact" className="w-full justify-center">
                  {plan.cta}
                </SecondaryButton>
              )}
            </div>
          </div>
        </RevealItem>
      ))}
    </RevealGroup>
  );
}
