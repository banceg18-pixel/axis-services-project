import { Ticker } from "@/components/animations/Ticker";
import { Pop } from "@/components/animations/Pop";
import { STATS } from "@/data/home";

export function Stats({ className = "" }: { className?: string }) {
  return (
    <section className={className}>
      <div className="container-x">
        <Pop>
          <div className="grid gap-8 rounded-[2rem] bg-ink px-8 py-12 text-white sm:grid-cols-3 md:px-14">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <Ticker
                  value={s.value}
                  suffix={s.suffix}
                  className="font-display text-[44px] font-bold leading-none text-brand md:text-[56px]"
                />
                <p className="mt-3 text-[15px] text-white/60">{s.label}</p>
              </div>
            ))}
          </div>
        </Pop>
      </div>
    </section>
  );
}
