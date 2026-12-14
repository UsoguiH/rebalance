import { useEffect, useMemo, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { allRooms, getState, toast, useStore } from "../lib/store";
import { KINDS, usePrompts } from "../lib/prompts";
import { enterRoom, goHome, openAdd, openKits, openPrompts, setUi, startBuild, useUi } from "../lib/ui";
import { usePoster } from "../lib/posters";
import { setDark, useDark } from "../lib/theme";
import { FONT, useWide, W_UI, W_TEXT } from "../ui/kit";
import type { Item } from "../types";
import { Ico } from "./icons";

// The ☰ menu: a sheet that floats above the bottom edge (it never touches the screen's sides).
//   three big tiles:  New warehouse · Saved · Insights
//   rows:             Today's pick, Dark mode
//   one white button: Add a component
// Insights is its own floating sheet: what's in the library, what you use, what you never opened.

const C = { ink: "var(--ink)", sub: "var(--sub)", faint: "var(--faint)", tile: "var(--raised)", line: "var(--line)", green: "#4cc95e" };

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
// the ☰ menu and Insights are the same sheet as every other one (Add, alerts…): it follows the
// light or dark look; the one thing they add is the blurred page behind
const D = { sheet: "var(--surface)", tile: "var(--raised)", text: "var(--ink)", icon: "var(--sub)", chevron: "var(--faint)", handle: "var(--border)" };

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
        onPointerDown={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{ position: "fixed", inset: 0, zIndex: 420, background: "rgba(0,0,0,0.32)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
      />
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 421, display: "flex", justifyContent: "center", padding: 10, pointerEvents: "none" }}>
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={label}
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={{ type: "spring", stiffness: 420, damping: 40 }}
          drag="y"
          dragListener={false}
          dragControls={drag}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}
          style={{
            pointerEvents: "auto",
            width: "min(520px, 100%)",
            maxHeight: "min(88vh, 88dvh)",
            display: "flex",
            flexDirection: "column",
            background: D.sheet,
            borderRadius: 36,
            color: D.text,
            fontFamily: FONT,
            boxShadow: "0 30px 80px rgba(0,0,0,0.25)",
          }}
        >
          <div onPointerDown={(e) => drag.start(e)} style={{ flex: "none", padding: dark ? "12px 0 18px" : "12px 0 4px", display: "grid", placeItems: "center", cursor: "grab", touchAction: "none" }}>
            <span style={{ width: 40, height: 5, borderRadius: 9, background: D.handle }} />
          </div>
          <div style={{ overflowY: "auto", minHeight: 0, padding: dark ? "6px 22px 0" : "10px 22px 6px" }}>{children}</div>
          {footer && <div style={{ flex: "none", padding: "16px 22px 18px" }}>{footer}</div>}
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
  const roomId = useUi((u) => (u.screen === "room" ? u.roomId : null));
  const dark = useDark();
  const close = () => setUi({ menu: false });
  const pick = useMemo(() => todaysPick(items), [items]);

  return (
    <FloatSheet
      dark
      label="Menu"
      onClose={close}
      footer={
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => (close(), openAdd(roomId ?? undefined))}
          style={{ width: "100%", height: 54, borderRadius: 16, border: "none", background: "var(--inv)", color: "var(--on-inv)", fontFamily: FONT, fontSize: 19, fontWeight: W_UI, cursor: "pointer" }}
        >
          Add a component
        </motion.button>
      }
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
        <Tile icon="folderPlus" label="New warehouse" onClick={() => (close(), startBuild())} />
        <Tile icon="bookmark" label="Saved" onClick={() => (close(), goHome("saved"))} />
        <Tile icon="chart" label="Insights" onClick={() => setUi({ menu: false, insights: true })} />
        <Tile icon="layers" label="Kits" onClick={openKits} />
      </div>
      <PromptsTile />

      <div style={{ marginTop: 8 }}>
        {pick && <Row icon="spark" label="Today’s pick" badge="New" onClick={() => setUi({ menu: false, fullId: pick.id })} chevron />}
        <Row icon="moon" label="Dark mode" toggle={{ on: dark, set: setDark }} />
      </div>
    </FloatSheet>
  );
}

