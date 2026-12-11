import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { LOBBY, LOBBY_ID } from "../rooms";
import { allRooms, useStore } from "../lib/store";
import { backToMap, inspect, overlayOpen, useUi } from "../lib/ui";
import { search } from "../lib/search";
import { copyCode, copyForClaude } from "../lib/actions";
import type { Item } from "../types";
import { LivePreview } from "./LivePreview";
import { Icon } from "./Icon";

// Inside a warehouse: you stand in a white void, ringed by racks of monitors.
// Every monitor plays one component. ← → turns you along the ring, ↑ ↓ moves the
// selection, scroll (or swipe up/down) rides the elevator to the next ring.

const COLS = 14; // monitors around one ring
const ROWS = 3;
const PER_RING = COLS * ROWS;
const STEP = 360 / COLS;
const LIVE_WITHIN = 40; // degrees from straight ahead that play live

const norm = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

function useSize() {
  const [s, set] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const on = () => set({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return s;
}

export function MonitorHall({ onGrid }: { onGrid: () => void }) {
  const roomId = useUi((u) => u.roomId) ?? LOBBY_ID;
  const items = useStore((s) => s.items);
  const customRooms = useStore((s) => s.customRooms);
  const broken = useStore((s) => s.broken);
  const bg = useStore((s) => s.settings.bg);
  const rooms = useMemo(() => allRooms(), [customRooms]); // eslint-disable-line react-hooks/exhaustive-deps
  const isLobby = roomId === LOBBY_ID;
  const room = isLobby ? LOBBY : rooms.map.get(roomId) ?? LOBBY;

  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const list = useMemo(() => {
    const base = isLobby ? items : items.filter((i) => i.room === roomId);
    if (q.trim()) return search(base, rooms.map, q, Infinity, broken).map((h) => h.item);
    return [...base].sort((a, b) => b.createdAt - a.createdAt);
  }, [items, roomId, isLobby, q, rooms, broken]);
  const ids = useMemo(() => list.map((i) => i.id), [list]);

  const ringsTotal = Math.max(1, Math.ceil(list.length / PER_RING));
  const [ring, setRing] = useState(0);
  const [col, setCol] = useState(0);
  const [row, setRow] = useState(1);
  const [dir, setDir] = useState(1);
  useEffect(() => {
    setRing(0);
    setCol(0);
    setRow(1);
  }, [roomId, q]);
  useEffect(() => setRing((r) => Math.min(r, ringsTotal - 1)), [ringsTotal]);

  const inRing = list.slice(ring * PER_RING, ring * PER_RING + PER_RING);
  const colsUsed = Math.max(1, Math.ceil(inRing.length / ROWS));
  const at = (c: number, r: number) => inRing[c * ROWS + r];
  const selected = at(col, row) ?? at(col, 0);

  // --- yaw: where you're facing. Springs to the selected column; drag to look around.
  const yawTarget = useMotionValue(0);
  const yaw = useSpring(yawTarget, { stiffness: 120, damping: 22, mass: 0.9 });
  const [yawNow, setYawNow] = useState(0);
  useEffect(() => yaw.on("change", (v) => setYawNow(v)), [yaw]);
  useEffect(() => {
    // shortest way round to the selected column
    const want = col * STEP;
    const cur = yawTarget.get();
    yawTarget.set(cur + norm(want - cur));
  }, [col, yawTarget]);

  const go = (dc: number, dr: number) => {
    if (!inRing.length) return;
    if (dr) {
      let r = row + dr;
      if (r < 0 || r >= ROWS || !at(col, r)) {
        // fall through the floor / ceiling into the next ring
        const nr = ring + (dr > 0 ? 1 : -1);
        if (nr >= 0 && nr < ringsTotal) {
          setDir(dr > 0 ? 1 : -1);
          setRing(nr);
          setRow(dr > 0 ? 0 : ROWS - 1);
          setCol((c) => Math.min(c, Math.ceil(Math.min(PER_RING, list.length - nr * PER_RING) / ROWS) - 1));
        }
        return;
      }
      setRow(r);
    }
    if (dc) {
      const c = (((col + dc) % colsUsed) + colsUsed) % colsUsed;
      setCol(c);
      if (!at(c, row)) setRow(0);
    }
  };
  const ride = (d: number) => {
    const nr = ring + d;
    if (nr < 0 || nr >= ringsTotal) return;
    setDir(d);
    setRing(nr);
    setCol(0);
    setRow(1);
  };

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
      const typing = (e.target as HTMLElement)?.closest("input,textarea,select");
      if (typing) {
        if (e.key === "Escape" || e.key === "Enter" || e.key === "ArrowDown") (e.target as HTMLElement).blur();
        if (e.key === "Escape" && q) setQ("");
        return;
      }
      const k = e.key;
      if (k === "ArrowLeft" || k === "a") go(-1, 0);
      else if (k === "ArrowRight" || k === "d") go(1, 0);
      else if (k === "ArrowUp" || k === "w") go(0, -1);
      else if (k === "ArrowDown" || k === "s") go(0, 1);
      else if (k === "PageDown") ride(1);
      else if (k === "PageUp") ride(-1);
      else if ((k === "Enter" || k === " ") && selected) inspect(selected.id, ids);
      else if (k === "c" && selected) copyCode(selected);
      else if (k === "p" && selected) copyForClaude(selected);
      else if (k === "g") onGrid();
      else if (k === "Escape" || k === "Backspace") backToMap();
      else if (k === "/") {
        e.preventDefault();
        inputRef.current?.focus();
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // drag to look (snaps to the nearest monitor on release), wheel to ride / turn
  const drag = useRef<{ x: number; y: number; yaw: number; moved: boolean } | null>(null);
  const wheelLock = useRef(0);
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("input,button[data-ui]")) return;
    drag.current = { x: e.clientX, y: e.clientY, yaw: yawTarget.get(), moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6) d.moved = true;
    yawTarget.set(d.yaw - dx * 0.12);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.abs(dy) > 60) return ride(dy < 0 ? 1 : -1); // swipe up = next ring
    if (!d.moved) return;
    const c = Math.round(norm(yawTarget.get()) / STEP);
    const cc = ((c % COLS) + COLS) % COLS;
    const snapped = Math.min(cc, colsUsed - 1);
    yawTarget.set(yawTarget.get() + norm(snapped * STEP - yawTarget.get()));
    setCol(snapped);
  };
  const onWheel = (e: React.WheelEvent) => {
    if ((e.target as HTMLElement).closest("input")) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      yawTarget.set(yawTarget.get() + e.deltaX * 0.08);
      return;
    }
    const now = performance.now();
    if (now < wheelLock.current || Math.abs(e.deltaY) < 12) return;
    wheelLock.current = now + 650;
    ride(e.deltaY > 0 ? 1 : -1);
  };
  const suppressClick = useRef(false);

  // --- geometry
  const { w: vw, h: vh } = useSize();
  const W = Math.round(Math.max(118, Math.min(224, vw * 0.17, (vh - 330) / ROWS / 0.74)));
  const H = Math.round(W * 0.64);
  const GAPX = Math.round(W * 0.12);
  const GAPY = Math.round(H * 0.3);
  const R = (COLS * (W + GAPX)) / (2 * Math.PI);
  const P = R * 0.98;

  return (
    <motion.div
      className="absolute inset-0 select-none overflow-hidden"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => {
        suppressClick.current = !!drag.current?.moved;
        onPointerUp(e);
      }}
      onWheel={onWheel}
      style={{ touchAction: "none", background: "radial-gradient(120% 80% at 50% 38%, #ffffff 0%, #f3f4f7 55%, #e4e6ec 100%)" }}
    >
      <VoidFloor />
      <CodeRain key={roomId} seedText={list.slice(0, 12).map((i) => i.code).join(" ")} />

      {/* the ring */}
      <div className="absolute inset-0" style={{ perspective: P, perspectiveOrigin: `50% ${vw < 640 ? 56 : 46}%` }}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={ring + ":" + roomId + ":" + q}
            custom={dir}
            variants={{
              // no opacity here: it would flatten the 3D ring while it moves
              enter: (d: number) => ({ y: d * vh * 1.1 }),
              center: { y: 0 },
              exit: (d: number) => ({ y: -d * vh * 1.1 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 140, damping: 22 }}
            className={"absolute left-1/2 " + (vw < 640 ? "top-[56%]" : "top-[46%]")}
            style={{ transformStyle: "preserve-3d" }}
          >
            <RingSpin yaw={yaw} P={P}>
              {Array.from({ length: COLS }, (_, c) => {
                const angle = c * STEP;
                const rel = norm(-angle + yawNow);
                const visible = Math.abs(rel) < 72;
                if (!visible) return null;
                const slots = Array.from({ length: ROWS }, (_, r) => at(c, r));
                return (
                  <div
                    key={c}
                    className="absolute"
                    style={{
                      width: W,
                      height: ROWS * H + (ROWS - 1) * GAPY,
                      left: -W / 2,
                      top: -(ROWS * H + (ROWS - 1) * GAPY) / 2,
                      transform: `rotateY(${-angle}deg) translateZ(${-R}px)`,
                      transformStyle: "preserve-3d",
                    }}
                  >
                    {/* the rack flies in out of the white, nearest first */}
                    <motion.div
                      initial={{ z: -2600, opacity: 0 }}
                      animate={{ z: 0, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 160, damping: 17, delay: 0.25 + Math.min(Math.abs(rel), 80) * 0.006 }}
                      className="absolute inset-0"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <span className="absolute -inset-x-2 -bottom-10 -top-6 border-x-[3px] border-fg/80" />
                      <span className="absolute -inset-x-2 -bottom-10 h-[3px] bg-fg/80" />
                      {slots.map((it, r) => (
                        <div key={r} className="absolute left-0 w-full" style={{ top: r * (H + GAPY), height: H, transformStyle: "preserve-3d" }}>
                          {it ? (
                            <Monitor
                              item={it}
                              live={Math.abs(rel) < LIVE_WITHIN}
                              bg={bg}
                              selected={c === col && r === row}
                              number={ring * PER_RING + c * ROWS + r + 1}
                              onClick={() => {
                                if (suppressClick.current) return;
                                if (c === col && r === row) inspect(it.id, ids);
                                else {
                                  setCol(c);
                                  setRow(r);
                                }
                              }}
                            />
                          ) : (
                            <div className="h-full w-full border border-dashed border-fg/15" />
                          )}
                        </div>
                      ))}
                    </motion.div>
                  </div>
                );
              })}
            </RingSpin>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* title */}
      <div className="pointer-events-none absolute left-4 top-24 z-10 bg-paper/85 px-4 pb-3 pt-4 shadow-[0_20px_40px_-30px_rgba(13,13,20,.6)] backdrop-blur-sm sm:left-8">
        <motion.h1
          key={room.id}
          initial={{ x: -80, opacity: 0, skewX: -20 }}
          animate={{ x: 0, opacity: 1, skewX: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="glitch-title text-[clamp(30px,7vw,96px)]!"
          data-text={room.name}
        >
          {room.name}
        </motion.h1>
        <div className="mt-3 flex items-center gap-2">
          <span className="roof-count text-[11px]!">{list.length} components</span>
          <span className="roof-count bg-hot! text-[11px]!">
            ring {ring + 1}/{ringsTotal}
          </span>
        </div>
      </div>

      {/* elevator */}
      {ringsTotal > 1 && (
        <div className="absolute right-4 top-1/2 z-10 flex -translate-y-1/2 flex-col items-center gap-2 sm:right-8">
          <button data-ui onClick={() => ride(-1)} disabled={ring === 0} className="grid h-9 w-9 place-items-center bg-fg text-paper disabled:opacity-20" title="Previous ring (PageUp)">
            <Icon name="chevronRight" size={16} className="-rotate-90" />
          </button>
          {Array.from({ length: ringsTotal }, (_, i) => (
            <button
              data-ui
              key={i}
              onClick={() => {
                setDir(i > ring ? 1 : -1);
                setRing(i);
                setCol(0);
                setRow(1);
              }}
              className={"h-2.5 transition-all " + (i === ring ? "w-7 bg-hot" : "w-2.5 bg-fg/25 hover:bg-fg/50")}
              title={`Ring ${i + 1}`}
            />
          ))}
          <button data-ui onClick={() => ride(1)} disabled={ring === ringsTotal - 1} className="grid h-9 w-9 place-items-center bg-fg text-paper disabled:opacity-20" title="Next ring (PageDown)">
            <Icon name="chevronRight" size={16} className="rotate-90" />
          </button>
        </div>
      )}

      {/* bottom: what you're looking at + search */}
      <div className="absolute inset-x-0 bottom-4 z-20 mx-auto w-[min(720px,calc(100%-24px))]">
        <AnimatePresence mode="popLayout">
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ y: 14, opacity: 0, skewX: -8 }}
              animate={{ y: 0, opacity: 1, skewX: 0 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="mb-2 flex items-center gap-2"
            >
              <span className="min-w-0 truncate bg-fg px-3 py-2 font-display text-[15px] font-bold italic uppercase tracking-tight text-paper">{selected.name}</span>
              <button data-ui onClick={() => copyCode(selected)} className="bg-paper px-3 py-2 text-[12px] font-semibold uppercase tracking-wider text-fg ring-1 ring-fg/10 hover:bg-hot hover:text-paper">
                Copy <kbd className="ml-1">C</kbd>
              </button>
              <button data-ui onClick={() => copyForClaude(selected)} className="hidden bg-paper px-3 py-2 text-[12px] font-semibold uppercase tracking-wider text-fg ring-1 ring-fg/10 hover:bg-hot hover:text-paper sm:block">
                For Claude <kbd className="ml-1">P</kbd>
              </button>
              <button data-ui onClick={() => inspect(selected.id, ids)} className="bg-hot px-3 py-2 text-[12px] font-semibold uppercase tracking-wider text-paper hover:bg-fg">
                Open ↵
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex items-center gap-2 bg-paper p-2 shadow-[0_20px_50px_-24px_rgba(13,13,20,.5)] ring-1 ring-fg/10">
          <Icon name="search" size={17} className="ml-2 text-ink-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${room.name}…  (#tag, is:fav, -word)`}
            className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-ink-400"
          />
          {q && (
            <button data-ui onClick={() => setQ("")} className="px-2 text-[12px] font-semibold uppercase text-hot">
              Reset
            </button>
          )}
          <button data-ui onClick={onGrid} className="flex h-10 items-center gap-1.5 bg-fg px-3 text-[12px] font-semibold uppercase tracking-wider text-paper hover:bg-hot" title="Grid view (G)">
            <Icon name="grid" size={15} /> <span className="hidden sm:inline">Grid</span>
          </button>
        </div>
        <p className="mt-2 hidden text-center font-mono text-[10.5px] uppercase tracking-[0.2em] text-ink-400 sm:block">
          ← → turn · ↑ ↓ pick · scroll ride · ↵ open · esc out
        </p>
      </div>

      {!list.length && (
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="glitch-title text-[56px]!" data-text={q ? "No match" : "Empty"}>
              {q ? "No match" : "Empty"}
            </p>
            <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.2em] text-ink-400">{q ? "try fewer words" : "paste code anywhere to fill this warehouse"}</p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function RingSpin({ yaw, P, children }: { yaw: ReturnType<typeof useSpring>; P: number; children: React.ReactNode }) {
  // Put the ring's centre at the viewer, then turn the whole ring.
  const transform = useTransform(yaw, (v) => `translateZ(${P}px) rotateY(${v}deg)`);
  return (
    <motion.div className="absolute left-0 top-0" style={{ transformStyle: "preserve-3d", transform }}>
      {children}
    </motion.div>
  );
}

function Monitor({ item, live, bg, selected, number, onClick }: { item: Item; live: boolean; bg: "dark" | "light" | "grid"; selected: boolean; number: number; onClick: () => void }) {
  const [hover, setHover] = useState(false);
  return (
    <motion.button
      onClick={onClick}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      animate={{ z: selected ? 46 : hover ? 22 : 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group relative block h-full w-full text-left"
      style={{ transformStyle: "preserve-3d" }}
    >
      <div
        className={"absolute inset-0 overflow-hidden bg-[#0d0d14] p-[5px] transition-shadow " + (selected ? "shadow-[0_0_0_4px_#ff2a3d,0_30px_60px_-20px_rgba(255,42,61,.55)]" : "shadow-[0_18px_40px_-22px_rgba(13,13,20,.7)]")}
      >
        <div className="relative h-full w-full overflow-hidden bg-[#08080c]">
          {live ? (
            <div className="absolute inset-0">
              <LivePreview item={item} viewport={item.viewport} bg={bg} thumb className="h-full w-full" />
            </div>
          ) : (
            <pre className="absolute inset-0 overflow-hidden p-2 font-mono text-[7px] leading-[1.35] text-[#ff2a3d]/60">{item.code.slice(0, 600)}</pre>
          )}
          {/* scanlines + glass */}
          <span className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(255,255,255,.035)_0_1px,transparent_1px_3px)]" />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent" />
        </div>
      </div>
      <span className={"absolute -bottom-6 left-0 flex max-w-full items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] " + (selected ? "text-hot" : "text-fg/60")}>
        <span className="font-bold">{String(number).padStart(3, "0")}</span>
        <span className="truncate">{item.name}</span>
      </span>
    </motion.button>
  );
}

function VoidFloor() {
  // a faint horizon and floor grid so the white has depth
  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="absolute inset-x-0 top-[63%] h-px bg-fg/10" />
      <div
        className="absolute inset-x-[-50%] bottom-0 top-[63%] origin-top opacity-50"
        style={{
          transform: "perspective(500px) rotateX(62deg)",
          backgroundImage: "linear-gradient(rgba(13,13,20,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(13,13,20,.07) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "linear-gradient(to bottom, black, transparent 85%)",
        }}
      />
    </div>
  );
}

/** A short burst of falling characters (taken from the room's own code) when you walk in. */
function CodeRain({ seedText }: { seedText: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = (c.width = window.innerWidth * dpr);
    const h = (c.height = window.innerHeight * dpr);
    const g = c.getContext("2d")!;
    const chars = (seedText.replace(/\s+/g, "") || "01<>/{}=").slice(0, 4000);
    const size = 15 * dpr;
    const cols = Math.ceil(w / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    const speed = Array.from({ length: cols }, () => 0.6 + Math.random() * 0.9);
    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      g.fillStyle = "rgba(255,255,255,0.22)";
      g.fillRect(0, 0, w, h);
      g.font = `600 ${size}px "JetBrains Mono", monospace`;
      for (let i = 0; i < cols; i++) {
        const y = drops[i] * size;
        const ch = chars[(Math.random() * chars.length) | 0];
        g.fillStyle = Math.random() < 0.08 ? "#ff2a3d" : "#0d0d14";
        g.fillText(ch, i * size, y);
        drops[i] += speed[i] * 1.6;
      }
      if (t < 1.15) raf = requestAnimationFrame(frame);
      else setDone(true);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <motion.canvas
      ref={ref}
      initial={{ opacity: 1 }}
      animate={{ opacity: done ? 0 : 1 }}
      transition={{ duration: 0.5 }}
      className="pointer-events-none absolute inset-0 z-30 h-full w-full"
    />
  );
}
