import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { allRooms, exportBackup, getState, importBackup, setSettings, toast, useStore, type Backup } from "../lib/store";
import { enterRoom, goHome, openAdd, setUi, startBuild, useUi } from "../lib/ui";
import { usePoster } from "../lib/posters";
import { claudePrompt, writeClipboard } from "../lib/actions";
import { setLite, useLite, weakDevice } from "../lib/perf";
import { FONT, useWide } from "../ui/kit";
import type { Item } from "../types";
import { Ico } from "./icons";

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
// dark: the ☰ menu (charcoal sheet, darker tiles, light text); light: Insights
const D = { sheet: "#191919", tile: "#262626", text: "#f2f2f2", icon: "#a1a1a6", chevron: "#8e8e93", handle: "#4a4a4d", hover: "rgba(255,255,255,0.05)" };

function FloatSheet({ label, onClose, children, footer, dark }: { label: string; onClose: () => void; children: ReactNode; footer?: ReactNode; dark?: boolean }) {
  const drag = useDragControls();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && (e.stopImmediatePropagation(), onClose());
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose]);
  return (
    <>
      {/* the page behind goes soft and dim */}
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        style={{ position: "fixed", inset: 0, zIndex: 420, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
      />
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 421, display: "flex", justifyContent: "center", padding: "8px 8px calc(8px + env(safe-area-inset-bottom))", pointerEvents: "none" }}>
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
          style={{
            pointerEvents: "auto",
            width: "min(440px, 100%)",
            maxHeight: "calc(100dvh - 40px)",
            display: "flex",
            flexDirection: "column",
            background: dark ? D.sheet : "#fff",
            borderRadius: 28,
            color: dark ? D.text : C.ink,
            fontFamily: FONT,
            boxShadow: dark ? "0 20px 60px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.04)" : "0 24px 70px rgba(0,0,0,0.28)",
          }}
        >
          <div onPointerDown={(e) => drag.start(e)} style={{ flex: "none", padding: dark ? "12px 0 22px" : "10px 0 10px", display: "grid", placeItems: "center", cursor: "grab", touchAction: "none" }}>
            <span style={{ width: 38, height: 4, borderRadius: 9, background: dark ? D.handle : "#d9d9de" }} />
          </div>
          <div style={{ overflowY: "auto", minHeight: 0, padding: dark ? "6px 12px 0" : "6px 14px 4px" }}>{children}</div>
          {footer && <div style={{ flex: "none", padding: dark ? "8px 12px 12px" : "10px 14px 14px" }}>{footer}</div>}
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
  const roomId = useUi((u) => (u.screen === "room" ? u.roomId : null));
  const lite = useLite();
  const file = useRef<HTMLInputElement>(null);
  const [backup, setBackup] = useState(false);
  const close = () => setUi({ menu: false });
  const saved = useMemo(() => items.filter((i) => i.favorite), [items]);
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
  // new: every saved component in one prompt, ready for Claude Code
  const kit = async () => {
    if (!saved.length) return toast("Nothing saved yet", "Save a few components, then copy them as one kit.", "warn");
    const text = [
      `Here is my UI kit: ${saved.length} component${saved.length === 1 ? "" : "s"} I saved as references. Use them as the style guide for this project: same spacing, radius, type and motion feel.`,
      ...saved.map((it) => claudePrompt(it)),
    ].join("\n\n---\n\n");
    if (await writeClipboard(text)) {
      toast("Kit copied for Claude", `${saved.length} saved component${saved.length === 1 ? "" : "s"} in one prompt.`);
      close();
    } else toast("Copy failed", "Your browser blocked the clipboard.", "warn");
  };

  return (
    <FloatSheet
      dark
      label="Menu"
      onClose={close}
      footer={
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => (close(), openAdd(roomId ?? undefined))}
          style={{ width: "100%", height: 46, borderRadius: 999, border: "none", background: "#fff", color: "#111", fontFamily: FONT, fontSize: 16, fontWeight: 500, cursor: "pointer" }}
        >
          Add a component
        </motion.button>
      }
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        <Tile icon="dice" label="Surprise me" onClick={() => surprise()} />
        <Tile icon="bookmark" label="Saved" onClick={() => (close(), goHome("saved"))} />
        <Tile icon="chart" label="Insights" onClick={() => setUi({ menu: false, insights: true })} />
      </div>

      <div style={{ marginTop: 8 }}>
        {pick && <Row icon="spark" label="Today’s pick" badge="New" onClick={() => setUi({ menu: false, fullId: pick.id })} chevron />}
        <Row icon="copy" label="Copy saved as a kit" badge="New" onClick={kit} />
        <Row icon="folderPlus" label="New warehouse" onClick={() => (close(), startBuild())} chevron />
        <Row icon="download" label="Backup" onClick={() => setBackup(!backup)} chevron open={backup} />
        <AnimatePresence initial={false}>
          {backup && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} style={{ overflow: "hidden" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: "2px 4px 8px 48px" }}>
                <SmallBtn label="Save a file" onClick={() => (exportBackup(), toast("Backup saved", `${items.length.toLocaleString()} components in one file.`))} />
                <SmallBtn label="Restore a file" onClick={() => file.current?.click()} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && restore(e.target.files[0])} />
        <Row icon="bolt" label="Fast mode" toggle={{ on: lite, set: setLite }} hint={!lite && weakDevice ? "Recommended" : undefined} />
        <Row icon="sun" label="Dark previews" toggle={{ on: bg !== "light", set: (v) => setSettings({ bg: v ? "dark" : "light" }) }} />
      </div>
    </FloatSheet>
  );
}

