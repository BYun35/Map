"use client";

import { useEffect, useMemo, useState } from "react";
import type { DemoCase } from "@/lib/demo-data";

type Point = [number, number];
type Geometry = { type: "Polygon"; coordinates: Point[][] } | { type: "MultiPolygon"; coordinates: Point[][][] };
type Feature = { properties: { area: string; center: Point }; geometry: Geometry };
type Collection = { features: Feature[] };
const colors = { red: "#ef766b", yellow: "#eab34e", green: "#52c79b", gray: "#94a3b8" };
const longitudeScale = Math.cos(25 * Math.PI / 180);

export default function TaipeiAreaMap({ cases, areas }: { cases: DemoCase[]; areas: string[] }) {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/taipei-village-boundaries.geojson", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error(); return response.json() as Promise<Collection>; })
      .then((data) => setFeatures(data.features))
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  const drawing = useMemo(() => {
    const polygons = (feature: Feature) => feature.geometry.type === "Polygon" ? [feature.geometry.coordinates] : feature.geometry.coordinates;
    const focused = features.filter((feature) => areas.includes(feature.properties.area));
    const extent = focused.length ? focused : features;
    const points = extent.flatMap((feature) => polygons(feature).flat(2));
    if (!points.length) return null;
    const bounds = points.reduce((b, [x, y]) => ({
      minX: Math.min(b.minX, x * longitudeScale), maxX: Math.max(b.maxX, x * longitudeScale),
      minY: Math.min(b.minY, -y), maxY: Math.max(b.maxY, -y),
    }), { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity });
    const { minX, maxX, minY, maxY } = bounds;
    const scale = Math.min(440 / Math.max(maxX - minX, .0001), 280 / Math.max(maxY - minY, .0001));
    const project = ([x, y]: Point): Point => [260 + (x * longitudeScale - (minX + maxX) / 2) * scale, 180 + (-y - (minY + maxY) / 2) * scale];
    const shapes = features.map((feature) => ({
      area: feature.properties.area,
      center: project(feature.properties.center),
      path: polygons(feature).flatMap((polygon) => polygon.map((ring) => ring.map((point, index) => {
        const [x, y] = project(point);
        return `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
      }).join("") + "Z")).join(""),
    }));
    return shapes;
  }, [features, areas]);
  if (!drawing) return <span className="map-loading">{failed ? "里界圖資載入失敗" : "正在載入里界圖資…"}</span>;
  return <svg className="taipei-boundary-map" viewBox="0 0 520 360" aria-label="臺北市里界與示範個案分布" role="img">
    {drawing.map((shape) => <path key={shape.area} d={shape.path} className={areas.includes(shape.area) ? "boundary-shape highlighted" : "boundary-shape"} fillRule="evenodd" />)}
    {drawing.filter((shape) => areas.includes(shape.area)).map((shape) => {
      const members = cases.filter((item) => item.area === shape.area);
      const status = (["red", "yellow", "green", "gray"] as const).find((key) => members.some((item) => item.status === key));
      return <g key={shape.area} transform={`translate(${shape.center[0]},${shape.center[1]})`}>
        <title>{shape.area}・{members.length} 筆示範資料</title>
        <circle r="8" fill={status ? colors[status] : "#94a3b8"} stroke="#fff" strokeWidth="2" />
        <text x="0" y="-14" textAnchor="middle">{shape.area.replace("臺北市", "")}</text>
      </g>;
    })}
  </svg>;
}
