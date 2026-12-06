import { useCurrentFrame } from "remotion";
import { locationsDefaults } from "../content";
import { Stage } from "../kit/Stage";
import { C, F, enter, fadeUp, sec } from "../kit/theme";
import { Label, Title } from "../kit/ui";
import { WorldMap } from "../kit/WorldMap";

// Video 4 — Locations (12 s): the available cities light up on the map, by
// waves from west to east (never everything at once); the counter follows.
// The list comes from the catalog at render time (scripts/render-all.mjs).

export type LocationsProps = typeof locationsDefaults;
export const LOCATIONS_DURATION = sec(12);

export function Locations(props: LocationsProps) {
  const frame = useCurrentFrame();
  // West to east, one city every 0.25 s from 1.5 s.
  const order = props.cities.map((c, i) => ({ i, lng: c.lng })).sort((a, b) => a.lng - b.lng);
  const rank = new Map(order.map((o, r) => [o.i, r]));
  const litAt = (i: number) => sec(1.5) + sec(0.25) * (rank.get(i) ?? 0);
  const count = props.cities.filter((_, i) => frame >= litAt(i) + sec(0.3)).length;
  const pulse = (frame % 75) / 75;

  return (
    <Stage headline={props.headline}>
      <div style={{ position: "absolute", left: 100, top: 80, ...fadeUp(enter(frame, 0), 30) }}>
        <Label>Localisations</Label>
        <Title size={46} style={{ marginTop: 12 }}>
          {props.headline}
        </Title>
      </div>
      <div style={{ position: "absolute", left: 100, top: 210, width: 1400, height: 620, ...fadeUp(enter(frame, sec(0.3), sec(1.3)), 50) }}>
        <WorldMap width={1400} height={620} cities={props.cities} lit={(i) => enter(frame, litAt(i), sec(0.6))} pulse={pulse} />
      </div>
      <div style={{ position: "absolute", right: 100, top: 96, textAlign: "right", ...fadeUp(enter(frame, sec(0.8)), 20) }}>
        <div style={{ fontSize: 88, fontWeight: 300, letterSpacing: "-0.04em", lineHeight: 1, color: C.ink, fontVariantNumeric: "tabular-nums" }}>{count}</div>
        <div style={{ fontFamily: F.mono, fontSize: 16, letterSpacing: "0.06em", textTransform: "uppercase", color: C.subtle, marginTop: 8 }}>{props.countLabel}</div>
      </div>
    </Stage>
  );
}
