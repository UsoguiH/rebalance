import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { allRooms, exportBackup, getState, importBackup, setSettings, toast, useStore, type Backup } from "../lib/store";
import { enterRoom, goHome, openAdd, setUi, startBuild, useUi } from "../lib/ui";
import { usePoster } from "../lib/posters";
import { setLite, useLite, weakDevice } from "../lib/perf";
import { FONT, useWide } from "../ui/kit";
import type { Item } from "../types";
import { Ico } from "./icons";
import { setDirOpen, useDirOpen } from "./dir";

// The ☰ menu: a sheet that floats above the bottom edge (it never touches the screen's sides).
//   three big tiles:  Surprise me · Saved · Insights
//   rows:             Today's pick, New warehouse, backup in and out, Fast mode, dark previews…
//   one green button: Add a component
// Insights is its own floating sheet: what's in the library, what you use, what you never opened.

const C = { ink: "#111", sub: "#6b6b70", faint: "#a3a3a8", tile: "#f4f4f5", line: "#efeff1", green: "#4cc95e" };

// ---------- picks ----------
/** A random component, preferring ones you haven't opened lately. */
export function randomItem(from?: Item[]): Item | undefined {
  const all = from ?? getState().items;
  if (!all.length) return undefined;
  const fresh = all.filter((i) => i.openedAt < Date.now() - 3 * 864e5);
  const pool = fresh.length > 8 ? fresh : all;
  return pool[Math.floor(Math.random() * pool.length)];
}
export function surprise(from?: Item[]) {
  const it = randomItem(from);
  if (!it) return toast("Nothing to pick yet", "Add a component first.", "warn");
  setUi({ menu: false, insights: false, search: false, fullId: it.id });
}
/** The same component all day, a new one tomorrow. */
function todaysPick(items: Item[]): Item | undefined {
  if (!items.length) return undefined;
  const day = new Date().toISOString().slice(0, 10);
  let h = 2166136261;
  for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const sorted = [...items].sort((a, b) => (a.id < b.id ? -1 : 1));
  return sorted[(h >>> 0) % sorted.length];
}

// ---------- the floating sheet ----------
function FloatSheet({ label, onClose, children, footer }: { label: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const drag = useDragControls();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && (e.stopImmediatePropagation(), onClose());
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose]);
  return (
    <>
      <motion.div onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} style={{ position: "fixed", inset: 0, zIndex: 420, background: "rgba(0,0,0,0.32)" }} />
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 421, display: "flex", justifyContent: "center", padding: "10px 10px calc(10px + env(safe-area-inset-bottom))", pointerEvents: "none" }}>
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={label}
          initial={{ y: "105%" }}
          animate={{ y: 0 }}
          exit={{ y: "105%", transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }}
          transition={{ type: "spring", stiffness: 520, damping: 42 }}
          drag="y"
          dragListener={false}
          dragControls={drag}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragEnd={(_, i) => (i.offset.y > 90 || i.velocity.y > 500) && onClose()}
          style={{ pointerEvents: "auto", width: "min(480px, 100%)", maxHeight: "calc(100dvh - 40px)", display: "flex", flexDirection: "column", background: "#fff", borderRadius: 32, color: C.ink, fontFamily: FONT, boxShadow: "0 24px 70px rgba(0,0,0,0.28)" }}
        >
          <div onPointerDown={(e) => drag.start(e)} style={{ flex: "none", padding: "10px 0 6px", display: "grid", placeItems: "center", cursor: "grab", touchAction: "none" }}>
            <span style={{ width: 38, height: 5, borderRadius: 9, background: "#d9d9de" }} />
          </div>
          <div style={{ overflowY: "auto", minHeight: 0, padding: "6px 14px 4px" }}>{children}</div>
          {footer && <div style={{ flex: "none", padding: "10px 14px 14px" }}>{footer}</div>}
        </motion.div>
      </div>
    </>
  );
}

// ---------- ☰ menu ----------
export function MenuSheet() {
  const open = useUi((u) => u.menu);
  return <AnimatePresence>{open && <MenuBody key="menu" />}</AnimatePresence>;
}

