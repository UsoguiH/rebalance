import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { allRooms, getState, useStore } from "../lib/store";
import { openPalette, overlayOpen } from "../lib/ui";
import { search } from "../lib/search";
import { LOBBY_ID } from "../rooms";
import { Icon } from "../components/Icon";
import { LivePreview } from "../components/LivePreview";
import { buildLots, movesFrom } from "./layout";
import { FONT, islandStyle, islandTransition } from "../finder/ControlBar";
import { getWorld, setWorld, useWorld, world, type Dir } from "./state";

/** Everything drawn over the 3D world: bottom search sheet, hints, arrows, titles. */
export function WorldHud() {
  const mode = useWorld((w) => w.mode);
  const switching = useWorld((w) => w.switching);
  useWorldKeys();
  return (
    <>
      <AnimatePresence>{!switching && <BottomSheet key="sheet" />}</AnimatePresence>
      {mode === "walk" && !switching && <DPad />}
      <ArrivalFlash />
      <SwitchFx />
    </>
  );
}

function BottomSheet() {
  const items = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  const mode = useWorld((w) => w.mode);
  const query = useWorld((w) => w.query);
  const hitIds = useWorld((w) => w.hitIds);
  const hitRooms = useWorld((w) => w.hitRooms);
  const [searching, setSearching] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const warehouses = allRooms().all.length + 1;

  // Search once here; the 3D scene lights up matching discs and crystals from the result.
  useEffect(() => {
    if (!query.trim()) {
      setWorld({ hitIds: null, hitRooms: null });
      setSearching(false);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      const hits = search(getState().items, allRooms().map, query);
      const rooms = new Map<string, number>();
      for (const h of hits) rooms.set(h.item.room, (rooms.get(h.item.room) ?? 0) + 1);
      setWorld({ hitIds: new Set(hits.map((h) => h.item.id)), hitRooms: rooms });
      setSearching(false);
    }, 140);
    return () => clearTimeout(t);
  }, [query, items, custom]);

  useEffect(() => {
    const focus = (e: Event) => {
      input.current?.focus();
      const ch = (e as CustomEvent<string>).detail;
      if (ch) setWorld({ query: getWorld().query + ch });
    };
    window.addEventListener("atlas:focus-search", focus);
    return () => window.removeEventListener("atlas:focus-search", focus);
  }, []);

  const best = useMemo(() => {
    if (!hitRooms?.size) return null;
    return [...hitRooms.entries()].sort((a, b) => b[1] - a[1])[0][0];
  }, [hitRooms]);

  const status = !query.trim()
    ? `${items.length.toLocaleString()} components in ${warehouses} warehouses`
    : searching
      ? `Searching ${items.length.toLocaleString()} components…`
      : hitIds?.size
        ? `${hitIds.size.toLocaleString()} matches in ${hitRooms!.size} warehouse${hitRooms!.size === 1 ? "" : "s"}${mode === "orbit" ? " · lit in red" : ""}`
        : "No matches. Try fewer words.";

  const hint = mode === "orbit" ? "drag to turn · scroll to zoom · click a name" : "↑ walk · ← → doors · ↵ enter · M map";
  return (
    <motion.div
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 30, opacity: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 34 }}
      className="fixed inset-x-0 bottom-6 z-30 mx-auto flex w-[min(560px,calc(100%-24px))] flex-col items-center"
      style={{ fontFamily: FONT }}
    >
      <div className="mb-2 flex w-full items-center justify-center gap-3 px-2" style={{ fontSize: 11, letterSpacing: "0.05em", color: "rgba(0,0,0,0.45)" }}>
        <span className="truncate">{query ? status : hint}</span>
        {query && best && (
          <button onClick={() => world.dive(best)} className="shrink-0" style={{ color: "#000", fontWeight: 600 }}>
            Go to {best === LOBBY_ID ? "unsorted" : allRooms().map.get(best)?.name} →
          </button>
        )}
      </div>
      <motion.form
        layout
        transition={islandTransition}
        onSubmit={(e) => {
          e.preventDefault();
          input.current?.blur();
          openPalette(query);
        }}
        className="flex w-full items-center"
        style={{ ...islandStyle, padding: 6, height: 56 }}
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center" style={{ color: "#111" }}>
          {searching ? (
            <motion.span className="h-2 w-2 rounded-full bg-black" animate={{ opacity: [1, 0.2, 1] }} transition={{ repeat: Infinity, duration: 0.6 }} />
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="16.5" y1="16.5" x2="21" y2="21" />
            </svg>
          )}
        </span>
        <input
          ref={input}
          value={query}
          onChange={(e) => setWorld({ query: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              if (query) setWorld({ query: "" });
              else input.current?.blur();
            }
          }}
          placeholder={`Search ${items.length.toLocaleString()} components`}
          className="h-11 min-w-0 flex-1 bg-transparent px-1 outline-none placeholder:text-[#888]"
          style={{ fontSize: 14, fontWeight: 500, color: "#111" }}
          spellCheck={false}
        />
        <AnimatePresence>
          {query && (
            <motion.button
              type="submit"
              initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              whileTap={{ scale: 0.95 }}
              className="h-11 shrink-0 rounded-full bg-black px-5 text-white"
              style={{ fontSize: 14, fontWeight: 600 }}
            >
              Show all
            </motion.button>
          )}
        </AnimatePresence>
      </motion.form>
    </motion.div>
  );
}

