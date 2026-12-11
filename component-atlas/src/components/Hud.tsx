import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "framer-motion";
import { dismissToast, useStore } from "../lib/store";
import { backToMap, enterRoom, setUi, useUi } from "../lib/ui";
import { useWorld, world } from "../world/state";
import { allRooms } from "../lib/store";
import { LOBBY_ID } from "../rooms";
import { FONT, islandStyle, islandTransition } from "../finder/ControlBar";

// The demo's header: a two-weight tracked wordmark on the left, a few numbered words on the right.

export function Hud() {
  const count = useStore((s) => s.items.length);
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => u.roomId);
  const mode = useWorld((w) => w.mode);
  const node = useWorld((w) => w.node);
  const switching = useWorld((w) => w.switching);
  const room = roomId ? allRooms().map.get(roomId) : undefined;
  const inRoom = screen === "room";
  const [menu, setMenu] = useState(false);

  const back = inRoom
    ? { label: "STREET", run: backToMap }
    : mode === "orbit"
      ? { label: "STREET", run: () => world.toggleMap("walk") }
      : node.kind === "door"
        ? { label: "BACK", run: () => world.move("down") }
        : null;

  const nav: { label: string; run: () => void; key?: string }[] = [];
  if (back) nav.push({ ...back, key: "Esc" });
  if (inRoom) nav.push({ label: "ADD", run: () => setUi({ add: { room: roomId ?? undefined } }), key: "N" });
  else nav.push({ label: mode === "walk" ? "MAP" : "WALK", run: () => world.toggleMap(), key: "M" });
  nav.push({ label: "SEARCH", run: () => setUi({ palette: true, paletteQuery: "" }), key: "⌘K" });

  const where = inRoom ? (roomId === LOBBY_ID ? "EVERYTHING" : (room?.name ?? "").toUpperCase()) : "STREET";

  return (
    <header
      className={"site-header pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between transition-opacity " + (switching ? "opacity-0" : "")}
      style={{ padding: "20px 32px", fontFamily: FONT }}
    >
      <button onClick={inRoom ? backToMap : undefined} className="pointer-events-auto flex flex-col text-left" style={{ cursor: inRoom ? "pointer" : "default" }}>
        <span className="flex items-center gap-1.5">
          <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "0.12em", color: "#000" }}>COMPONENT</span>
          <span style={{ fontSize: 15, fontWeight: 300, letterSpacing: "0.12em", color: "#000" }}>ATLAS</span>
        </span>
        <span style={{ fontSize: 8, fontWeight: 400, letterSpacing: "0.2em", color: "#999", marginTop: -1 }}>{count.toLocaleString()} PIECES</span>
      </button>

      <nav className="header-nav pointer-events-auto relative flex items-center gap-6">
        {nav.map((n, i) => (
          <NavItem key={n.label} number={String(i + 1).padStart(2, "0")} label={n.label} onClick={n.run} title={n.key} />
        ))}
        <NavItem number={String(nav.length + 1).padStart(2, "0")} label="MORE" onClick={() => setMenu((m) => !m)} active={menu} />
        <span style={{ width: 1, height: 12, background: "rgba(0,0,0,0.15)" }} />
        <span className="max-w-[16ch] truncate" style={{ fontSize: 11, letterSpacing: "0.05em", color: "#000", opacity: 0.4 }}>
          "{where}"
        </span>
        <AnimatePresence>{menu && <Menu key="menu" onClose={() => setMenu(false)} extra={[]} inRoom={inRoom && roomId !== LOBBY_ID} />}</AnimatePresence>
      </nav>

      {/* phones: one word opens everything */}
      <div className="header-mobile pointer-events-auto relative hidden">
        <NavItem number="" label="MENU" onClick={() => setMenu((m) => !m)} active={menu} />
        <AnimatePresence>{menu && <Menu key="menu-m" onClose={() => setMenu(false)} extra={nav} inRoom={inRoom && roomId !== LOBBY_ID} />}</AnimatePresence>
      </div>

      <style>{`
        @media (max-width: 600px) {
          .site-header { padding: 16px 20px !important; }
          .header-nav { display: none !important; }
          .header-mobile { display: block !important; }
        }
      `}</style>
    </header>
  );
}