/** A square-ish dark tile: icon on top, name under it. */
function Tile({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className="atlas-tile"
      style={{ height: 70, padding: "12px 14px", borderRadius: 18, border: "none", background: D.tile, display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-start", textAlign: "left", fontFamily: FONT, color: D.text, cursor: "pointer" }}
    >
      <Ico name={icon} size={18} color={D.text} stroke={1.7} />
      <span style={{ fontSize: 15, fontWeight: 400, lineHeight: 1.1, whiteSpace: "nowrap" }}>{label}</span>
    </motion.button>
  );
}

function Row({ icon, label, onClick, chevron, toggle, badge, hint, open }: { icon: string; label: string; onClick?: () => void; chevron?: boolean; toggle?: { on: boolean; set: (v: boolean) => void }; badge?: string; hint?: string; open?: boolean }) {
  const act = toggle ? () => toggle.set(!toggle.on) : onClick;
  return (
    <button
      onClick={act}
      role={toggle ? "switch" : undefined}
      aria-checked={toggle ? toggle.on : undefined}
      aria-expanded={open}
      className="atlas-drow"
      style={{ width: "100%", height: 47, padding: "0 12px 0 14px", borderRadius: 14, border: "none", background: "none", display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, color: D.text, textAlign: "left", cursor: "pointer" }}
    >
      <Ico name={icon} size={19} color={D.icon} stroke={1.7} />
      <span style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 400, color: "#e8e8ea" }}>
        {label}
        {badge && <span style={{ height: 20, padding: "0 8px", borderRadius: 999, background: C.green, color: "#08320f", fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center" }}>{badge}</span>}
        {hint && <span style={{ fontSize: 12, color: D.chevron }}>{hint}</span>}
      </span>
      {toggle ? (
        <span style={{ width: 46, height: 28, flex: "none", borderRadius: 999, background: toggle.on ? "#fff" : "#3a3a3c", position: "relative", transition: "background .15s" }}>
          <motion.span animate={{ x: toggle.on ? 18 : 0 }} transition={{ type: "spring", stiffness: 700, damping: 38 }} style={{ position: "absolute", top: 3, left: 3, width: 22, height: 22, borderRadius: 999, background: toggle.on ? "#191919" : "#fff" }} />
        </span>
      ) : chevron ? (
        <span style={{ display: "grid", transform: open ? "rotate(90deg)" : "none", transition: "transform .18s" }}>
          <Ico name="chevronRight" size={17} color={D.chevron} stroke={1.8} />
        </span>
      ) : null}
    </button>
  );
}

function SmallBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="atlas-tile" style={{ height: 38, borderRadius: 12, border: "none", background: D.tile, color: D.text, fontFamily: FONT, fontSize: 14, cursor: "pointer" }}>
      {label}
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