function MenuBody() {
  const items = useStore((s) => s.items);
  const bg = useStore((s) => s.settings.bg);
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => (u.screen === "room" ? u.roomId : null));
  const lite = useLite();
  const dir = useDirOpen();
  const file = useRef<HTMLInputElement>(null);
  const close = () => setUi({ menu: false });
  const saved = useMemo(() => items.filter((i) => i.favorite).length, [items]);
  const pick = useMemo(() => todaysPick(items), [items]);

  const restore = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as Backup;
      if (data?.app !== "component-atlas" || !Array.isArray(data.items)) throw new Error("not a backup");
      const { added, duplicates } = importBackup(data);
      toast(added.length ? `${added.length} component${added.length === 1 ? "" : "s"} restored` : "Everything was already here", duplicates ? `${duplicates} already in your library were skipped.` : undefined, added.length ? "ok" : "warn");
      close();
    } catch {
      toast("That file isn't a backup", "Choose a file saved with “Save a backup”.", "warn");
    }
  };

  return (
    <FloatSheet
      label="Menu"
      onClose={close}
      footer={
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => (close(), openAdd(roomId ?? undefined))}
          style={{ width: "100%", height: 54, borderRadius: 16, border: "none", background: C.green, color: "#fff", fontFamily: FONT, fontSize: 18, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}
        >
          <Ico name="plus" size={20} color="#fff" stroke={2.4} /> Add a component
        </motion.button>
      }
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        <Tile icon="dice" label="Surprise me" sub="A random pick" onClick={() => surprise()} delay={0} />
        <Tile icon="bookmark" label="Saved" sub={`${saved} kept`} onClick={() => (close(), goHome("saved"))} delay={1} />
        <Tile icon="chart" label="Insights" sub="Your library" onClick={() => setUi({ menu: false, insights: true })} delay={2} />
      </div>

      <div style={{ marginTop: 10 }}>
        {pick && <PickRow item={pick} />}
        <Row icon="folderPlus" label="New warehouse" onClick={() => (close(), startBuild())} chevron />
        {screen === "home" && <Row icon="layers" label="Show warehouses" toggle={{ on: dir, set: setDirOpen }} />}
        <Row icon="bolt" label="Fast mode" sub={lite ? "Less motion, lighter pictures" : weakDevice ? "Recommended for this phone" : "For older or slower phones"} toggle={{ on: lite, set: setLite }} />
        <Row icon="sun" label="Dark previews" sub="Background behind components" toggle={{ on: bg !== "light", set: (v) => setSettings({ bg: v ? "dark" : "light" }) }} />
        <Row icon="download" label="Save a backup" sub={`${items.length.toLocaleString()} components in one file`} onClick={() => (exportBackup(), toast("Backup saved", "Keep the file somewhere safe."))} />
        <Row icon="upload" label="Restore a backup" sub="Bring a saved file back in" onClick={() => file.current?.click()} />
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])} />
      </div>
    </FloatSheet>
  );
}

