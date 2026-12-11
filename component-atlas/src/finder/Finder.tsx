import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { CONFIG, DEFAULT_CONFIG } from "./config";
import {
  calculateGridDimensions,
  matchesFilter,
  resetRig,
  rigState,
  type Card,
} from "./state";
import { Rig } from "./Rig";
import { GridLayer } from "./GridLayer";
import { TopologyBackground } from "./Topography";
import { MiniMap } from "./MiniMap";
import { ControlBar, type Choice } from "./ControlBar";
import { FocusLive } from "./FocusLive";
import { useStore } from "../lib/store";
import { overlayOpen } from "../lib/ui";
import type { MenuItem } from "../ui/kit";

// tutorial tips show once; storage can be refused in sandboxed pages
const seen = (k: string) => {
  try {
    return localStorage.getItem("atlas.tip." + k) === "1";
  } catch {
    return false;
  }
};
const markSeen = (k: string) => {
  try {
    localStorage.setItem("atlas.tip." + k, "1");
  } catch {
    /* fine: it just shows again next visit */
  }
};

export type Collection = { id: string; label: string; items: Card[] };
type Layer = {
  id: string;
  collection: string;
  items: Card[];
  mode: "enter" | "exit";
  startTime: number;
};
type Action = { label: string; run: () => void };

const cap = (s: string) =>
  s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, " ");

/** Keep the order the viewer already sees; new cards join at the end, gone ones leave. */
function reconcile(prev: Card[], next: Card[]) {
  const byId = new Map(next.map((c) => [c.id, c]));
  const kept = prev.filter((c) => byId.has(c.id)).map((c) => byId.get(c.id)!);
  const seen = new Set(kept.map((c) => c.id));
  const added = next.filter((c) => !seen.has(c.id));
  // pinned cards ("new warehouse", "add component") always stay last
  const all = [...kept, ...added];
  const out = [...all.filter((c) => !c.always), ...all.filter((c) => c.always)];
  return out.length === prev.length && out.every((c, i) => c === prev[i])
    ? prev
    : out;
}

function gridPos(index: number, count: number) {
  const spacing = CONFIG.itemSize + CONFIG.gap;
  const dims = calculateGridDimensions(count);
  const col = index % CONFIG.gridCols;
  const row = Math.floor(index / CONFIG.gridCols);
  return {
    x: col * spacing - dims.width / 2 + spacing / 2,
    y: -(row * (spacing + CONFIG.rowGap)) + dims.height / 2 - (spacing + CONFIG.rowGap) / 2,
  };
}

/**
 * The curved shelf: drag to look around, click a card to pull it forward, tabs swap the
 * whole shelf, chips filter it in place. Used for the warehouses and for what's inside one.
 */
