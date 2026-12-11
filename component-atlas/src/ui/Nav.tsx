import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { allRooms, useStore } from "../lib/store";
import { enterRoom, goHome, openAdd, openSearch, setUi, setView, showCollection, useUi } from "../lib/ui";
import { LOBBY_ID } from "../rooms";
import { Icon } from "../components/Icon";
import { BAR_H, DarkMenu, FONT, Glyph, night, SIDE_GAP, SIDE_PANEL, spring, useWide, type MenuItem } from "./kit";
import { startBuild } from "./Switcher";
import { J } from "./icons";

// Navigation, built on one rule (Hick's law): every screen shows where you are and the few
// things you can do next, nothing else.
//   wide screens: a docked dark sidebar — places on top, warehouses below, one Add at the bottom
//   phones:       a slim bar — back · where you are · search · add — and the same panel as a drawer

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

/** Atlas's mark: three boxes on a shelf, the middle one pulled forward. */
export function Mark({ color = "#111", size = 20 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden>
      <rect x="2" y="9" width="6.5" height="6.5" rx="1.6" fill={color} />
      <rect x="9.75" y="4" width="6.5" height="11.5" rx="1.6" fill={color} />
      <rect x="17.5" y="9" width="6.5" height="6.5" rx="1.6" fill={color} />
      <rect x="2" y="18.5" width="22" height="3.5" rx="1.75" fill={color} />
    </svg>
  );
}

type RoomRow = { id: string; name: string; icon: string; count: number };

/** Warehouses with their counts, plus Unsorted when anything is loose. */
function useRooms() {
  const items = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  return useMemo(() => {
    const counts = new Map<string, number>();
    for (const it of items) counts.set(it.room, (counts.get(it.room) ?? 0) + 1);
    const rows: RoomRow[] = allRooms().all.map((r) => ({ id: r.id, name: r.name, icon: r.icon, count: counts.get(r.id) ?? 0 }));
    const loose = counts.get(LOBBY_ID);
    if (loose) rows.push({ id: LOBBY_ID, name: "Unsorted", icon: "box", count: loose });
    const recent = Math.min(24, items.filter((i) => i.openedAt > 0).length);
    const saved = items.filter((i) => i.favorite).length;
    return { rows, recent, saved, total: items.length };
  }, [items, custom]);
}

// ---------- rows ----------
function Row({
  icon,
  label,
  count,
  active,
  onClick,
  group,
  sub,
}: {
  icon?: ReactNode;
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
  group: string;
  sub?: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className="nav-row"
      data-active={active ? 1 : 0}
      aria-current={active ? "page" : undefined}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        height: sub ? 40 : 48,
        padding: sub ? "0 16px 0 48px" : "0 16px",
        border: "none",
        borderRadius: 999,
        background: "transparent",
        color: active || !sub ? night.text : night.sub,
        fontFamily: FONT,
        fontSize: sub ? 14 : 15.5,
        fontWeight: active ? 600 : 500,
        textAlign: "left",
        cursor: "pointer",
      }}
    >
      {active && <motion.span layoutId={"nav-" + group} transition={spring} style={{ position: "absolute", inset: 0, borderRadius: 999, background: sub ? night.hover : night.active, zIndex: 0 }} />}
      {icon && <span style={{ position: "relative", display: "grid", flex: "none", width: 20, placeItems: "center", color: active ? night.text : night.sub }}>{icon}</span>}
      {sub && <span style={{ position: "absolute", left: 34, top: "50%", width: 5, height: 5, marginTop: -2.5, borderRadius: 9, background: active ? night.text : night.faint }} />}
      <span style={{ position: "relative", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      {count !== undefined && (
        <span style={{ position: "relative", flex: "none", fontSize: 12.5, fontWeight: 500, color: active ? night.sub : night.faint, fontVariantNumeric: "tabular-nums" }}>{count.toLocaleString()}</span>
      )}
    </motion.button>
  );
}