function Tile({ icon, label, sub, onClick, delay }: { icon: string; label: string; sub: string; onClick: () => void; delay: number }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 600, damping: 40, delay: 0.04 + delay * 0.03 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      style={{ minHeight: 104, padding: "14px 12px 12px 14px", borderRadius: 22, border: "none", background: C.tile, display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-start", textAlign: "left", fontFamily: FONT, color: C.ink, cursor: "pointer" }}
    >
      <Ico name={icon} size={22} color="#111" stroke={1.9} />
      <span>
        <span style={{ display: "block", fontSize: 16, fontWeight: 600, lineHeight: 1.2 }}>{label}</span>
        <span style={{ display: "block", fontSize: 12.5, color: C.faint, marginTop: 2 }}>{sub}</span>
      </span>
    </motion.button>
  );
}

function Row({ icon, label, sub, onClick, chevron, toggle, badge }: { icon: string; label: string; sub?: string; onClick?: () => void; chevron?: boolean; toggle?: { on: boolean; set: (v: boolean) => void }; badge?: string }) {
  const act = toggle ? () => toggle.set(!toggle.on) : onClick;
  return (
    <button
      onClick={act}
      role={toggle ? "switch" : undefined}
      aria-checked={toggle ? toggle.on : undefined}
      className="atlas-row"
      style={{ width: "100%", minHeight: 56, padding: "8px 10px", borderRadius: 16, border: "none", background: "none", display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, color: C.ink, textAlign: "left", cursor: "pointer" }}
    >
      <span style={{ width: 36, height: 36, flex: "none", borderRadius: 12, background: C.tile, display: "grid", placeItems: "center" }}>
        <Ico name={icon} size={19} color="#111" stroke={1.9} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 500 }}>
          {label}
          {badge && <span style={{ height: 20, padding: "0 8px", borderRadius: 999, background: "rgba(76,201,94,0.16)", color: "#2f9a40", fontSize: 11.5, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>{badge}</span>}
        </span>
        {sub && <span style={{ display: "block", fontSize: 13, color: C.faint, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</span>}
      </span>
      {toggle ? (
        <span style={{ width: 44, height: 26, flex: "none", borderRadius: 999, background: toggle.on ? "#111" : "#dcdce0", position: "relative", transition: "background .15s" }}>
          <motion.span animate={{ x: toggle.on ? 18 : 0 }} transition={{ type: "spring", stiffness: 700, damping: 38 }} style={{ position: "absolute", top: 3, left: 3, width: 20, height: 20, borderRadius: 999, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
        </span>
      ) : chevron || onClick ? (
        <Ico name="chevronRight" size={18} color="#b4b4b9" stroke={2} />
      ) : null}
    </button>
  );
}

/** Today's pick: the row shows the component's own picture. */
function PickRow({ item }: { item: Item }) {
  const bg = useStore((s) => s.settings.bg);
  const poster = usePoster(item, bg, 20);
  return (
    <button
      onClick={() => setUi({ menu: false, fullId: item.id })}
      className="atlas-row"
      style={{ width: "100%", minHeight: 64, padding: "8px 10px", borderRadius: 16, border: "none", background: "none", display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, color: C.ink, textAlign: "left", cursor: "pointer" }}
    >
      <span style={{ width: 36, height: 48, flex: "none", borderRadius: 10, overflow: "hidden", background: poster.url ? "#fff" : C.tile, boxShadow: "0 0 0 1px rgba(0,0,0,0.06)", display: "grid", placeItems: "center" }}>
        {poster.url ? <img src={poster.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} /> : <Ico name="spark" size={18} color="#111" />}
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 500 }}>
          Today’s pick
          <span style={{ height: 20, padding: "0 8px", borderRadius: 999, background: "rgba(76,201,94,0.16)", color: "#2f9a40", fontSize: 11.5, fontWeight: 700, display: "inline-flex", alignItems: "center" }}>New daily</span>
        </span>
        <span style={{ display: "block", fontSize: 13, color: C.faint, marginTop: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</span>
      </span>
      <Ico name="chevronRight" size={18} color="#b4b4b9" stroke={2} />
    </button>
  );
}

// ---------- insights ----------
export function InsightsSheet() {
  const open = useUi((u) => u.insights);
  return <AnimatePresence>{open && <InsightsBody key="insights" />}</AnimatePresence>;
}

const WEEK = 7 * 864e5;
function InsightsBody() {
  const items = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  const wide = useWide();
  const close = () => setUi({ insights: false });
  const data = useMemo(() => {
    const { all } = allRooms();
    const now = Date.now();
    const byRoom = new Map<string, number>();
    const tags = new Map<string, number>();
    let copies = 0;
    let week = 0;
    let mobile = 0;
    for (const i of items) {
      byRoom.set(i.room, (byRoom.get(i.room) ?? 0) + 1);
      for (const t of i.tags) if (t !== "framer-motion") tags.set(t, (tags.get(t) ?? 0) + 1);
      copies += i.uses;
      if (now - i.createdAt < WEEK) week++;
      if (i.viewport === "mobile") mobile++;
    }
    const unopened = items.filter((i) => !i.openedAt);
    return {
      rooms: all
        .map((r) => ({ r, n: byRoom.get(r.id) ?? 0 }))
        .sort((a, b) => b.n - a.n)
        .slice(0, 5),
      warehouses: all.length,
      tags: [...tags.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10),
      copied: [...items].filter((i) => i.uses > 0).sort((a, b) => b.uses - a.uses).slice(0, 4),
      saved: items.filter((i) => i.favorite).length,
      copies,
      week,
      mobile,
      unopened,
    };
  }, [items, custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const top = data.rooms[0]?.n || 1;
  const seen = items.length ? Math.round(((items.length - data.unopened.length) / items.length) * 100) : 0;

  return (
    <FloatSheet
      label="Insights"
      onClose={close}
      footer={
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => surprise(data.unopened.length ? data.unopened : undefined)}
          style={{ width: "100%", height: 54, borderRadius: 16, border: "none", background: "#111", color: "#fff", fontFamily: FONT, fontSize: 17, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}
        >
          <Ico name="dice" size={20} color="#fff" /> Open one you’ve never seen
        </motion.button>
      }
    >
      <div style={{ padding: "4px 6px 0" }}>
        <div style={{ fontSize: 13, color: C.sub }}>Your library</div>
        <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.6, marginTop: 2 }}>Insights</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: wide ? "repeat(4, 1fr)" : "repeat(2, 1fr)", gap: 8, marginTop: 14 }}>
        <Stat n={items.length} label="components" />
        <Stat n={data.warehouses} label="warehouses" />
        <Stat n={data.saved} label="saved" />
        <Stat n={data.copies} label="times copied" />
      </div>

      {/* how much of it you've actually looked at */}
      <Block title="Explored">
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 24, fontWeight: 700 }}>{seen}%</span>
          <span style={{ fontSize: 14, color: C.sub }}>
            opened at least once · {data.unopened.length.toLocaleString()} still waiting
          </span>
        </div>
        <div style={{ height: 8, borderRadius: 9, background: C.tile, marginTop: 10, overflow: "hidden" }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${seen}%` }} transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }} style={{ height: "100%", borderRadius: 9, background: C.green }} />
        </div>
        <div style={{ fontSize: 13, color: C.faint, marginTop: 8 }}>
          {data.week} added this week · {data.mobile.toLocaleString()} phone screens, {(items.length - data.mobile).toLocaleString()} web pieces
        </div>
      </Block>

      <Block title="Biggest warehouses">
        {data.rooms.map(({ r, n }) => (
          <button key={r.id} onClick={() => (close(), enterRoom(r.id))} className="atlas-row" style={{ width: "100%", border: "none", background: "none", padding: "7px 6px", borderRadius: 12, display: "grid", gridTemplateColumns: "1fr auto", gap: "4px 12px", fontFamily: FONT, color: C.ink, textAlign: "left", cursor: "pointer" }}>
            <span style={{ fontSize: 15, fontWeight: 500 }}>{r.name}</span>
            <span style={{ fontSize: 14, color: C.sub, fontVariantNumeric: "tabular-nums" }}>{n}</span>
            <span style={{ gridColumn: "1 / -1", height: 6, borderRadius: 6, background: C.tile, overflow: "hidden" }}>
              <motion.span initial={{ width: 0 }} animate={{ width: `${(n / top) * 100}%` }} transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }} style={{ display: "block", height: "100%", borderRadius: 6, background: "#111" }} />
            </span>
          </button>
        ))}
      </Block>

      {data.copied.length > 0 && (
        <Block title="You copy these most">
          {data.copied.map((it) => (
            <CopiedRow key={it.id} item={it} />
          ))}
        </Block>
      )}

      {data.tags.length > 0 && (
        <Block title="Your style, in tags" last>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {data.tags.map(([t, n]) => (
              <span key={t} style={{ height: 32, padding: "0 12px", borderRadius: 999, background: C.tile, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 14 }}>
                {t} <span style={{ color: C.faint, fontSize: 12 }}>{n}</span>
              </span>
            ))}
          </div>
        </Block>
      )}
    </FloatSheet>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div style={{ padding: "14px 14px 12px", borderRadius: 18, background: C.tile }}>
      <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5, fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString()}</div>
      <div style={{ fontSize: 13, color: C.sub, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function Block({ title, children, last }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ marginTop: 22, marginBottom: last ? 6 : 0, padding: "0 6px" }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", color: C.sub, marginBottom: 10 }}>{title}</div>
      {children}
    </div>
  );
}

function CopiedRow({ item }: { item: Item }) {
  const bg = useStore((s) => s.settings.bg);
  const poster = usePoster(item, bg, 20);
  return (
    <button onClick={() => setUi({ insights: false, fullId: item.id })} className="atlas-row" style={{ width: "100%", border: "none", background: "none", padding: "6px", borderRadius: 12, display: "flex", alignItems: "center", gap: 12, fontFamily: FONT, color: C.ink, textAlign: "left", cursor: "pointer" }}>
      <span style={{ width: 40, height: 40, flex: "none", borderRadius: 10, overflow: "hidden", background: poster.url ? "#fff" : C.tile, boxShadow: "0 0 0 1px rgba(0,0,0,0.06)" }}>
        {poster.url && <img src={poster.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />}
      </span>
      <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</span>
      <span style={{ fontSize: 13, color: C.sub }}>{item.uses}×</span>
    </button>
  );
}
