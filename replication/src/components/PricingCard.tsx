import Button from "./Button";
import Reveal from "./Reveal";
import type { pricingPlans as plansType } from "@/data/content";

type Plan = (typeof plansType)[number];

export default function PricingCard({
  plan,
  delay = 0,
}: {
  plan: Plan;
  delay?: number;
}) {
  const dark = plan.featured;
  return (
    <Reveal delay={delay} className="flex-1">
      <div
        className={`h-full rounded-[10px] p-8 md:p-10 flex flex-col ${
          dark ? "bg-black text-white" : "bg-mist text-ink"
        }`}
      >
        <h3 className="font-black uppercase text-2xl tracking-tight">
          {plan.name}
        </h3>
        <p className={`mt-4 ${dark ? "text-white/60" : "text-muted"}`}>
          {plan.description}
        </p>
        <div className="mt-8 flex items-baseline gap-2">
          <span className="text-5xl font-black tracking-tight">
            {plan.price}
          </span>
          <span className={dark ? "text-white/50" : "text-muted"}>
            {plan.period}
          </span>
        </div>
        <ul className="mt-8 space-y-3 flex-1">
          {plan.features.map((feature) => (
            <li
              key={feature}
              className={`flex items-start gap-2 ${
                dark ? "text-white/80" : "text-ink/80"
              }`}
            >
              <span className="mt-1">•</span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <Button
          href="/contact"
          className={`mt-10 w-full ${
            dark ? "bg-accent-soft text-accent hover:bg-white" : ""
          }`}
          variant={dark ? undefined : "primary"}
        >
          Get started
        </Button>
      </div>
    </Reveal>
  );
}
