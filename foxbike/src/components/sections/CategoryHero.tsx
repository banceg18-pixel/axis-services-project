import Link from "next/link";
import { Home } from "lucide-react";
import type { NavCategory } from "@/lib/types";

const themeClasses: Record<string, string> = {
  "e-bike": "from-violet-800 to-fuchsia-500",
  "mountain-bike": "from-amber-800 to-yellow-400",
  "road-gravel-bike": "from-teal-900 to-cyan-400",
  trekking: "from-sky-800 to-blue-400",
  kids: "from-pink-600 to-orange-400",
  accessories: "from-slate-800 to-slate-500",
  sale: "from-red-800 to-red-500",
};

export function CategoryHero({ category }: { category: NavCategory }) {
  const gradient = themeClasses[category.slug] ?? "from-teal-900 to-cyan-400";

  return (
    <section className="relative overflow-hidden">
      <div
        className={`skew-diagonal absolute inset-0 bg-gradient-to-br ${gradient}`}
        style={{ height: "min(70%, 420px)" }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-[1600px] px-4 pb-16 pt-[132px] sm:px-8 sm:pt-[140px]">
        <nav className="mb-6 flex items-center gap-2 text-sm text-white/90">
          <Link href="/" aria-label="Home">
            <Home className="h-4 w-4" />
          </Link>
          <span>/</span>
          <span className="font-semibold">{category.label}</span>
        </nav>
        <h1 className="heading-condensed text-outline-shadow text-[13vw] italic leading-[0.85] text-white sm:text-[8vw] md:text-[6vw] lg:text-[5vw]">
          {category.label.toUpperCase()}
        </h1>
        <p className="mt-6 max-w-xl text-sm text-white/90 sm:text-base">{category.tagline}</p>
      </div>
    </section>
  );
}
