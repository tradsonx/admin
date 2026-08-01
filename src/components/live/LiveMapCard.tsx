"use client";
import React, { useMemo } from "react";
import Badge from "@/components/ui/badge/Badge";
import { Rider } from "@/context/DataContext";
import { PaperPlaneIcon } from "@/icons";
import OSMMap from "./OSMMap";

// Real Accra lat/lng anchors for our zones. We keep riders' existing lat/lng
// (which are already in ~5.55-5.75N / -0.2-0.1E) but nudge them toward these
// anchors deterministically so they cluster realistically around the city.
const ZONE_CENTERS: Record<string, [number, number]> = {
  "Accra Central": [5.555, -0.205],
  Osu: [5.562, -0.175],
  "East Legon": [5.640, -0.168],
  Tema: [5.670, -0.020],
  Spintex: [5.632, -0.080],
  Cantonments: [5.580, -0.170],
  Dzorwulu: [5.618, -0.198],
  Labone: [5.570, -0.173],
};

const zoneColor = (s: Rider["status"]) =>
  s === "On Delivery" ? "#465FFF" : s === "Available" ? "#22C55E" : s === "Break" ? "#F59E0B" : "#9CA3AF";

const LiveMapCard: React.FC<{ riders: Rider[]; fullWidth?: boolean }> = ({ riders, fullWidth = false }) => {
  const active = riders.filter((r) => r.status === "On Delivery");
  const available = riders.filter((r) => r.status === "Available");

  const markers = useMemo(() => {
    return riders
      .filter((r) => r.status !== "Offline")
      .slice(0, 30)
      .map((r, i) => {
        // Start with rider's base lat/lng; nudge toward their zone center so they sit on real roads
        const anchor = ZONE_CENTERS[r.zone] || [5.60, -0.15];
        const jitter = (id: string) => {
          let h = 0;
          for (let c = 0; c < id.length; c++) h = (h * 31 + id.charCodeAt(c)) >>> 0;
          return ((h % 1000) / 1000 - 0.5) * 0.02; // ~±1km
        };
        const lat = anchor[0] + (r.lat - 5.65) * 0.4 + jitter(r.id);
        const lng = anchor[1] + (r.lng + 0.1) * 0.5 + jitter(r.id + "x");
        return {
          id: r.id,
          lat,
          lng,
          color: zoneColor(r.status),
          pulsing: r.status === "On Delivery",
          label: r.name.split(" ")[0],
        };
      });
  }, [riders]);

  // Zone label markers (rendered as static labels via extra marker array with no dot)
  const zoneLabels = useMemo(() => {
    return Object.entries(ZONE_CENTERS).map(([name, [lat, lng]]) => ({
      id: `z-${name}`,
      lat,
      lng,
      color: "transparent",
      label: name,
    }));
  }, []);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90 flex items-center gap-2">
            <PaperPlaneIcon className="text-brand-500" />
            Live Fleet Map
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-success-500"></span>
            </span>
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Real-time rider positions across Greater Accra · OpenStreetMap
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge color="info" size="sm">{active.length} on delivery</Badge>
          <Badge color="success" size="sm">{available.length} available</Badge>
        </div>
      </div>

      <div className="relative">
        <OSMMap
          center={[5.603, -0.187]} // Greater Accra centroid
          zoom={12}
          height={fullWidth ? 520 : 340}
          markers={markers}
        />

        {/* Zone labels overlay (separate from pin markers; plain text centered at zone coords) */}
        <div className="pointer-events-none absolute inset-0">
          {zoneLabels.map((zl) => {
            // Compute pixel position using same formula as OSMMap for default view (zoom=12).
            // These are a decorative overlay and don't reposition with pan/zoom —
            // that keeps the map simple while still giving geographic context.
            const TILE_SIZE = 256;
            const zoomLv = 12;
            const centerX = ((-0.187 + 180) / 360) * Math.pow(2, zoomLv);
            const cyRad = (5.603 * Math.PI) / 180;
            const centerY = (1 - Math.log(Math.tan(cyRad) + 1 / Math.cos(cyRad)) / Math.PI) / 2 * Math.pow(2, zoomLv);
            const mx = ((zl.lng + 180) / 360) * Math.pow(2, zoomLv);
            const myRad = (zl.lat * Math.PI) / 180;
            const my = (1 - Math.log(Math.tan(myRad) + 1 / Math.cos(myRad)) / Math.PI) / 2 * Math.pow(2, zoomLv);
            const containerW = 800;
            const containerH = fullWidth ? 520 : 340;
            const left = (mx - centerX) * TILE_SIZE + containerW / 2;
            const top = (my - centerY) * TILE_SIZE + containerH / 2;
            return (
              <div
                key={zl.id}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded bg-white/70 dark:bg-gray-900/60 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300 shadow-sm backdrop-blur-sm"
                style={{ left: `${(left / containerW) * 100}%`, top: `${(top / containerH) * 100}%` }}
              >
                {zl.label}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 z-10 flex flex-col gap-1 rounded-lg bg-white/90 dark:bg-gray-900/90 backdrop-blur px-3 py-2 text-[11px] shadow-sm">
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-brand-500"></span>
            <span className="text-gray-700 dark:text-gray-300">On delivery</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-success-500"></span>
            <span className="text-gray-700 dark:text-gray-300">Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-warning-500"></span>
            <span className="text-gray-700 dark:text-gray-300">On break</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-gray-400"></span>
            <span className="text-gray-700 dark:text-gray-300">Offline</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveMapCard;