function NavItem({ label, number, onClick, title, active }: { label: string; number: string; onClick: () => void; title?: string; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex items-baseline gap-1.5 transition-opacity duration-200 hover:!opacity-100"
      style={{ opacity: active ? 1 : 0.6, fontFamily: FONT }}
    >
      {number && <span style={{ fontSize: 9, fontWeight: 400, color: "#999" }}>{number}</span>}
      <span style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.08em", color: "#000" }}>{label}</span>
    </button>
  );
}

/** Everything secondary, in the same glass as the island. */
function Menu({ onClose, extra, inRoom }: { onClose: () => void; extra: { label: string; run: () => void; key?: string }[]; inRoom: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const c = (e: MouseEvent) => !(e.target as HTMLElement).closest("[data-menu]") && onClose();
    window.addEventListener("keydown", k);
    const t = setTimeout(() => window.addEventListener("pointerdown", c), 0);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", k);
      window.removeEventListener("pointerdown", c);
    };
  }, [onClose]);
  const rows: [string, string, () => void][] = [
    ...extra.map((e) => [cap(e.label), e.key ?? "", e.run] as [string, string, () => void]),
    ...(inRoom ? [["Shelves / list", "L", () => window.dispatchEvent(new Event("atlas:view"))] as [string, string, () => void]] : []),
    ["Everything", "", () => enterRoom(LOBBY_ID)],
    ["Build warehouse", "", () => setUi({ roomDialog: {} })],
    ["Settings", "", () => setUi({ settings: true })],
    ["Shortcuts", "?", () => setUi({ help: true })],
  ];
  return (
    <motion.div
      data-menu
      initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)", y: -6 }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)", y: 0 }}
      exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)", y: -6 }}
      transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
      className="absolute right-0 top-8 flex w-56 origin-top-right flex-col p-1.5"
      style={{ ...islandStyle, borderRadius: 22, background: "rgba(255,255,255,0.72)", fontFamily: FONT }}
    >
      {rows.map(([label, key, f]) => (
        <MenuRow
          key={label}
          onClick={() => {
            onClose();
            f();
          }}
          hint={key}
        >
          {label}
        </MenuRow>
      ))}
    </motion.div>
  );
}

const cap = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

function MenuRow({ children, hint, onClick }: { children: ReactNode; hint?: string; onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ backgroundColor: "rgba(0,0,0,0.05)" }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="flex h-10 items-center justify-between rounded-2xl px-3.5 text-left"
      style={{ fontSize: 14, fontWeight: 600, color: "#111" }}
    >
      {children}
      {hint && <span style={{ fontSize: 11, fontWeight: 500, color: "#999" }}>{hint}</span>}
    </motion.button>
  );
}

/** Number that rolls to its new value. */
export function Counter({ value }: { value: number }) {
  const s = useSpring(value, { stiffness: 90, damping: 20 });
  const text = useTransform(s, (v) => Math.round(v).toLocaleString());
  useEffect(() => s.set(value), [s, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

/** Toasts sit top-centre in a small glass pill, like a collapsed island. */
export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex flex-col items-center gap-2" style={{ fontFamily: FONT }}>
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)", y: -10 }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)", y: 0 }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
            transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
            className="pointer-events-auto flex items-center gap-3 py-1.5 pl-4 pr-1.5"
            style={{ ...islandStyle, background: "rgba(255,255,255,0.75)", minHeight: 44 }}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: t.tone === "warn" ? "#FFB000" : "#111" }} />
            <span className="min-w-0 max-w-[60vw] truncate" style={{ fontSize: 13, color: "#111" }}>
              <b style={{ fontWeight: 600 }}>{t.title}</b>
              {t.body && <span style={{ color: "#777" }}> · {t.body}</span>}
            </span>
            {t.action ? (
              <button
                onClick={() => {
                  t.action!.run();
                  dismissToast(t.id);
                }}
                className="h-8 rounded-full bg-black px-4 text-white"
                style={{ fontSize: 13, fontWeight: 600 }}
              >
                {t.action.label}
              </button>
            ) : (
              <span className="w-2.5" />
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
