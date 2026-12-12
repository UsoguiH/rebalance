import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { CONFIG, DEFAULT_CONFIG } from "./config";
import {
  calculateGridDimensions,
  colsFor,
  matchesFilter,
  resetRig,
  REST_Y,
  rigState,
  type Card,
} from "./state";
import { Rig } from "./Rig";
import { GridLayer } from "./GridLayer";
import { TopologyBackground } from "./Topography";
import { MiniMap } from "./MiniMap";
import { ControlBar, type Choice } from "./ControlBar";
import { FocusLive } from "./FocusLive";
import { SliderStage, type SliderHandle } from "./Slider";
import { SliderChrome } from "./SliderChrome";
import { useStore } from "../lib/store";
import { getUi, openAdd, overlayOpen, setUi, useUi } from "../lib/ui";
import { stageSize, useWide, type MenuItem } from "../ui/kit";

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

const SLIDER_BG = "#ffffff";
/** The demo's overview distance: desktop 31, tablet 38, phone 48. */
const demoZoomOut = () => {
  const w = stageSize().w;
  return w < 480 ? 48 : w < 768 ? 38 : DEFAULT_CONFIG.zoomOut;
};

/** Fog starts at the front of the globe, so the cards facing you stay crisp at any zoom. */
function CamFog() {
  useFrame(({ scene, camera }) => {
    const f = scene.fog as THREE.Fog | null;
    if (!f) return;
    f.near = camera.position.z + 1.5;
    f.far = camera.position.z + 2.5 * CONFIG.globeR + 30;
  });
  return null;
}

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
  const cols = colsFor(count);
  const dims = calculateGridDimensions(count, cols);
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    x: col * spacing - dims.width / 2 + spacing / 2,
    y: -(row * spacing) + dims.height / 2 - spacing / 2,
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
  onPick,
  onBack,
  focusId,
  hint,
  onFocus,
}: {
  collections: Collection[];
  actionFor: (c: Card) => Action;
  secondaryFor?: (c: Card) => Action | undefined;
  menuFor?: (c: Card) => MenuItem[];
  onEnter?: (c: Card) => void;
  /** Tapping the middle card of the slider (defaults to onEnter). */
  onPick?: (c: Card) => void;
  onBack?: () => void;
  focusId?: string | null;
  /** First-visit tutorial tip; shown once per device under this key. */
  hint?: { key: string; node: ReactNode };
  onFocus?: (c: Card) => void;
}) {
  const bg = useStore((s) => s.settings.bg);
  const view = useUi((u) => u.view);
  const wide = useWide();
  const addHere = () => {
    const u = getUi();
    openAdd(u.screen === "room" ? (u.roomId ?? undefined) : undefined);
  };
  const [initialZoom] = useState(() => {
    CONFIG.gridCols = DEFAULT_CONFIG.gridCols;
    CONFIG.zoomOut = demoZoomOut();
    resetRig();
    return CONFIG.zoomOut;
  });
  // only whether we're at the focus stop: a number here would re-render the shelf every frame
  const [isZoomedIn, setZoomedIn] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [zoomTarget, setZoomTarget] = useState<"OUT" | number | null>(null);
  const [touched, setTouched] = useState(() => !hint || seen(hint.key));

  useEffect(() => {
    const t = setInterval(() => {
      setZoomedIn(rigState.zoom <= CONFIG.zoomIn + 0.5);
      setActiveIdx(rigState.activeId);
      if (rigState.isDragging || rigState.activeId !== null)
        setTouched(
          (t) => t || (hintRef.current && markSeen(hintRef.current.key), true),
        );
    }, 16);
    return () => clearInterval(t);
  }, []);
  const hintRef = useRef(hint);
  hintRef.current = hint;

  const byId = useMemo(
    () => new Map(collections.map((c) => [c.id, c])),
    [collections],
  );
  // start on the shelf the sidebar asked for (Recent, Saved…), else the first
  const [first] = useState(() => {
    const want = getUi().collection;
    return collections.find((c) => c.id === want) ?? collections[0];
  });
  const [collection, setCollection] = useState(first?.id ?? "all");
  const [filter, setFilter] = useState("all");
  const [layers, setLayers] = useState<Layer[]>(() => [
    {
      id: "init",
      collection: first?.id ?? "all",
      items: first?.items ?? [],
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
    rigState.target.set(0, REST_Y, 0);
    rigState.activeId = null;
    setTimeout(
      () => setLayers((prev) => prev.filter((l) => l.mode === "enter")),
      CONFIG.cleanupTimeout,
    );
  }

  const active = layers[layers.length - 1];

  // the sidebar drives which shelf shows, and lists this screen's shelves
  const wanted = useUi((u) => u.collection);
  useEffect(() => {
    if (wanted && wanted !== collection && byId.has(wanted)) switchTo(wanted);
  }, [wanted]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    setUi({
      collection,
      collections: collections.map((c) => ({ id: c.id, label: c.label, count: c.items.filter((i) => !i.always).length })),
    });
  }, [collection, collections]);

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
      rigState.target.set(0, REST_Y, 0);
      rigState.activeId = null;
    } else if (typeof zoomTarget === "number") {
      rigState.zoom = zoomTarget;
    }
    if (zoomTarget !== null) setZoomTarget(null);
  }, [zoomTarget]);

  const filteredCount = useMemo(
    () => active.items.filter((i) => matchesFilter(i, filter)).length,
    [active.items, filter],
  );
  const shelfCols = colsFor(active.items.length);
  const dims = calculateGridDimensions(filteredCount, shelfCols);

  // The globe: sized so the shelf's corners wrap a quarter of the way round, and the
  // overview stands back just far enough to see the whole ball (never further than the demo).
  const globeR = THREE.MathUtils.clamp(Math.hypot(dims.width / 2, dims.height / 2) * 0.64, 4.6, 13);
  CONFIG.globeR = globeR;
  const overview = () => {
    const st = stageSize();
    const aspect = st.w / st.h;
    // stand back just far enough for the ball to fill the stage (a little closer than the
    // ball's radius suggests: its rim curls away, so it reads smaller than R)
    const fit = globeR / (1.12 * Math.tan(Math.PI / 8) * Math.min(1, aspect));
    return Math.min(demoZoomOut(), Math.max(CONFIG.zoomIn + 3, fit));
  };
  useEffect(() => {
    const wasOut = rigState.zoom >= CONFIG.zoomOut - 1;
    CONFIG.zoomOut = overview();
    if (wasOut) rigState.zoom = CONFIG.zoomOut;
  }, [globeR]); // eslint-disable-line react-hooks/exhaustive-deps
  // the demo's responsive overview distance
  useEffect(() => {
    const update = () => {
      const out = overview();
      const wasOut = rigState.zoom >= CONFIG.zoomOut - 1;
      CONFIG.zoomOut = out;
      if (wasOut) rigState.zoom = out;
    };
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // --- slider view: the card in the middle is the selection ---
  const slider = view === "slider";
  const sliderCards = useMemo(
    // pinned "new…" tiles stay on the grid; the slider counts only real cards
    () => active.items.filter((i) => !i.always && matchesFilter(i, filter)),
    [active.items, filter],
  );
  const [centerIdx, setCenterIdx] = useState(0);
  const sliderHandle = useRef<SliderHandle | null>(null);
  useEffect(() => {
    if (slider) rigState.activeId = null;
  }, [slider]);
  // tags for the slider's list (more room there than in the island)
  const listFilters: Choice[] = useMemo(() => {
    const count = new Map<string, number>();
    const pool = active.items.filter((i) => !i.always);
    for (const it of pool)
      for (const t of it.tags)
        if (t !== "framer-motion") count.set(t, (count.get(t) ?? 0) + 1);
    const top = [...count.entries()]
      .filter(([, n]) => n >= 2 && n < pool.length)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([t]) => ({ id: t, label: cap(t) }));
    return [{ id: "all", label: "All" }, ...top];
  }, [active.items]);

  const selected = slider
    ? (sliderCards[centerIdx] ?? null)
    : activeIdx !== null
      ? (active.items[activeIdx] ?? null)
      : null;

  const focusRef = useRef(onFocus);
  focusRef.current = onFocus;
  useEffect(() => {
    if (!selected || slider) return;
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
  const props = useRef({ actionFor, onEnter, onBack, slider });
  props.current = { actionFor, onEnter, onBack, slider };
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
      if (p.slider && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        sliderHandle.current?.go(e.key === "ArrowDown" ? 1 : -1);
        return;
      }
      if (!p.slider && (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_")) {
        e.preventDefault();
        rigState.zoomBy(e.key === "-" || e.key === "_" ? 1.25 : 0.8);
        return;
      }
      if (e.key === "Enter" && sel.current) {
        e.preventDefault();
        (p.onEnter ?? ((c: Card) => p.actionFor(c).run()))(sel.current);
      } else if (e.key === "Escape") {
        if (p.slider) p.onBack?.();
        else if (rigState.activeId !== null) rigState.activeId = null;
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
      <AnimatePresence initial={false}>
        {!slider ? (
          <motion.div
            key="grid"
            initial={{ opacity: 0, scale: 1.08, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.94, filter: "blur(10px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "absolute", inset: 0 }}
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
            <CamFog />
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
                  activeId={l.mode === "enter" ? activeIdx : null}
                />
              ))}
            </Suspense>
          </Canvas>
          <FocusLive item={selected && !selected.label ? selected : null} bg={bg} />
          <MiniMap
            gridDims={dims}
            totalItems={filteredCount}
            cols={shelfCols}
            isZoomedIn={isZoomedIn}
          />
          </motion.div>
        ) : (
          <motion.div
            key="slider"
            initial={{ opacity: 0, scale: 0.94, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "absolute", inset: 0, background: SLIDER_BG }}
          >
            <SliderStage
              cards={sliderCards}
              bg={bg}
              background={SLIDER_BG}
              entry={`${active.id}|${filter}`}
              onCenter={setCenterIdx}
              onPick={(c) => (onPick ?? onEnter ?? ((x: Card) => actionFor(x).run()))(c)}
              handle={sliderHandle}
            />
            <SliderChrome
              filters={listFilters}
              filter={filter}
              onFilter={onFilter}
              index={centerIdx}
              total={sliderCards.length}
              title={selected?.name ?? ""}
              caption={selected?.caption ?? selected?.tags.filter((t) => t !== "framer-motion").slice(0, 2).join(" · ") ?? ""}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hint && !touched && !slider && (
          <motion.div
            key="hint"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 1.2 } }}
            exit={{ opacity: 0, y: 8 }}
            style={{
              position: "absolute",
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
        collections={[]}
        current={collection}
        onSwitch={switchTo}
        onZoomIn={() => setZoomTarget(CONFIG.zoomIn)}
        onZoomOut={() => setZoomTarget("OUT")}
        isZoomedIn={isZoomedIn}
        hasActiveSelection={!!selected}
        mode={slider ? "slider" : "grid"}
        filters={filters}
        filter={filter}
        onFilter={onFilter}
        action={selected ? actionFor(selected) : { label: "", run: () => {} }}
        secondary={selected ? secondaryFor?.(selected) : undefined}
        menu={selected ? menuFor?.(selected) : undefined}
        onAdd={wide ? undefined : addHere}
      />
    </div>
  );
}
