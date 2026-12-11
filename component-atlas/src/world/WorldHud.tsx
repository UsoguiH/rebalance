import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { allRooms, getState, useStore } from "../lib/store";
import { enterRoom, openPalette, overlayOpen } from "../lib/ui";
import { search } from "../lib/search";
import { LOBBY_ID } from "../rooms";
import { Icon } from "../components/Icon";
import { LivePreview } from "../components/LivePreview";
import { buildLots, movesFrom } from "./layout";
import { getWorld, setWorld, useWorld, world, type Dir } from "./state";

/** Everything drawn over the 3D world: bottom search sheet, hints, arrows, titles. */
export function WorldHud() {
  const mode = useWorld((w) => w.mode);
  const switching = useWorld((w) => w.switching);
  useWorldKeys();
  return (
    <>
      <OrganizeButton />
      <AnimatePresence>{!switching && <BottomSheet key="sheet" />}</AnimatePresence>
      {mode === "walk" && !switching && <DPad />}
      <ArrivalFlash />
      <SwitchFx />
      <HoverCard />
    </>
  );
}

function OrganizeButton() {
  return (
    <motion.button
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => enterRoom(LOBBY_ID)}
      className="fixed right-5 top-[84px] z-30 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-fg shadow-[0_8px_24px_-10px_rgba(20,22,40,.35)] ring-1 ring-black/5"
    >
      <Icon name="grid" size={16} /> Organize
    </motion.button>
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

  return (
    <motion.div
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 40, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed inset-x-0 bottom-4 z-30 mx-auto w-[min(640px,calc(100%-24px))]"
    >
      <div className="mb-2 hidden justify-end sm:flex">
        <span className="rounded-full bg-white/80 px-3 py-1.5 text-[11.5px] text-ink-400 shadow-sm ring-1 ring-black/5 backdrop-blur">
          {mode === "orbit" ? "Drag to orbit · Scroll or pinch to zoom · Click a label to jump" : "Drag to look · ↑ walk · ← → turn · ↵ enter"}
        </span>
      </div>
      <div className="rounded-[26px] bg-white/95 p-2 shadow-[0_18px_50px_-18px_rgba(20,22,40,.4)] ring-1 ring-black/5 backdrop-blur-xl">
        <div className="flex items-center justify-between px-3 pb-2 pt-1.5 text-[12.5px]">
          <span className="flex items-center gap-2 text-ink-300">
            <motion.span
              className="h-2 w-2 rounded-full bg-hot"
              animate={searching ? { scale: [1, 1.6, 1], opacity: [1, 0.4, 1] } : { scale: 1, opacity: 1 }}
              transition={{ repeat: searching ? Infinity : 0, duration: 0.8 }}
            />
            {status}
          </span>
          <AnimatePresence>
            {query && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-3">
                {best && (
                  <button onClick={() => world.dive(best)} className="font-semibold text-fg hover:underline">
                    Go to {best === LOBBY_ID ? "Unsorted" : allRooms().map.get(best)?.name} →
                  </button>
                )}
                <button onClick={() => setWorld({ query: "" })} className="font-semibold text-hot">
                  Reset
                </button>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            input.current?.blur();
            openPalette(query);
          }}
          className="flex items-center gap-2 rounded-[20px] bg-ink-950 py-1.5 pl-4 pr-1.5"
        >
          <Icon name="search" size={17} className="text-ink-400" />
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
            placeholder="dark onboarding with swipe… or #loop in:loaders"
            className="h-10 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-400"
            spellCheck={false}
          />
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            type="submit"
            className="grid h-11 w-11 place-items-center rounded-full bg-fg text-paper"
            title="Open results with previews (↵)"
          >
            <Icon name="chevronRight" size={18} strokeWidth={2.4} />
          </motion.button>
        </form>
      </div>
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
    <motion.button
      whileTap={{ scale: 0.88 }}
      disabled={!moves[d] || moving}
      onClick={() => world.move(d)}
      title={label}
      className={"absolute grid h-12 w-12 place-items-center rounded-full bg-white text-hot shadow-[0_8px_20px_-8px_rgba(20,22,40,.4)] ring-1 ring-black/5 disabled:opacity-25 " + cls}
    >
      <Icon name={icon} size={20} strokeWidth={2.6} />
    </motion.button>
  );
  const atDoor = node.kind === "door";
  return (
    <div className="fixed bottom-36 right-3 z-30 h-[150px] w-[150px] origin-bottom-right scale-[.78] sm:right-6 sm:scale-100 md:bottom-8">
      {btn("up", atDoor ? "arrowLeft" : "chevronRight", "left-1/2 top-0 -translate-x-1/2 [&_svg]:-rotate-90", atDoor ? "Go inside (↑)" : "Walk forward (↑)")}
      {btn("left", "chevronLeft", "left-0 top-1/2 -translate-y-1/2", "Left (←)")}
      {btn("right", "chevronRight", "right-0 top-1/2 -translate-y-1/2", "Right (→)")}
      {btn("down", "chevronRight", "bottom-0 left-1/2 -translate-x-1/2 [&_svg]:rotate-90", "Back (↓)")}
      <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-hot/40" />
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
          <div className="absolute left-6 top-24 flex items-center gap-2 rounded-full bg-fg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-paper">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-hot" /> switching
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Map view: hover a disc to peek at the component. */
function HoverCard() {
  const hover = useWorld((w) => w.hover);
  const item = useStore((s) => (hover ? s.items.find((i) => i.id === hover.id) : undefined));
  const [shown, setShown] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setShown(hover?.id ?? null), 160);
    return () => clearTimeout(t);
  }, [hover?.id]);
  if (!hover || !item) return null;
  const room = allRooms().map.get(item.room);
  const left = Math.min(hover.x + 18, window.innerWidth - 260);
  const top = Math.max(12, Math.min(hover.y - 90, window.innerHeight - 260));
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      className="pointer-events-none fixed z-40 w-60 overflow-hidden rounded-2xl bg-white shadow-[0_20px_50px_-15px_rgba(20,22,40,.5)] ring-1 ring-black/5"
      style={{ left, top }}
    >
      <div className="relative h-36 bg-ink-800">
        {shown === item.id && <LivePreview item={item} viewport={item.viewport === "mobile" ? "mobile" : "desktop"} thumb className="h-full w-full" />}
      </div>
      <div className="p-3">
        <p className="truncate text-sm font-semibold">{item.name}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-400">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: room?.color ?? "#999" }} />
          {room?.name ?? "Unsorted"} · click to open
        </p>
      </div>
    </motion.div>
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