function ViewSwitch() {
  const view = useUi((u) => u.view);
  return (
    <div role="radiogroup" aria-label="View" style={{ display: "flex", padding: 4, borderRadius: 999, background: night.raised, gap: 2 }}>
      {(["grid", "slider"] as const).map((v) => {
        const on = view === v;
        return (
          <button
            key={v}
            role="radio"
            aria-checked={on}
            onClick={() => setView(v)}
            style={{ position: "relative", flex: 1, height: 38, border: "none", borderRadius: 999, background: "transparent", color: on ? night.text : night.sub, fontFamily: FONT, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            {on && <motion.span layoutId="nav-view" transition={spring} style={{ position: "absolute", inset: 0, borderRadius: 999, background: night.hover }} />}
            <span style={{ position: "relative", display: "grid" }}>
              <Glyph name={v === "grid" ? "grid" : "stack"} size={15} stroke={2.1} />
            </span>
            <span style={{ position: "relative" }}>{v === "grid" ? "Grid" : "Slider"}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The panel itself: shared by the docked sidebar and the phone drawer. */
function Panel({ onClose }: { onClose?: () => void }) {
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => u.roomId);
  const collection = useUi((u) => u.collection);
  const collections = useUi((u) => u.collections);
  const { rows, recent, saved, total } = useRooms();
  const inRoom = screen === "room";
  const home = (c: string) => !inRoom && (collection ?? "rooms") === c;
  const room = inRoom ? rows.find((r) => r.id === roomId) : undefined;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, color: night.text, fontFamily: FONT }}>
      {/* who/where */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 8px 14px" }}>
        <span style={{ width: 30, height: 30, borderRadius: 9, background: "#fff", display: "grid", placeItems: "center", flex: "none" }}>
          <Mark size={18} />
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "block", fontSize: 15, fontWeight: 650, letterSpacing: "-0.01em" }}>Component Atlas</span>
          <span style={{ display: "block", fontSize: 12, color: night.faint, marginTop: 1 }}>{total.toLocaleString()} components</span>
        </span>
        {onClose && (
          <button onClick={onClose} aria-label="Close menu" style={{ width: 34, height: 34, borderRadius: 999, border: "none", background: night.raised, color: night.sub, display: "grid", placeItems: "center", cursor: "pointer" }}>
            <Glyph name="close" size={16} stroke={2.4} />
          </button>
        )}
      </div>

      {/* search */}
      <motion.button
        onClick={() => {
          onClose?.();
          openSearch();
        }}
        whileTap={{ scale: 0.98 }}
        style={{ display: "flex", alignItems: "center", gap: 12, height: 48, padding: "0 12px 0 16px", marginBottom: 10, border: "none", borderRadius: 999, background: night.raised, color: night.sub, fontFamily: FONT, fontSize: 15, cursor: "text", textAlign: "left" }}
      >
        <Glyph name="search" size={17} stroke={2.2} />
        <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Search</span>
        <kbd style={{ fontFamily: FONT, fontSize: 11.5, color: night.faint, padding: "3px 8px", borderRadius: 999, background: night.hover }}>{isMac ? "⌘K" : "Ctrl K"}</kbd>
      </motion.button>

      {/* places */}
      <div style={{ display: "grid", gap: 2 }}>
        <Row group="top" icon={<J name="home" size={18} />} label="All warehouses" count={rows.length} active={home("rooms")} onClick={() => goHome("rooms")} />
        {recent > 0 && <Row group="top" icon={<J name="clock" size={18} />} label="Recent" count={recent} active={home("recent")} onClick={() => goHome("recent")} />}
        {saved > 0 && <Row group="top" icon={<J name="star" size={18} />} label="Saved" count={saved} active={home("saved")} onClick={() => goHome("saved")} />}
      </div>

      {/* warehouses */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 6px 6px 16px" }}>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: night.faint, display: "flex", alignItems: "center", gap: 4 }}>
          Warehouses <Glyph name="chevron" size={12} stroke={2.6} />
        </span>
        <motion.button
          onClick={() => {
            onClose?.();
            startBuild();
          }}
          aria-label="New warehouse"
          title="New warehouse"
          whileHover={{ backgroundColor: night.hover, color: night.text }}
          whileTap={{ scale: 0.9 }}
          style={{ width: 34, height: 34, borderRadius: 999, border: "none", background: "transparent", color: night.sub, display: "grid", placeItems: "center", cursor: "pointer" }}
        >
          <Glyph name="plus" size={17} stroke={2.4} />
        </motion.button>
      </div>
      <div className="nav-scroll" style={{ flex: 1, minHeight: 0, overflowY: "auto", margin: "0 -6px", padding: "0 6px 16px", maskImage: "linear-gradient(#000 calc(100% - 28px), transparent)", WebkitMaskImage: "linear-gradient(#000 calc(100% - 28px), transparent)" }}>
        <div style={{ display: "grid", gap: 2 }}>
          {rows.map((r) => {
            const on = inRoom && r.id === roomId;
            return (
              <div key={r.id}>
                <Row group="room" icon={<Icon name={r.icon} size={17} strokeWidth={1.9} />} label={r.name} count={r.count} active={on} onClick={() => enterRoom(r.id)} />
                {/* the open warehouse unfolds its shelves */}
                <AnimatePresence initial={false}>
                  {on && collections.length > 1 && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ ...spring, opacity: { duration: 0.15 } }} style={{ overflow: "hidden" }}>
                      <div style={{ display: "grid", gap: 1, padding: "2px 0 4px" }}>
                        {collections.map((c, i) => (
                          <Row key={c.id} sub group="shelf" label={i === 0 ? "Everything" : c.label} count={c.count} active={collection === c.id} onClick={() => showCollection(c.id)} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* one way to add, labelled with where it goes */}
      <div style={{ display: "grid", gap: 8, paddingTop: 10 }}>
        <ViewSwitch />
        <motion.button
          onClick={() => {
            onClose?.();
            openAdd(roomId && inRoom ? roomId : undefined);
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          style={{ height: 50, borderRadius: 999, border: "none", background: "#fff", color: "#111", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: FONT, fontSize: 15.5, fontWeight: 600, cursor: "pointer", minWidth: 0 }}
        >
          <J name="upload" size={18} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{room ? `Add to ${room.name}` : "Add component"}</span>
        </motion.button>
      </div>
      <style>{`
        .nav-row[data-active="0"]:hover { background: ${night.hover} !important; }
        .nav-scroll { scrollbar-width: thin; scrollbar-color: #3a3a3d transparent; }
      `}</style>
    </div>
  );
}

// ---------- wide: docked sidebar ----------
function Sidebar() {
  const hidden = useUi((u) => u.switching);
  return (
    <AnimatePresence>
      {!hidden && (
        <motion.nav
          aria-label="Warehouses"
          initial={{ x: -SIDE_PANEL - 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -SIDE_PANEL - 40, opacity: 0 }}
          transition={spring}
          style={{
            position: "fixed",
            zIndex: 150,
            left: SIDE_GAP,
            top: SIDE_GAP,
            bottom: SIDE_GAP,
            width: SIDE_PANEL,
            padding: 10,
            borderRadius: 28,
            background: night.panel,
            boxShadow: "0 20px 50px rgba(0,0,0,0.18)",
          }}
        >
          <Panel />
        </motion.nav>
      )}
    </AnimatePresence>
  );
}

// ---------- phones: two dark circles, like a video player's top bar ----------
/** The bar's circle: slate, white solid icon, springy press. */
export const SLATE = "#242d34";
function DarkCircle({ children, label, onClick, active }: { children: ReactNode; label: string; onClick: () => void; active?: boolean }) {
  return (
    <motion.button
      onClick={onClick}
      aria-label={label}
      title={label}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.86 }}
      transition={spring}
      style={{ width: 46, height: 46, flex: "none", borderRadius: 999, border: "none", background: active ? "#34404a" : SLATE, color: "#fff", display: "grid", placeItems: "center", cursor: "pointer", boxShadow: "0 6px 16px rgba(0,0,0,0.12)" }}
    >
      {children}
    </motion.button>
  );
}

/** ⋮ drawn solid; the dots hop one after another when the menu opens. */
function Kebab({ open }: { open: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      {[5, 12, 19].map((cy, i) => (
        <motion.circle
          key={cy}
          cx={12}
          cy={cy}
          r={2.3}
          fill="currentColor"
          animate={open ? { cy: [cy, cy - 2.2, cy], scale: [1, 1.25, 1] } : { cy, scale: 1 }}
          transition={{ duration: 0.42, delay: open ? i * 0.06 : 0, ease: "easeOut" }}
        />
      ))}
    </svg>
  );
}

function PhoneBar() {
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => u.roomId);
  const view = useUi((u) => u.view);
  const collection = useUi((u) => u.collection);
  const collections = useUi((u) => u.collections);
  const hidden = useUi((u) => u.switching);
  const { rows, total } = useRooms();
  const [menu, setMenu] = useState(false);
  const inRoom = screen === "room";
  const room = inRoom ? rows.find((r) => r.id === roomId) : undefined;
  const shelf = collections.find((c) => c.id === collection);
  const title = room ? room.name : shelf && shelf.id !== "rooms" ? shelf.label : "Warehouses";
  const count = room ? room.count : total;

  // everything else lives one tap away, in the dark menu
  const rowsMenu: MenuItem[] = [
    { label: "Search", icon: "search", run: openSearch },
    { label: room ? `Add to ${room.name}` : "Add component", icon: "upload", run: () => openAdd(inRoom ? (roomId ?? undefined) : undefined) },
    { label: "New warehouse", icon: "cube", run: startBuild },
    ...(inRoom ? [{ label: "Switch warehouse", icon: "folder", run: () => setUi({ drawer: true }) }] : []),
    { label: view === "grid" ? "Slider view" : "Grid view", icon: "toggle", run: () => setView(view === "grid" ? "slider" : "grid") },
  ];

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.header
          initial={{ y: -BAR_H, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -BAR_H, opacity: 0 }}
          transition={spring}
          style={{ position: "fixed", zIndex: 150, top: 0, left: 0, right: 0, height: BAR_H, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", background: view === "slider" ? "#fff" : "#f0f0f0", transition: "background .4s ease", fontFamily: FONT }}
        >
          {/* left: home from inside a warehouse, the warehouse list from home */}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={inRoom ? "home" : "list"} initial={{ scale: 0.5, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.5, opacity: 0, rotate: 30 }} transition={spring}>
              {inRoom ? (
                <DarkCircle label="All warehouses" onClick={() => goHome()}>
                  <J name="home" size={22} />
                </DarkCircle>
              ) : (
                <DarkCircle label="Warehouses" onClick={() => setUi({ drawer: true })}>
                  <J name="folder" size={22} />
                </DarkCircle>
              )}
            </motion.div>
          </AnimatePresence>

          {/* where you are; tap to jump anywhere */}
          <button onClick={() => setUi({ drawer: true })} aria-label="Open navigation" style={{ flex: 1, minWidth: 0, height: 46, border: "none", background: "none", padding: 0, textAlign: "center", fontFamily: FONT, cursor: "pointer", color: "#111", overflow: "hidden" }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={title} initial={{ y: 14, opacity: 0, filter: "blur(4px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} exit={{ y: -14, opacity: 0, filter: "blur(4px)" }} transition={{ ...spring, filter: { duration: 0.2 } }} style={{ display: "block", lineHeight: 1.2 }}>
                <span style={{ display: "block", fontSize: 16, fontWeight: 650, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
                <span style={{ display: "block", fontSize: 12, color: "#8e8e93", whiteSpace: "nowrap" }}>{count.toLocaleString()} components</span>
              </motion.span>
            </AnimatePresence>
          </button>

          <div style={{ position: "relative", flex: "none" }}>
            <DarkCircle label="More" active={menu} onClick={() => setMenu((m) => !m)}>
              <Kebab open={menu} />
            </DarkCircle>
            <DarkMenu open={menu} items={rowsMenu} onClose={() => setMenu(false)} origin="top right" style={{ top: 56, right: 0 }} />
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}

function Drawer() {
  const open = useUi((u) => u.drawer);
  const close = () => setUi({ drawer: false });
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: "fixed", inset: 0, zIndex: 320, background: "rgba(0,0,0,0.38)", backdropFilter: "blur(2px)" }} />
          <motion.nav
            key="drawer"
            aria-label="Warehouses"
            initial={{ x: "-104%" }}
            animate={{ x: 0 }}
            exit={{ x: "-104%" }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0.6, right: 0 }}
            onDragEnd={(_, i) => (i.offset.x < -70 || i.velocity.x < -400) && close()}
            style={{ position: "fixed", zIndex: 330, left: 8, top: 8, bottom: 8, width: "min(320px, calc(100vw - 48px))", padding: 10, borderRadius: 28, background: night.panel, boxShadow: "0 24px 60px rgba(0,0,0,0.35)", touchAction: "pan-y" }}
          >
            <Panel onClose={close} />
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}

/** The app's navigation: sidebar on wide screens, bar + drawer on phones. */
export function Nav() {
  const wide = useWide();
  useEffect(() => {
    if (wide) setUi({ drawer: false });
  }, [wide]);
  return wide ? (
    <Sidebar />
  ) : (
    <>
      <PhoneBar />
      <Drawer />
    </>
  );
}
