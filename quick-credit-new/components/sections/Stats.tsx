import { CountUp } from "@/components/animations/CountUp";
import { STATS } from "@/data/home";

export function Stats({ className = "" }: { className?: string }) {
  return (
    <div className={`grid grid-cols-1 gap-y-8 sm:grid-cols-3 ${className}`}>
      {STATS.map((s, i) => (
        <div
          key={s.label}
          className={`px-2 sm:px-6 ${
            i > 0 ? "sm:border-l sm:border-navy/10" : ""
          }`}
        >
          <CountUp
            value={s.value}
            suffix={s.suffix}
            className="font-geist text-[44px] font-normal leading-none text-navy md:text-[52px]"
          />
          <p className="mt-3 text-[15px] text-navy/60">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
