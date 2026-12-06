import type { ComponentType } from "react";
import { Composition } from "remotion";
import { behindDefaults, configuratorDefaults, guideMobileDefaults, guideWindowsDefaults, heroDefaults, locationsDefaults, processDefaults, spaceDefaults } from "./content";
import { FPS } from "./kit/theme";
import { Behind, BEHIND_DURATION } from "./videos/Behind";
import { Configurator, CONFIGURATOR_DURATION } from "./videos/Configurator";
import { GuideMobile } from "./videos/GuideMobile";
import { GUIDE_DURATION, GuideWindows } from "./videos/GuideWindows";
import { Hero, HERO_DURATION } from "./videos/Hero";
import { Locations, LOCATIONS_DURATION } from "./videos/Locations";
import { Process, PROCESS_DURATION } from "./videos/Process";
import { Space, SPACE_DURATION } from "./videos/Space";

// One composition per video, in landscape (site, 1920 × 1080) and vertical
// (social networks, 1080 × 1920). Render with: npm run render:all.

type Video<P extends Record<string, unknown>> = { id: string; component: ComponentType<P>; duration: number; props: P };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const VIDEOS: Array<Video<any>> = [
  { id: "hero", component: Hero, duration: HERO_DURATION, props: heroDefaults },
  { id: "process", component: Process, duration: PROCESS_DURATION, props: processDefaults },
  { id: "configurator", component: Configurator, duration: CONFIGURATOR_DURATION, props: configuratorDefaults },
  { id: "locations", component: Locations, duration: LOCATIONS_DURATION, props: locationsDefaults },
  { id: "guide-windows", component: GuideWindows, duration: GUIDE_DURATION, props: guideWindowsDefaults },
  { id: "guide-mobile", component: GuideMobile, duration: GUIDE_DURATION, props: guideMobileDefaults },
  { id: "space", component: Space, duration: SPACE_DURATION, props: spaceDefaults },
  { id: "behind", component: Behind, duration: BEHIND_DURATION, props: behindDefaults },
];

export function Root() {
  return (
    <>
      {VIDEOS.flatMap((v) => [
        <Composition key={v.id} id={v.id} component={v.component} durationInFrames={v.duration} fps={FPS} width={1920} height={1080} defaultProps={v.props} />,
        <Composition key={`${v.id}-vertical`} id={`${v.id}-vertical`} component={v.component} durationInFrames={v.duration} fps={FPS} width={1080} height={1920} defaultProps={v.props} />,
      ])}
    </>
  );
}
