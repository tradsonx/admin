"use client";
import React, { useMemo, useRef, useState, useEffect } from "react";
import Image from "next/image";

// Web Mercator helpers
const TILE_SIZE = 256;
function lngToTileX(lng: number, z: number) {
  return ((lng + 180) / 360) * Math.pow(2, z);
}
function latToTileY(lat: number, z: number) {
  const rad = (lat * Math.PI) / 180;
  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * Math.pow(2, z);
}

interface Marker {
  id: string;
  lat: number;
  lng: number;
  color: string;
  label?: string;
  pulsing?: boolean;
}

interface OSMMapProps {
  center: [number, number]; // [lat, lng]
  zoom: number;
  markers?: Marker[];
  height?: number | string;
  className?: string;
  darkInvert?: boolean;
}

// A minimal interactive slippy map (pan with drag, zoom with scroll/+/-).
// Uses OSM raster tiles directly, no Leaflet or extra package.
export default function OSMMap({
  center,
  zoom,
  markers = [],
  height = 340,
  className = "",
  darkInvert = true,
}: OSMMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 340 });
  const [view, setView] = useState({ lat: center[0], lng: center[1], z: zoom });
  const [isMounted, setIsMounted] = useState(false);
  const dragState = useRef<{ active: boolean; startX: number; startY: number; startLat: number; startLng: number }>({
    active: false, startX: 0, startY: 0, startLat: 0, startLng: 0,
  });

  // Only render markers on client to avoid hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Observe container size so map fills responsively
  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const cr = e.contentRect;
        setSize({ w: Math.max(300, Math.floor(cr.width)), h: typeof height === "number" ? height : Math.floor(cr.height) });
      }
    });
    ro.observe(el);
    setSize({ w: el.clientWidth || 600, h: typeof height === "number" ? height : el.clientHeight || 340 });
    return () => ro.disconnect();
  }, [height]);

  // Compute which tile x/y covers top-left corner and how many tiles we need
  const { tiles, markersPx, offsetX, offsetY } = useMemo(() => {
    const z = Math.round(view.z);
    const centerX = lngToTileX(view.lng, z);
    const centerY = latToTileY(view.lat, z);
    // How many tiles wide/high
    const tilesW = Math.ceil(size.w / TILE_SIZE) + 2;
    const tilesH = Math.ceil(size.h / TILE_SIZE) + 2;
    // top-left tile (floats)
    const tlX = centerX - (size.w / 2) / TILE_SIZE;
    const tlY = centerY - (size.h / 2) / TILE_SIZE;
    const startTx = Math.floor(tlX);
    const startTy = Math.floor(tlY);
    const offX = Math.round((tlX - startTx) * TILE_SIZE); // pixels into startTx tile
    const offY = Math.round((tlY - startTy) * TILE_SIZE);

    const out: { x: number; y: number; key: string; src: string; left: number; top: number }[] = [];
    const subdomains = ["a", "b", "c"];
    for (let dy = 0; dy < tilesH; dy++) {
      for (let dx = 0; dx < tilesW; dx++) {
        const tx = startTx + dx;
        const ty = startTy + dy;
        if (ty < 0 || ty >= Math.pow(2, z)) continue;
        // wrap longitude
        const wrappedTx = ((tx % Math.pow(2, z)) + Math.pow(2, z)) % Math.pow(2, z);
        const sd = subdomains[(dx + dy) % 3];
        out.push({
          x: tx, y: ty,
          key: `${z}-${tx}-${ty}`,
          src: `https://${sd}.tile.openstreetmap.org/${z}/${wrappedTx}/${ty}.png`,
          left: dx * TILE_SIZE - offX,
          top: dy * TILE_SIZE - offY,
        });
      }
    }
    // Marker pixel positions relative to container top-left
    const mPx = markers.map((m) => {
      const mx = (lngToTileX(m.lng, z) - tlX) * TILE_SIZE;
      const my = (latToTileY(m.lat, z) - tlY) * TILE_SIZE;
      return { ...m, px: mx, py: my };
    });
    return { tiles: out, markersPx: mPx, offsetX: offX, offsetY: offY };
  }, [view, size.w, size.h, markers]);

  // Pan handlers
  const onMouseDown = (e: React.MouseEvent) => {
    dragState.current = { active: true, startX: e.clientX, startY: e.clientY, startLat: view.lat, startLng: view.lng };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    // Convert pixels to degrees at current zoom
    const z = view.z;
    const lngPerPx = 360 / (TILE_SIZE * Math.pow(2, z));
    const latPerPx = lngPerPx; // approximate (preserves feel for pan)
    setView((v) => ({ ...v, lng: dragState.current.startLng - dx * lngPerPx, lat: dragState.current.startLat + dy * latPerPx }));
  };
  const onMouseUp = () => { dragState.current.active = false; };
  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 1 : -1;
    setView((v) => ({ ...v, z: Math.max(3, Math.min(18, v.z + delta)) }));
  };
  const zoomIn = () => setView((v) => ({ ...v, z: Math.min(18, v.z + 1) }));
  const zoomOut = () => setView((v) => ({ ...v, z: Math.max(3, v.z - 1) }));
  const reset = () => setView({ lat: center[0], lng: center[1], z: zoom });

  // Touch panning (basic)
  const touchRef = useRef<{ x: number; y: number; lat: number; lng: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY, lat: view.lat, lng: view.lng };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!touchRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - touchRef.current.x;
    const dy = t.clientY - touchRef.current.y;
    const z = view.z;
    const lngPerPx = 360 / (TILE_SIZE * Math.pow(2, z));
    setView((v) => ({ ...v, lng: touchRef.current!.lng - dx * lngPerPx, lat: touchRef.current!.lat + dy * lngPerPx }));
  };
  const onTouchEnd = () => { touchRef.current = null; };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl bg-blue-50 select-none cursor-grab active:cursor-grabbing ${className}`}
      style={{ height: typeof height === "number" ? height : height, width: "100%" }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="absolute inset-0">
        {tiles.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={t.key}
            src={t.src}
            alt=""
            width={TILE_SIZE}
            height={TILE_SIZE}
            style={{ position: "absolute", left: t.left, top: t.top, width: TILE_SIZE, height: TILE_SIZE }}
            className={darkInvert ? "dark:invert dark:hue-rotate-180 dark:brightness-90 dark:contrast-90" : ""}
            draggable={false}
            referrerPolicy="no-referrer"
          />
        ))}
      </div>

      {/* Markers - only render on client to avoid hydration mismatch */}
      {isMounted && markersPx.map((m) => (
        <div
          key={m.id}
          className="absolute -translate-x-1/2 -translate-y-full pointer-events-none"
          style={{ left: m.px, top: m.py }}
        >
          {m.pulsing && (
            <span
              className="absolute left-1/2 -translate-x-1/2 bottom-0 block h-6 w-6 rounded-full animate-ping"
              style={{ background: m.color, opacity: 0.35 }}
            ></span>
          )}
          <div
            className="relative flex h-7 w-7 items-center justify-center rounded-full ring-2 ring-white shadow-lg"
            style={{ background: m.color }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L3 12h5v8h8v-8h5L12 2z" fill="white" />
            </svg>
          </div>
          {m.label && (
            <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 whitespace-nowrap rounded-md bg-white/90 dark:bg-gray-900/90 px-2 py-0.5 text-[10px] font-medium text-gray-700 dark:text-gray-200 shadow">
              {m.label}
            </div>
          )}
        </div>
      ))}

      {/* Attribution */}
      <div className="absolute bottom-1 right-1 text-[9px] text-gray-600 dark:text-gray-300 bg-white/70 dark:bg-gray-900/70 px-1 rounded">
        © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline">OpenStreetMap</a>
      </div>

      {/* Zoom controls */}
      <div className="absolute top-3 right-3 flex flex-col gap-1 rounded-lg bg-white/90 dark:bg-gray-900/90 shadow p-1">
        <button onClick={(e) => { e.stopPropagation(); zoomIn(); }} onMouseDown={(e) => e.stopPropagation()} className="h-7 w-7 rounded text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 font-bold" aria-label="Zoom in">+</button>
        <button onClick={(e) => { e.stopPropagation(); zoomOut(); }} onMouseDown={(e) => e.stopPropagation()} className="h-7 w-7 rounded text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 font-bold" aria-label="Zoom out">−</button>
        <button onClick={(e) => { e.stopPropagation(); reset(); }} onMouseDown={(e) => e.stopPropagation()} className="h-7 w-7 rounded text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800" title="Reset" aria-label="Reset">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="mx-auto"><path d="M12 8V3l-5 5 5 5V8zm0 8v5l5-5-5-5v5z" fill="currentColor" /></svg>
        </button>
      </div>
    </div>
  );
}