/** Prompts: a wide tile with three little posters fanned out in their colours. */
function PromptsTile() {
  const n = usePrompts().length;
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={openPrompts}
      className="atlas-tile"
      style={{ width: "100%", height: 76, marginTop: 8, padding: "0 16px 0 14px", borderRadius: 18, border: "none", background: D.tile, display: "flex", alignItems: "center", gap: 14, textAlign: "left", fontFamily: FONT, color: D.text, cursor: "pointer" }}
    >
      <span aria-hidden style={{ position: "relative", width: 52, height: 44, flex: "none" }}>
        {[KINDS[3], KINDS[2], KINDS[0]].map((k, i) => (
          <span key={k.id} style={{ position: "absolute", left: i * 12, top: i === 1 ? 0 : 4, width: 26, height: 34, borderRadius: 7, background: k.bg, transform: `rotate(${(i - 1) * 9}deg)`, boxShadow: "0 2px 6px rgba(0,0,0,0.3)" }} />
        ))}
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 16, fontWeight: W_TEXT }}>Prompts</span>
        <span style={{ display: "block", fontSize: 13, color: D.icon }}>{n ? `${n} ready to copy` : "Words that make screens"}</span>
      </span>
      <Ico name="chevronRight" size={18} color={D.icon} stroke={1.8} />
    </motion.button>
  );
}

/** A square-ish dark tile: icon on top, name under it. */
function Tile({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className="atlas-tile"
      style={{ height: 92, padding: "14px 14px 13px", borderRadius: 18, border: "none", background: D.tile, display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-start", textAlign: "left", fontFamily: FONT, color: D.text, cursor: "pointer" }}
    >
      <Ico name={icon} size={18} color={D.text} stroke={1.7} />
      <span style={{ fontSize: 15, fontWeight: W_TEXT, lineHeight: 1.15 }}>{label}</span>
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
      <span style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: W_TEXT, color: D.text }}>
        {label}
        {badge && <span style={{ height: 20, padding: "0 8px", borderRadius: 999, background: C.green, color: "#08320f", fontSize: 12, fontWeight: W_UI, display: "inline-flex", alignItems: "center" }}>{badge}</span>}
        {hint && <span style={{ fontSize: 12, color: D.chevron }}>{hint}</span>}
      </span>
      {toggle ? (
        <span style={{ width: 46, height: 28, flex: "none", borderRadius: 999, background: toggle.on ? "var(--inv)" : "var(--raised-3)", position: "relative", transition: "background .15s" }}>
          <motion.span animate={{ x: toggle.on ? 18 : 0 }} transition={{ type: "spring", stiffness: 700, damping: 38 }} style={{ position: "absolute", top: 3, left: 3, width: 22, height: 22, borderRadius: 999, background: toggle.on ? "var(--on-inv)" : "#fff" }} />
        </span>
      ) : chevron ? (
        <span style={{ display: "grid", transform: open ? "rotate(90deg)" : "none", transition: "transform .18s" }}>
          <Ico name="chevronRight" size={17} color={D.chevron} stroke={1.8} />
        </span>
      ) : null}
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
          style={{ width: "100%", height: 54, borderRadius: 16, border: "none", background: "var(--inv)", color: "var(--on-inv)", fontFamily: FONT, fontSize: 17, fontWeight: W_UI, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}
        >
          <Ico name="dice" size={20} color="var(--on-inv)" /> Open one you’ve never seen
        </motion.button>
      }
    >
      <div style={{ padding: "4px 6px 0" }}>
        <div style={{ fontSize: 13, color: C.sub }}>Your library</div>
        <div className="type-section" style={{ marginTop: 4 }}>Insights</div>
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
          <span style={{ fontSize: 24, fontWeight: W_UI }}>{seen}%</span>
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
            <span style={{ fontSize: 15, fontWeight: W_UI }}>{r.name}</span>
            <span style={{ fontSize: 14, color: C.sub, fontVariantNumeric: "tabular-nums" }}>{n}</span>
            <span style={{ gridColumn: "1 / -1", height: 6, borderRadius: 6, background: C.tile, overflow: "hidden" }}>
              <motion.span initial={{ width: 0 }} animate={{ width: `${(n / top) * 100}%` }} transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }} style={{ display: "block", height: "100%", borderRadius: 6, background: "var(--ink)" }} />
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
      <div style={{ fontSize: 24, fontWeight: W_UI, letterSpacing: -0.5, fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString()}</div>
      <div style={{ fontSize: 13, color: C.sub, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function Block({ title, children, last }: { title: string; children: ReactNode; last?: boolean }) {
  return (
    <div style={{ marginTop: 22, marginBottom: last ? 6 : 0, padding: "0 6px" }}>
      <div className="type-label" style={{ fontSize: 12.5, letterSpacing: 0.8, color: C.sub, marginBottom: 10 }}>{title}</div>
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
      <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</span>
      <span style={{ fontSize: 13, color: C.sub }}>{item.uses}×</span>
    </button>
  );
}