export function Finder({
  collections,
  actionFor,
  secondaryFor,
  menuFor,
  onEnter,
  onBack,
  focusId,
  hint,
  onFocus,
  phoneCols = 8,
  rowGap = 0,
}: {
  collections: Collection[];
  actionFor: (c: Card) => Action;
  secondaryFor?: (c: Card) => Action | undefined;
  menuFor?: (c: Card) => MenuItem[];
  onEnter?: (c: Card) => void;
  onBack?: () => void;
  focusId?: string | null;
  /** First-visit tutorial tip; shown once per device under this key. */
  hint?: { key: string; node: ReactNode };
  /** Columns on a phone-width screen (the demo's 8 everywhere else). */
  phoneCols?: number;
  /** extra space between rows (world units), e.g. for name pills */
  rowGap?: number;
  onFocus?: (c: Card) => void;
}) {
  const bg = useStore((s) => s.settings.bg);
  const [initialZoom] = useState(() => {
    CONFIG.gridCols = window.innerWidth < 600 ? phoneCols : DEFAULT_CONFIG.gridCols;
    CONFIG.rowGap = rowGap;
    resetRig();
    return CONFIG.zoomOut;
  });
  const [currentZoom, setCurrentZoom] = useState(rigState.zoom);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [zoomTarget, setZoomTarget] = useState<"OUT" | number | null>(null);
  const [touched, setTouched] = useState(() => !hint || seen(hint.key));

  useEffect(() => {
    const t = setInterval(() => {
      setCurrentZoom(rigState.zoom);
      setActiveIdx(rigState.activeId);
      if (rigState.isDragging || rigState.activeId !== null)
        setTouched(
          (t) => t || (hintRef.current && markSeen(hintRef.current.key), true),
        );
    }, 16);
    return () => clearInterval(t);
  }, []);
  const isZoomedIn = currentZoom <= CONFIG.zoomIn + 0.5;
  const hintRef = useRef(hint);
  hintRef.current = hint;

  const byId = useMemo(
    () => new Map(collections.map((c) => [c.id, c])),
    [collections],
  );
  const [collection, setCollection] = useState(collections[0]?.id ?? "all");
  const [filter, setFilter] = useState("all");
  const [layers, setLayers] = useState<Layer[]>(() => [
    {
      id: "init",
      collection: collections[0]?.id ?? "all",
      items: collections[0]?.items ?? [],
      mode: "enter",
      startTime: 0,
    },
  ]);

  // a tab that disappears (last favourite removed…) falls back to the first one
  useEffect(() => {
    if (!byId.has(collection) && collections[0]) switchTo(collections[0].id);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the visible shelf in step with the store, without reshuffling it
  useEffect(() => {
    const c = byId.get(collection);
    if (!c) return;
    setLayers((prev) =>
      prev.map((l) =>
        l.mode === "enter" && l.collection === c.id
          ? { ...l, items: reconcile(l.items, c.items) }
          : l,
      ),
    );
  }, [byId, collection]);

  function switchTo(id: string) {
    if (id === collection || !byId.has(id)) return;
    const now = Date.now();
    setLayers((prev) => [
      ...prev.map((l) =>
        l.mode === "enter"
          ? { ...l, mode: "exit" as const, startTime: now }
          : l,
      ),
      {
        id: `grid-${id}-${now}`,
        collection: id,
        items: byId.get(id)!.items,
        mode: "enter",
        startTime: now,
      },
    ]);
    setCollection(id);
    setFilter("all");
    rigState.target.set(0, 2, 0);
    rigState.activeId = null;
    setTimeout(
      () => setLayers((prev) => prev.filter((l) => l.mode === "enter")),
      CONFIG.cleanupTimeout,
    );
  }

  const active = layers[layers.length - 1];

  // chips: the two most common tags on the shelf
  const filters: Choice[] = useMemo(() => {
    const count = new Map<string, number>();
    const pool = active.items.filter((i) => !i.always);
    for (const it of pool)
      for (const t of it.tags)
        if (t !== "framer-motion") count.set(t, (count.get(t) ?? 0) + 1);
    const top = [...count.entries()]
      .filter(([, n]) => n >= 2 && n < pool.length)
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

  const filteredCount = useMemo(
    () => active.items.filter((i) => matchesFilter(i, filter)).length,
    [active.items, filter],
  );
  const dims = calculateGridDimensions(filteredCount);

  // zoomed out, the whole shelf just fits: a small shelf comes closer, phones step back
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      const base = w < 480 ? 48 : w < 768 ? 38 : DEFAULT_CONFIG.zoomOut;
      const k = 2 * Math.tan((45 * Math.PI) / 360);
      const need = Math.max(
        (dims.height + 5) / k,
        (dims.width + 2) / (k * (w / window.innerHeight)),
      );
      CONFIG.zoomOut = Math.max(CONFIG.zoomIn + 8, Math.min(base, need));
      if (rigState.zoom > CONFIG.zoomIn + 2) {
        rigState.zoom = CONFIG.zoomOut;
        setCurrentZoom(CONFIG.zoomOut);
      }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [dims.width, dims.height]);
  const selected =
    activeIdx !== null ? (active.items[activeIdx] ?? null) : null;

  const focusRef = useRef(onFocus);
  focusRef.current = onFocus;
  useEffect(() => {
    if (!selected) return;
    const t = setTimeout(() => focusRef.current?.(selected), 900);
    return () => clearTimeout(t);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // arriving with a component in mind: fly to it once the shelf has landed
  const flown = useRef<string | null>(null);
  useEffect(() => {
    if (!focusId || flown.current === focusId) return;
    const idx = active.items.findIndex((c) => c.id === focusId);
    if (idx < 0) return;
    flown.current = focusId;
    const t = setTimeout(() => {
      const p = gridPos(idx, active.items.length);
      rigState.target.set(-p.x, -p.y, 0);
      rigState.activeId = idx;
      rigState.zoom = CONFIG.zoomIn;
    }, 700);
    return () => clearTimeout(t);
  }, [focusId, active.items]);

  // keys: Enter runs the main action, Esc steps back out
  const sel = useRef(selected);
  sel.current = selected;
  const props = useRef({ actionFor, onEnter, onBack });
  props.current = { actionFor, onEnter, onBack };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (
        overlayOpen() ||
        e.metaKey ||
        e.ctrlKey ||
        (e.target as HTMLElement)?.closest("input,textarea")
      )
        return;
      const p = props.current;
      if (e.key === "Enter" && sel.current) {
        e.preventDefault();
        (p.onEnter ?? ((c: Card) => p.actionFor(c).run()))(sel.current);
      } else if (e.key === "Escape") {
        if (rigState.activeId !== null) rigState.activeId = null;
        else if (rigState.zoom < CONFIG.zoomOut - 1) setZoomTarget("OUT");
        else p.onBack?.();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#f0f0f0",
        overflow: "hidden",
        touchAction: "none",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, initialZoom], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}
        style={{ cursor: "grab" }}
      >
        <color attach="background" args={["#f0f0f0"]} />
        <Rig gridW={dims.width} gridH={dims.height} />
        <TopologyBackground
          isZoomedIn={isZoomedIn}
          color={CONFIG.bgColor}
          opacity={CONFIG.bgOpacity}
          speed={CONFIG.bgSpeed}
          scale={CONFIG.bgScale}
          lineThickness={CONFIG.bgLineThickness}
        />
        <fog attach="fog" args={["#f0f0f0", CONFIG.fogNear, CONFIG.fogFar]} />
        <Suspense fallback={null}>
          {layers.map((l) => (
            <GridLayer
              key={l.id}
              items={l.items}
              gridVisible={l.mode === "enter"}
              transitionStartTime={l.startTime}
              interactive={l.mode === "enter"}
              filter={l.mode === "enter" ? filter : "all"}
              bg={bg}
            />
          ))}
        </Suspense>
      </Canvas>
      <FocusLive item={selected} bg={bg} />
      <MiniMap
        gridDims={dims}
        totalItems={filteredCount}
        isZoomedIn={isZoomedIn}
      />

      <AnimatePresence>
        {hint && !touched && (
          <motion.div
            key="hint"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 1.2 } }}
            exit={{ opacity: 0, y: 8 }}
            style={{
              position: "fixed",
              left: 0,
              right: 0,
              bottom: 116,
              display: "flex",
              justifyContent: "center",
              zIndex: 90,
              pointerEvents: "none",
              padding: "0 16px",
            }}
          >
            {hint.node}
          </motion.div>
        )}
      </AnimatePresence>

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
        action={selected ? actionFor(selected) : { label: "", run: () => {} }}
        secondary={selected ? secondaryFor?.(selected) : undefined}
        menu={selected ? menuFor?.(selected) : undefined}
      />
    </div>
  );
}
