import { useTranslations } from "next-intl";
import { BentoCard, CardHeading } from "./BentoCard";

type Cube = {
  left: string;
  top?: number;
  bottom?: number;
  /** 119 for the 102×111 cube, 120 when stretched to 109×120. */
  height: 119 | 120;
  dashed?: boolean;
};

/** Lower stack (4 cubes) — box 239×176 centred near the bottom of the visual. */
const bottomStack: Cube[] = [
  { left: "51%", top: 0, height: 119 },
  { left: "75%", bottom: 28, height: 119 },
  { left: "26%", bottom: 28, height: 120 },
  { left: "51%", bottom: -1, height: 119 },
];

/** Upper stack (3 cubes + the floating dashed cube). */
const topStack: Cube[] = [
  { left: "50%", bottom: 58, height: 120 },
  { left: "75%", bottom: 29, height: 120 },
  { left: "25%", bottom: 30, height: 119 },
];

function CubeImage({ cube }: { cube: Cube }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cube.dashed ? "/images/vectors/cube-dashed.svg" : "/images/vectors/cube.svg"}
      alt=""
      aria-hidden
      className="absolute w-[109px] -translate-x-1/2 object-contain"
      style={{ left: cube.left, top: cube.top, bottom: cube.bottom, height: cube.height }}
    />
  );
}

/** "Modular Architecture" — isometric cube stack with a floating dashed module. */
export function ModularArchitectureCard() {
  const t = useTranslations("features");
  const c = { index: 1 as const, title: t("modular.title"), description: t("modular.description") };
  return (
    <BentoCard className="cursor-default">
      <div
        aria-hidden
        className="absolute inset-px z-[1] overflow-clip"
        style={{
          background:
            "linear-gradient(180deg, rgba(153, 238, 255, 0) 80%, rgba(253, 255, 255, 0.97) 116%, rgb(255, 255, 255) 147%)",
        }}
      />
      <div className="flex h-px w-full flex-1 flex-col items-center justify-center gap-2.5">
        <CardHeading index={c.index} title={c.title} description={c.description} />
        <div className="relative h-px w-full flex-1" aria-hidden>
          <div className="absolute top-[calc(95.582%-88px)] left-[calc(49.246%-119.5px)] h-[176px] w-[239px] overflow-clip">
            {bottomStack.map((cube, i) => (
              <CubeImage key={i} cube={cube} />
            ))}
          </div>
          <div className="absolute bottom-[-6px] left-[calc(49.749%-116px)] h-[255px] w-[232px] overflow-clip">
            {topStack.map((cube, i) => (
              <CubeImage key={i} cube={cube} />
            ))}
            {/* Floating module: 10 px up and down, 1 s each way (`.float-y`, globals.css). */}
            <div className="float-y absolute bottom-10 left-1/2 h-[120px] w-[109px] -translate-x-1/2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/vectors/cube-dashed.svg" alt="" className="h-full w-full object-contain" />
            </div>
          </div>
        </div>
      </div>
    </BentoCard>
  );
}
