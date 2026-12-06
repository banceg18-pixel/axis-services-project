import { geoEqualEarth, geoGraticule10, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";
import { useMemo } from "react";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import land110 from "world-atlas/land-110m.json";
import { C, F } from "./theme";

// World map (Natural Earth land, public domain, via world-atlas): land
// tinted with the site's periwinkle and outlined, so the continents read
// clearly on the light canvas; hairline graticule, square city markers.
const LAND_FILL = "#e3e3f7"; // periwinkle #7a7aeb at ~18 % on the canvas
const LAND_STROKE = "#b4b4ee"; // periwinkle at ~45 %
const GRATICULE = "#e8e8ee";

export type City = { name: string; lat: number; lng: number };

type Land = Feature<Polygon | MultiPolygon> | FeatureCollection<Polygon | MultiPolygon>;

export function useProjection(width: number, height: number) {
  return useMemo(() => {
    const topology = land110 as unknown as Topology<{ land: GeometryCollection }>;
    const shapes = feature(topology, topology.objects.land) as Land;
    const projection = geoEqualEarth().fitExtent(
      [
        [0, 0],
        [width, height],
      ],
      { type: "Sphere" },
    );
    const path = geoPath(projection);
    return { projection, landPath: path(shapes) ?? "", graticulePath: path(geoGraticule10()) ?? "" };
  }, [width, height]);
}

export function WorldMap({
  width,
  height,
  cities,
  lit,
  pulse = 0,
  showLabels = true,
}: {
  width: number;
  height: number;
  cities: City[];
  /** 0 → 1 per city: how lit its marker is. */
  lit: (index: number) => number;
  /** Ambient pulse 0 → 1, looping. */
  pulse?: number;
  showLabels?: boolean;
}) {
  const { projection, landPath, graticulePath } = useProjection(width, height);
  // Labels: greedy placement in list order (most important first); a label
  // too close to one already placed is dropped, the marker stays.
  const labelled = new Set<number>();
  const placed: Array<[number, number]> = [];
  cities.forEach((city, i) => {
    const point = projection([city.lng, city.lat]);
    if (!point) return;
    if (placed.every(([x, y]) => Math.abs(x - point[0]) > 110 || Math.abs(y - point[1]) > 26)) {
      placed.push([point[0], point[1]]);
      labelled.add(i);
    }
  });
  return (
    <svg width={width} height={height} style={{ position: "absolute", overflow: "visible" }}>
      <path d={graticulePath} fill="none" stroke={GRATICULE} strokeWidth={1} />
      <path d={landPath} fill={LAND_FILL} stroke={LAND_STROKE} strokeWidth={1.2} strokeLinejoin="round" />
      {cities.map((city, i) => {
        const point = projection([city.lng, city.lat]);
        if (!point) return null;
        const [x, y] = point;
        const l = lit(i);
        const ring = 10 + pulse * 18;
        return (
          <g key={city.name} opacity={0.25 + 0.75 * l}>
            {l > 0.5 && <rect x={x - ring / 2} y={y - ring / 2} width={ring} height={ring} fill="none" stroke={C.periwinkle} strokeWidth={1.2} opacity={(1 - pulse) * l} />}
            <rect x={x - 5} y={y - 5} width={10} height={10} fill={l > 0.5 ? C.periwinkle : C.subtle} />
            {showLabels && labelled.has(i) && l > 0.05 && (
              <text x={x + 10} y={y - 9} fontFamily={F.sans} fontSize={15} fill={C.ink} opacity={l}>
                {city.name}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
