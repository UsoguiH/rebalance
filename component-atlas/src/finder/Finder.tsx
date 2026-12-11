import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { CONFIG, DEFAULT_CONFIG } from "./config";
import { calculateGridDimensions, matchesFilter, resetRig, rigState } from "./state";
import { Rig } from "./Rig";
import { GridLayer } from "./GridLayer";
import { TopologyBackground } from "./Topography";
import { MiniMap } from "./MiniMap";
import { ControlBar, type Choice } from "./ControlBar";
import { FocusLive } from "./FocusLive";
import { useStore } from "../lib/store";
import { backToMap, inspect, overlayOpen } from "../lib/ui";
import { copyCode } from "../lib/actions";
import type { Item } from "../types";

type Layer = { id: string; collection: string; items: Item[]; mode: "enter" | "exit"; startTime: number };

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

/** The shelves of one warehouse: the demo's curved grid, with each component as the product. */
export function Finder({ items, roomName }: { items: Item[]; roomName: string }) {
  const bg = useStore((s) => s.settings.bg);
  const [initialZoom] = useState(() => {
    resetRig();
    return CONFIG.zoomOut;
  });
  const [currentZoom, setCurrentZoom] = useState(rigState.zoom);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [zoomTarget, setZoomTarget] = useState<"OUT" | number | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      setCurrentZoom(rigState.zoom);
      setActiveIdx(rigState.activeId);
    }, 16);
    return () => clearInterval(t);
  }, []);
  const isZoomedIn = currentZoom <= CONFIG.zoomIn + 0.5;

  // phones see the dome from further back
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      CONFIG.zoomOut = w < 480 ? 48 : w < 768 ? 38 : DEFAULT_CONFIG.zoomOut;
      if (rigState.zoom > CONFIG.zoomIn + 2) {
        rigState.zoom = CONFIG.zoomOut;
        setCurrentZoom(CONFIG.zoomOut);
      }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // collections = the island's tabs. At most three, so the choice stays instant.
  const collections = useMemo(() => {
    const sorted = [...items].sort((a, b) => b.createdAt - a.createdAt);
    const out: { id: string; label: string; items: Item[] }[] = [{ id: "all", label: roomName, items: sorted }];
    const fav = sorted.filter((i) => i.favorite);
    const used = [...items].filter((i) => i.uses > 0).sort((a, b) => b.uses - a.uses);
    if (fav.length) out.push({ id: "fav", label: "Saved", items: fav });
    if (used.length >= 4) out.push({ id: "used", label: "Most used", items: used });
    const vps = new Set(items.map((i) => i.viewport));
    if (out.length < 3 && vps.size > 1) {
      for (const v of ["mobile", "desktop"] as const) {
        const list = sorted.filter((i) => i.viewport === v);
        if (list.length && out.length < 3) out.push({ id: v, label: cap(v), items: list });
      }
    }
    // always a second tab: what came in last
    if (out.length < 3 && sorted.length > 16) out.splice(1, 0, { id: "new", label: "Newest", items: sorted.slice(0, 16) });
    return out.slice(0, 3);
  }, [items, roomName]);
  const byId = useMemo(() => new Map(collections.map((c) => [c.id, c])), [collections]);

  const [collection, setCollection] = useState("all");
  const [filter, setFilter] = useState("all");
  const [layers, setLayers] = useState<Layer[]>(() => [{ id: "init", collection: "all", items: collections[0].items, mode: "enter", startTime: 0 }]);

  // keep the visible shelf in step with the store (new components, favourites…)
  useEffect(() => {
    const c = byId.get(collection) ?? collections[0];
    setLayers((prev) => prev.map((l) => (l.mode === "enter" && l.collection === c.id && l.items !== c.items ? { ...l, items: c.items } : l)));
  }, [byId, collection, collections]);

  const switchTo = (id: string) => {
    if (id === collection || !byId.has(id)) return;
    const now = Date.now();
    setLayers((prev) => [
      ...prev.map((l) => (l.mode === "enter" ? { ...l, mode: "exit" as const, startTime: now } : l)),
      { id: `grid-${id}-${now}`, collection: id, items: byId.get(id)!.items, mode: "enter", startTime: now },
    ]);
    setCollection(id);
    setFilter("all");
    rigState.target.set(0, 2, 0);
    rigState.activeId = null;
    setTimeout(() => setLayers((prev) => prev.filter((l) => l.mode === "enter")), CONFIG.cleanupTimeout);
  };

  const active = layers[layers.length - 1];
  // two most common tags in what's on screen
  const filters: Choice[] = useMemo(() => {
    const count = new Map<string, number>();
    for (const it of active.items) for (const t of it.tags) if (t !== "framer-motion") count.set(t, (count.get(t) ?? 0) + 1);
    const top = [...count.entries()]
      .filter(([, n]) => n >= 2 && n < active.items.length)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([t]) => ({ id: t, label: cap(t) }));
    return top.length ? [{ id: "all", label: "All" }, ...top] : [];
  }, [active.items]);

  const onFilter = (f: string) => {
    if (f === filter) return;
    setFilter(f);
    rigState.activeId = null;
  };

  useEffect(() => {
    if (zoomTarget === "OUT") {
      rigState.zoom = CONFIG.zoomOut;
      setCurrentZoom(CONFIG.zoomOut);
      rigState.target.set(0, 2, 0);
    } else if (typeof zoomTarget === "number") {
      rigState.zoom = zoomTarget;
      setCurrentZoom(zoomTarget);
    }
    if (zoomTarget !== null) setZoomTarget(null);
  }, [zoomTarget]);

  const filteredCount = useMemo(() => active.items.filter((i) => matchesFilter(i, filter)).length, [active.items, filter]);
  const dims = calculateGridDimensions(filteredCount);
  const selected = activeIdx !== null ? active.items[activeIdx] ?? null : null;

  // keys: Enter opens the selected component, Esc steps back out
  const selRef = useRef(selected);
  selRef.current = selected;
  const listRef = useRef(active.items);
  listRef.current = active.items;
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (overlayOpen() || e.metaKey || e.ctrlKey || (e.target as HTMLElement)?.closest("input,textarea")) return;
      if (e.key === "Enter" && selRef.current) {
        e.preventDefault();
        inspect(selRef.current.id, listRef.current.map((i) => i.id));
      } else if (e.key === "Escape") {
        if (rigState.activeId !== null) rigState.activeId = null;
        else if (rigState.zoom < CONFIG.zoomOut - 1) setZoomTarget("OUT");
        else backToMap();
      } else if (e.key === "c" && selRef.current) copyCode(selRef.current);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  return (
    <div className="finder-root" style={{ position: "absolute", inset: 0, backgroundColor: "#f0f0f0", overflow: "hidden", touchAction: "none" }}>
      <Canvas camera={{ position: [0, 0, initialZoom], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, toneMapping: THREE.NoToneMapping }} style={{ cursor: "grab" }}>
        <color attach="background" args={["#f0f0f0"]} />
        <Rig gridW={dims.width} gridH={dims.height} />
        <TopologyBackground isZoomedIn={isZoomedIn} color={CONFIG.bgColor} opacity={CONFIG.bgOpacity} speed={CONFIG.bgSpeed} scale={CONFIG.bgScale} lineThickness={CONFIG.bgLineThickness} />
        <fog attach="fog" args={["#f0f0f0", CONFIG.fogNear, CONFIG.fogFar]} />
        <Suspense fallback={null}>
          {layers.map((l) => (
            <GridLayer key={l.id} items={l.items} gridVisible={l.mode === "enter"} transitionStartTime={l.startTime} interactive={l.mode === "enter"} filter={l.mode === "enter" ? filter : "all"} bg={bg} />
          ))}
        </Suspense>
      </Canvas>
      <FocusLive item={selected} bg={bg} />
      <MiniMap gridDims={dims} totalItems={filteredCount} isZoomedIn={isZoomedIn} />
      <ControlBar
        collections={collections.map(({ id, label }) => ({ id, label }))}
        current={collection}
        onSwitch={switchTo}
        onZoomIn={() => setZoomTarget(CONFIG.zoomIn)}
        onZoomOut={() => setZoomTarget("OUT")}
        isZoomedIn={isZoomedIn}
        hasActiveSelection={!!selected}
        filters={filters}
        filter={filter}
        onFilter={onFilter}
        action={{ label: "Copy code", run: () => selected && copyCode(selected) }}
        secondary={selected ? { label: "Open", run: () => inspect(selected.id, active.items.map((i) => i.id)) } : undefined}
      />
    </div>
  );
}
