"use client";
// Registry of interaction mounts. Each module attaches behaviour to the static markup rendered from
// src/generated/pages (found by data-framer-name / class), following docs/audit/composants.md.
import { NavigationMount } from "./navigation";
import { ControlsMount } from "./controls";
import { SelectorsMount } from "./selectors";
import { MotionMount } from "./motion-widgets";

export default function Interactions({ route }: { route: string }) {
  return (
    <>
      <NavigationMount route={route} />
      <ControlsMount route={route} />
      <SelectorsMount route={route} />
      <MotionMount route={route} />
    </>
  );
}