function DPad() {
  const node = useWorld((w) => w.node);
  const moving = useWorld((w) => w.moving);
  const custom = useStore((s) => s.customRooms);
  const lots = useMemo(() => buildLots(allRooms().all), [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const moves = movesFrom(node, lots);
  const btn = (d: Dir, icon: string, cls: string, label: string) => (
    // Only the moves you can make right now are shown.
    <AnimatePresence key={d}>
      {moves[d] && (
        <motion.button
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: moving ? 0.35 : 1 }}
          exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.08 } }}
          transition={{ type: "spring", stiffness: 700, damping: 30 }}
          disabled={moving}
          onClick={() => world.move(d)}
          title={label}
          className={"absolute grid h-12 w-12 place-items-center rounded-full text-[#111] " + cls}
          style={{ ...islandStyle, borderRadius: 999 }}
        >
          <Icon name={icon} size={20} strokeWidth={2.5} />
        </motion.button>
      )}
    </AnimatePresence>
  );
  const atDoor = node.kind === "door";
  return (
    <div className="fixed bottom-32 right-3 z-30 h-[156px] w-[156px] origin-bottom-right scale-[.8] sm:right-6 sm:scale-100 md:bottom-8">
      {btn("up", atDoor ? "arrowLeft" : "chevronRight", "left-1/2 top-0 -translate-x-1/2 [&_svg]:-rotate-90", atDoor ? "Go inside (↑)" : "Walk forward (↑)")}
      {btn("left", "chevronLeft", "left-0 top-1/2 -translate-y-1/2", "Left (←)")}
      {btn("right", "chevronRight", "right-0 top-1/2 -translate-y-1/2", "Right (→)")}
      {btn("down", "chevronRight", "bottom-0 left-1/2 -translate-x-1/2 [&_svg]:rotate-90", "Back (↓)")}
    </div>
  );
}

/** Arriving somewhere: the name slams onto the screen, one word at a time. */
function ArrivalFlash() {
  const f = useWorld((w) => w.flash);
  const [i, setI] = useState(-1);
  useEffect(() => {
    if (!f) return;
    setI(0);
    const timers = f.words.map((_, n) => setTimeout(() => setI(n + 1 < f.words.length ? n + 1 : n), (n + 1) * 260));
    const end = setTimeout(() => setI(-1), f.words.length * 260 + 380);
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(end);
    };
  }, [f]);
  const word = f && i >= 0 ? f.words[i] : null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40 grid place-items-center overflow-hidden">
      <AnimatePresence mode="popLayout">
        {word && (
          <motion.span
            key={f!.key + ":" + i}
            data-text={word}
            initial={{ scale: 1.6, opacity: 0, skewX: -12 }}
            animate={{ scale: 1, opacity: 1, skewX: -8 }}
            exit={{ scale: 0.92, opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 700, damping: 30 }}
            className="glitch-word relative text-[clamp(56px,13vw,190px)]"
          >
            {word}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Streaks and a vignette while the camera jumps through the sky. */
function SwitchFx() {
  const on = useWorld((w) => w.switching);
  return (
    <AnimatePresence>
      {on && (
        <motion.div key="fx" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none fixed inset-0 z-30">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(10,10,16,.45)_100%)]" />
          <motion.div
            className="absolute inset-0 opacity-30"
            style={{ backgroundImage: "repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,.55) 3px 4px)" }}
            animate={{ backgroundPositionY: ["0px", "40px"] }}
            transition={{ repeat: Infinity, duration: 0.25, ease: "linear" }}
          />
          <div className="hud-label absolute left-6 top-6 flex items-center gap-2 bg-fg px-3 py-1.5 text-paper">
            <span className="h-2 w-2 animate-pulse bg-hot" /> switching
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function useWorldKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable]")) return;
      const w = getWorld();
      const dirs: Record<string, Dir> = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
      if (dirs[e.key] && w.mode === "walk") {
        e.preventDefault();
        world.move(dirs[e.key]);
      } else if (e.key === "Enter" || e.key === " ") {
        if (w.mode === "walk" && w.node.kind === "door") {
          e.preventDefault();
          world.move("up");
        }
      } else if (e.key === "m" || e.key === "M") world.toggleMap();
      else if (e.key === "Escape") {
        if (w.mode === "orbit") world.toggleMap("walk");
        else if (w.node.kind === "door") world.move("down");
      } else if (e.key === "/") {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("atlas:focus-search"));
      } else if (e.key.length === 1 && /[\p{L}\p{N}#]/u.test(e.key) && !/^[nN?]$/.test(e.key)) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("atlas:focus-search", { detail: e.key }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

