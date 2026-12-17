"use client";

import { useEffect, useMemo, useState } from "react";

type Position = [number, number];
type VillageGeometry =
  | { type: "Polygon"; coordinates: Position[][] }
  | { type: "MultiPolygon"; coordinates: Position[][][] };
type VillageFeature = {
  type: "Feature";
  properties: { VILLCODE: string; COUNTYNAME: string; TOWNNAME: string; VILLNAME: string };
  geometry: VillageGeometry;
};
type ProjectedVillage = VillageFeature & { path: string; bounds: Bounds };
type Bounds = { minX: number; minY: number; maxX: number; maxY: number };
const earthRadius = 6378137;

function project([longitude, latitude]: Position): Position {
  const safeLatitude = Math.max(-85, Math.min(85, latitude));
  const x = (longitude * Math.PI * earthRadius) / 180;
  const y = -earthRadius * Math.log(Math.tan(Math.PI / 4 + (safeLatitude * Math.PI) / 360));
  return [x, y];
}

function projectVillage(feature: VillageFeature): ProjectedVillage {
  const rings = feature.geometry.type === "Polygon"
    ? feature.geometry.coordinates
    : feature.geometry.coordinates.flat();
  const bounds: Bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  const path = rings.map((ring) => ring.map((position, index) => {
    const [x, y] = project(position);
    bounds.minX = Math.min(bounds.minX, x);
    bounds.maxX = Math.max(bounds.maxX, x);
    bounds.minY = Math.min(bounds.minY, y);
    bounds.maxY = Math.max(bounds.maxY, y);
    return `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z").join(" ");
  return { ...feature, path, bounds };
}

function mergeBounds(features: ProjectedVillage[]): Bounds {
  return features.reduce((bounds, feature) => ({
    minX: Math.min(bounds.minX, feature.bounds.minX),
    minY: Math.min(bounds.minY, feature.bounds.minY),
    maxX: Math.max(bounds.maxX, feature.bounds.maxX),
    maxY: Math.max(bounds.maxY, feature.bounds.maxY),
  }), { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
}

export function TaipeiVillageBoundaryMap() {
  const [villages, setVillages] = useState<ProjectedVillage[]>([]);
  const [district, setDistrict] = useState("全部行政區");
  const [selectedCode, setSelectedCode] = useState("");
  const [mapError, setMapError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function loadBoundaries() {
      try {
        const response = await fetch("/taipei-villages.geojson.gz");
        if (!response.ok) throw new Error("村里界線圖層載入失敗");
        const compressed = await response.arrayBuffer();
        const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
        const collection = await new Response(stream).json() as { features: VillageFeature[] };
        const projected = collection.features.map(projectVillage);
        if (!cancelled) setVillages(projected);
      } catch {
        if (!cancelled) setMapError("村里界線暫時無法載入，請稍後重新整理。");
      }
    }
    void loadBoundaries();
    return () => { cancelled = true; };
  }, []);

  const districts = useMemo(() => [...new Set(villages.map((village) => village.properties.TOWNNAME))].sort((a, b) => a.localeCompare(b, "zh-TW")), [villages]);
  const visibleVillages = useMemo(() => district === "全部行政區" ? villages : villages.filter((village) => village.properties.TOWNNAME === district), [district, villages]);
  const selectedVillage = villages.find((village) => village.properties.VILLCODE === selectedCode);
  const mapBounds = mergeBounds(visibleVillages);
  const padX = Number.isFinite(mapBounds.minX) ? Math.max((mapBounds.maxX - mapBounds.minX) * 0.045, 180) : 1;
  const padY = Number.isFinite(mapBounds.minY) ? Math.max((mapBounds.maxY - mapBounds.minY) * 0.045, 180) : 1;
  const viewBox = Number.isFinite(mapBounds.minX)
    ? `${mapBounds.minX - padX} ${mapBounds.minY - padY} ${mapBounds.maxX - mapBounds.minX + padX * 2} ${mapBounds.maxY - mapBounds.minY + padY * 2}`
    : "0 0 1 1";

  function chooseVillage(village: ProjectedVillage) {
    setSelectedCode(village.properties.VILLCODE);
    setDistrict(village.properties.TOWNNAME);
  }

  return <div className="village-boundary-widget">
    <div className="village-map-controls">
      <label>行政區
        <select value={district} onChange={(event) => { setDistrict(event.target.value); setSelectedCode(""); }}>
          <option>全部行政區</option>
          {districts.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label>定位村里
        <select value={selectedCode} onChange={(event) => {
          const village = villages.find((item) => item.properties.VILLCODE === event.target.value);
          if (village) chooseVillage(village);
        }}>
          <option value="">選擇村里以標示位置</option>
          {visibleVillages.map((village) => <option key={village.properties.VILLCODE} value={village.properties.VILLCODE}>{village.properties.TOWNNAME}・{village.properties.VILLNAME}</option>)}
        </select>
      </label>
    </div>
    <div className="dashboard-map village-boundary-map" style={{ background: "#f2f5ec" }} role="img" aria-label="臺北市實際村里界線圖，可用滑鼠點選村里或從選單定位">
      {villages.length > 0 && <svg className="village-boundary-svg" viewBox={viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        {visibleVillages.map((village) => <path
          key={village.properties.VILLCODE}
          d={village.path}
          className={selectedCode === village.properties.VILLCODE ? "village-boundary selected" : "village-boundary"}
          style={selectedCode === village.properties.VILLCODE
            ? { fill: "#e5a948", stroke: "#243f31", strokeWidth: 2, opacity: 1 }
            : { fill: "#fff5b5", stroke: "#777361", strokeWidth: 0.65, opacity: 1 }}
          onClick={() => chooseVillage(village)}
        ><title>{village.properties.TOWNNAME}・{village.properties.VILLNAME}</title></path>)}
      </svg>}
      {villages.length === 0 && !mapError && <span className="village-map-message">正在載入臺北市村里界線…</span>}
      {mapError && <span className="village-map-message" role="status">{mapError}</span>}
    </div>
    <div className="village-map-caption" aria-live="polite">
      <span>{selectedVillage ? `定位範圍：${selectedVillage.properties.TOWNNAME}・${selectedVillage.properties.VILLNAME}` : district === "全部行政區" ? "臺北市全區村里界線" : `${district}村里界線`}</span>
      <small>圖資：使用者提供之 ArcGIS 臺北市村里圖層</small>
    </div>
  </div>;
}
