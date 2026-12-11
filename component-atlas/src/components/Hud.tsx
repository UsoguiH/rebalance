import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "framer-motion";
import { dismissToast, levelFor, useStore, xpOf } from "../lib/store";
import { backToMap, setUi, useUi } from "../lib/ui";
import { useWorld, world } from "../world/state";
import { Icon } from "./Icon";
import { allRooms } from "../lib/store";
import { LOBBY_ID } from "../rooms";

export function Hud() {
  const items = useStore((s) => s.items);
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => u.roomId);
  const mode = useWorld((w) => w.mode);
  const node = useWorld((w) => w.node);
  const xp = xpOf(items);
  const lv = levelFor(xp);
  const room = roomId ? allRooms().map.get(roomId) : undefined;
  const inRoom = screen === "room";

  const back = inRoom ? backToMap : mode === "orbit" ? () => world.toggleMap("walk") : node.kind === "door" ? () => world.move("down") : null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center gap-3 px-5 py-4">
      <AnimatePresence>
        {back && (
          <motion.button
            key="back"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            whileTap={{ scale: 0.9 }}
            onClick={back}
            className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-white text-fg shadow-[0_8px_24px_-10px_rgba(20,22,40,.35)] ring-1 ring-black/5"
            title="Back (Esc)"
          >
            <Icon name="arrowLeft" size={18} />
          </motion.button>
        )}
      </AnimatePresence>
      <button onClick={backToMap} className="pointer-events-auto flex items-center gap-2.5 rounded-[18px] bg-paper/80 p-1 sm:pr-4 shadow-[0_8px_24px_-14px_rgba(20,22,40,.5)] ring-1 ring-black/5 backdrop-blur-md">
        <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-fg shadow-[0_8px_20px_-8px] shadow-hot">
          <svg viewBox="0 0 24 24" className="h-5 w-5">
            <path d="M12 2 4 20l8-4 8 4z" fill="#ff2a3d" />
          </svg>
        </span>
        <span className="hidden font-display text-[21px] font-semibold tracking-tight sm:inline">
          Component<span className="text-hot">Atlas</span>
        </span>
      </button>
      <AnimatePresence>
        {inRoom && (
          <motion.span initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="hidden items-center gap-2 text-sm text-ink-300 md:flex">
            <Icon name="chevronRight" size={14} />
            <span className="font-medium text-fg">{roomId === LOBBY_ID ? "Organize · everything" : room?.name}</span>
          </motion.span>
        )}
      </AnimatePresence>

      <div className="pointer-events-auto ml-auto flex items-center gap-2.5">
        <motion.button
          whileHover={{ rotate: 45 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setUi({ settings: true })}
          title="Settings"
          className="grid h-11 w-11 place-items-center rounded-full bg-hot/10 text-hot ring-1 ring-hot/20"
        >
          <Icon name="settings" size={18} />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => (inRoom ? setUi({ add: { room: roomId ?? undefined } }) : world.toggleMap())}
          className="flex h-11 items-center gap-2 rounded-full bg-hot px-5 text-sm font-semibold text-paper shadow-[0_10px_24px_-10px] shadow-hot"
          title={inRoom ? "Add a component (N)" : "Toggle map (M)"}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={inRoom ? "add" : mode} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="flex items-center gap-2">
              <Icon name={inRoom ? "plus" : mode === "walk" ? "map" : "compass"} size={16} strokeWidth={2.2} />
              {inRoom ? "Add" : mode === "walk" ? "Map" : "Walk"}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <button onClick={() => setUi({ help: true })} title={`Level ${lv.level} · ${xp.toLocaleString()} XP`} className="rounded-full bg-white p-0.5 shadow-[0_8px_24px_-10px_rgba(20,22,40,.35)] ring-1 ring-black/5">
          <LevelRing level={lv.level} progress={lv.progress} />
        </button>
      </div>
    </div>
  );
}

function LevelRing({ level, progress }: { level: number; progress: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const prev = useRef(level);
  const up = level > prev.current;
  useEffect(() => {
    prev.current = level;
  }, [level]);
  return (
    <div className="relative h-9 w-9">
      <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" stroke="#0b0b1014" strokeWidth="3" />
        <motion.circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke="url(#lvl)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          animate={{ strokeDashoffset: c * (1 - progress) }}
          transition={{ type: "spring", stiffness: 80, damping: 18 }}
        />
        <defs>
          <linearGradient id="lvl" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff2a3d" />
            <stop offset="1" stopColor="#0d0d14" />
          </linearGradient>
        </defs>
      </svg>
      <motion.span key={level} initial={up ? { scale: 2, color: "#ff2a3d" } : false} animate={{ scale: 1, color: "#0d0d14" }} className="absolute inset-0 grid place-items-center text-[11px] font-bold">
        {level}
      </motion.span>
    </div>
  );
}

/** Number that rolls to its new value. */
export function Counter({ value }: { value: number }) {
  const s = useSpring(value, { stiffness: 90, damping: 20 });
  const text = useTransform(s, (v) => Math.round(v).toLocaleString());
  useEffect(() => s.set(value), [s, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, transition: { duration: 0.2 } }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className={
              "pointer-events-auto relative flex min-w-[260px] max-w-sm items-start gap-3 overflow-hidden rounded-2xl border p-3.5 pr-4 backdrop-blur-xl " +
              (t.tone === "xp" ? "border-hot/25 bg-paper" : t.tone === "warn" ? "border-amber-400/40 bg-amber-50" : "border-fg/10 bg-ink-850/90")
            }
          >
            {t.tone === "xp" && <motion.span className="absolute inset-0 bg-gradient-to-r from-transparent via-hot/10 to-transparent" initial={{ x: "-100%" }} animate={{ x: "100%" }} transition={{ duration: 1.1 }} />}
            <span
              className={
                "relative grid h-7 w-7 shrink-0 place-items-center rounded-lg " +
                (t.tone === "xp" ? "bg-hot text-paper" : t.tone === "warn" ? "bg-amber-100 text-amber-600" : t.tone === "info" ? "bg-fg/10 text-ink-200" : "bg-emerald-100 text-emerald-600")
              }
            >
              <Icon name={t.tone === "xp" ? "sparkles" : t.tone === "warn" ? "alert" : t.tone === "info" ? "undo" : "check"} size={14} strokeWidth={2.2} />
            </span>
            <div className="relative min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.body && <p className="mt-0.5 text-xs text-ink-300">{t.body}</p>}
            </div>
            {t.action && (
              <button
                onClick={() => {
                  t.action!.run();
                  dismissToast(t.id);
                }}
                className="relative rounded-lg bg-fg/10 px-2.5 py-1 text-xs font-semibold hover:bg-fg/20"
              >
                {t.action.label}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
