import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { allRooms, deleteItems, restoreItems, toast, useStore } from "../lib/store";
import { confirmDanger, goHome, openKit, openKits, openKitSheet, setUi, useUi } from "../lib/ui";
import { usePoster } from "../lib/posters";
import { copyCode, copyForClaude, copyKitForClaude, downloadLogoItem, warmKit } from "../lib/actions";
import { addToKit, createKit, deleteKit, KIT_COLORS, kitFlows, removeFromKit, restoreKit, setKitItems, toggleInKit, updateKit, useKit, useKits, type Kit } from "../lib/kits";
import { BottomSheet } from "../ui/Sheets";
import { MdField } from "../ui/MdField";
import { DarkMenu, FONT, Glyph, menuSpot, useHold, W_UI, type MenuItem } from "../ui/kit";
import { Ico } from "./icons";
import { gridCols, useDense } from "../lib/layout";
import { PerRow } from "../ui/PerRow";
import type { Item } from "../types";

// Kits, laid out like a screen library's app pages:
//   a kit card   = a grey panel with three of its screens side by side, then its icon, name and line
//   a kit's page = big icon, name, line and actions; then Screens (every screen, filter by flow)
//                  and Flows (each flow as a row of steps, in order)

const C = { ink: "var(--ink)", sub: "var(--sub)", faint: "var(--faint)", tile: "var(--raised)", line: "var(--line)", green: "#4cc95e" };

function useItemMap() {
  const items = useStore((s) => s.items);
  return useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
}
/** A phone's corners scale with it, like a real screen: 12% of the width, the same curve on the height. */
const phoneR = "12% / 5.55%";
const roomName = (id: string) => allRooms().map.get(id)?.name ?? "Other";

/** Seen: near the screen right now (pictures are only made for what you can see). */
function useSeen<T extends HTMLElement>(margin = "300px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setSeen(e[0].isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}

/** One screen's picture, in its own rounded frame. */
const Shot = memo(function Shot({ item, radius, style, priority = 1 }: { item: Item; radius: number | string; style?: React.CSSProperties; priority?: number }) {
  const bg = useStore((s) => s.settings.bg);
  const [ref, seen] = useSeen<HTMLDivElement>();
  const poster = usePoster(seen ? item : undefined, bg, priority);
  const phone = item.viewport === "mobile" || item.viewport === "tablet";
  return (
    <div
      ref={ref}
      className={poster.url ? undefined : "atlas-shimmer"}
      style={{
        position: "relative",
        aspectRatio: item.viewport === "square" ? "1 / 1" : phone ? "390 / 844" : "1280 / 800",
        borderRadius: radius,
        overflow: "hidden",
        background: poster.url ? "var(--well)" : "var(--placeholder)",
        boxShadow: poster.url ? "var(--poster-ring)" : "none",
        ...style,
      }}
    >
      {poster.url && (
        <img src={poster.url} alt="" draggable={false} loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />
      )}
    </div>
  );
});

/** The kit's icon: one of your logos, or its first letter on a colour. */
export function KitIcon({ kit, size }: { kit: Pick<Kit, "name" | "icon">; size: number }) {
  const items = useItemMap();
  const logo = kit.icon.logo ? items.get(kit.icon.logo) : undefined;
  const r = Math.round(size * 0.24);
  if (logo) return <Shot item={logo} radius={r} style={{ width: size, height: size, flex: "none", aspectRatio: "1 / 1" }} />;
  const ch = (kit.name.trim()[0] ?? "K").toUpperCase();
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, flex: "none", borderRadius: r, background: kit.icon.color, color: "#fff", display: "grid", placeItems: "center", fontSize: size * 0.46, fontWeight: 650, letterSpacing: -0.5, boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.06)" }}
    >
      {ch}
    </span>
  );
}

// ---------- cards ----------

function KitCard({ kit, items, onOpen }: { kit: Kit; items: Map<string, Item>; onOpen: () => void }) {
  const screens = kit.items.map((id) => items.get(id)).filter((i): i is Item => !!i && i.viewport !== "square");
  const phones = screens.filter((i) => i.viewport === "mobile").slice(0, 3);
  const wideShot = !phones.length ? screens[0] : undefined;
  return (
    <motion.button
      whileTap={{ scale: 0.985 }}
      onClick={onOpen}
      onPointerEnter={() => warmKit(kit)}
      aria-label={`Open ${kit.name}`}
      style={{ border: "none", background: "none", padding: 0, textAlign: "left", fontFamily: FONT, color: C.ink, cursor: "pointer", display: "block", width: "100%", minWidth: 0 }}
    >
      <div className="kit-panel" style={{ position: "relative", aspectRatio: "4 / 3", borderRadius: 20, background: C.tile, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", gap: "3.5%", padding: "7% 6%" }}>
        {phones.length ? (
          phones.map((it, i) => (
            <Shot key={it.id} item={it} radius={phoneR} style={{ width: "29%", flex: "none", transform: phones.length === 3 && i !== 1 ? "translateY(6%)" : undefined }} />
          ))
        ) : wideShot ? (
          <Shot item={wideShot} radius={8} style={{ width: "92%" }} />
        ) : (
          [0, 1, 2].map((i) => <span key={i} style={{ width: "29%", aspectRatio: "390 / 844", borderRadius: 12, border: "1.5px dashed var(--line)" }} />)
        )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
        <KitIcon kit={kit} size={40} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{kit.name}</div>
          <div style={{ fontSize: 14, color: C.sub, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {kit.tagline || `${screens.length} screen${screens.length === 1 ? "" : "s"}`}
          </div>
        </div>
      </div>
    </motion.button>
  );
}

function NewKitCard({ hint }: { hint?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.985 }}
      onClick={() => openKitSheet({ kind: "edit" })}
      style={{ border: "none", background: "none", padding: 0, textAlign: "left", fontFamily: FONT, color: C.ink, cursor: "pointer", display: "block", width: "100%", minWidth: 0 }}
    >
      <div style={{ aspectRatio: "4 / 3", borderRadius: 20, border: "1.5px dashed var(--line)", display: "grid", placeItems: "center", alignContent: "center", gap: 10, padding: "0 12%", textAlign: "center" }}>
        <span style={{ width: 48, height: 48, borderRadius: 999, background: "var(--inv)", color: "var(--on-inv)", display: "grid", placeItems: "center" }}>
          <Ico name="plus" size={22} color="var(--on-inv)" stroke={2.2} />
        </span>
        {hint && <span style={{ fontSize: 14, color: C.sub, lineHeight: 1.4 }}>Group one app’s screens: splash, onboarding, login, paywall.</span>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, background: C.tile, display: "grid", placeItems: "center", flex: "none" }}>
          <Glyph name="layers" size={20} />
        </span>
        <div>
          <div style={{ fontSize: 16, fontWeight: W_UI }}>New kit</div>
          <div style={{ fontSize: 14, color: C.sub }}>One app’s set of screens</div>
        </div>
      </div>
    </motion.button>
  );
}

function BackRow({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={onBack}
        aria-label="Back"
        style={{ width: 40, height: 40, flex: "none", borderRadius: 999, border: "none", background: C.tile, display: "grid", placeItems: "center", cursor: "pointer" }}
      >
        <Ico name="back" size={19} color="var(--ink)" stroke={2} />
      </motion.button>
      <div style={{ fontSize: 13, color: C.sub }}>{label}</div>
    </div>
  );
}

// ---------- all kits ----------

export function KitsPage({ wide }: { wide: boolean }) {
  const kits = useKits();
  const items = useItemMap();
  return (
    <div>
      <div style={{ padding: "24px 0 30px" }}>
        <BackRow label="Your library" onBack={() => goHome()} />
        <h1 className="type-hero" style={{ margin: "16px 0 0" }}>Kits</h1>
        <div style={{ marginTop: 8, fontSize: 15, color: C.sub }}>
          {kits.length ? `${kits.length} kit${kits.length === 1 ? "" : "s"} · one app’s screens each` : "One app’s set of screens, from splash to paywall"}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${wide ? 280 : 260}px, 1fr))`, gap: wide ? "36px 24px" : "28px 14px" }}>
        {kits.map((k) => (
          <KitCard key={k.id} kit={k} items={items} onOpen={() => openKit(k.id)} />
        ))}
        <NewKitCard hint={!kits.length} />
      </div>
    </div>
  );
}

// ---------- one kit ----------
// Laid out like an app's page in a screen library, with fewer choices: two tabs, no sorting, no
// filters. Screens is every screen as a plain grid; Flows is each flow as one row of big screens,
// its name under it, and on a wide screen a short list of the flows on the left to jump between.

type Tab = "screens" | "flows";

export function KitPage({ kitId, wide }: { kitId: string; wide: boolean }) {
  const dense = useDense();
  const kit = useKit(kitId);
  const items = useItemMap();
  const [tab, setTab] = useState<Tab>("flows");
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [held, setHeld] = useState<{ item: Item; x: number; y: number } | null>(null);
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (kit) warmKit(kit);
  }, [kit]);
  const flows = useMemo(() => (kit ? kitFlows(kit, items, roomName) : []), [kit, items]);
  if (!kit)
    return (
      <div style={{ padding: "24px 0" }}>
        <BackRow label="Kits" onBack={openKits} />
        <div style={{ marginTop: 40, color: C.sub, fontSize: 16 }}>This kit isn’t here any more.</div>
      </div>
    );
  const all = flows.flatMap((f) => f.items);
  const open = (id: string) => setUi({ fullId: id });
  const jump = (id: string) => {
    setActive(id);
    document.getElementById("flow-" + id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const del = () =>
    confirmDanger(`Delete ${kit.name}?`, "Only the kit goes. Its screens stay in your warehouses.", "Delete kit", () => {
      const gone = deleteKit(kit.id);
      openKits();
      if (gone) toast(`${gone.name} deleted`, undefined, "warn", { label: "Undo", run: () => (restoreKit(gone), openKit(gone.id)) });
    });

  return (
    <div>
      {/* the app: icon, name, one line, and what you can do with it */}
      <div style={{ padding: wide ? "24px 0 4px" : "20px 0 0" }}>
        <BackRow label="Kits" onBack={openKits} />
        <div style={{ display: "flex", alignItems: "center", gap: wide ? 20 : 14, marginTop: wide ? 28 : 20 }}>
          <KitIcon kit={kit} size={wide ? 80 : 60} />
          <div style={{ minWidth: 0 }}>
            <h1 style={{ margin: 0, fontSize: wide ? 34 : 26, lineHeight: 1.08, fontWeight: W_UI, letterSpacing: "-0.02em", overflowWrap: "anywhere" }}>{kit.name}</h1>
            {kit.tagline && <div style={{ marginTop: 4, fontSize: wide ? 17 : 15, color: C.sub }}>{kit.tagline}</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: wide ? 22 : 18 }}>
          <Pill dark onClick={() => copyKitForClaude(kit)}>
            <Ico name="claude" size={17} color="var(--on-inv)" /> Copy for Claude
          </Pill>
          <Pill outline onClick={() => openKitSheet({ kind: "screens", kit: kit.id })}>
            <Ico name="plus" size={17} color="var(--ink)" stroke={2.2} /> Add screens
          </Pill>
          <motion.button
            whileTap={{ scale: 0.92 }}
            aria-label="More"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: r.right, y: r.bottom });
            }}
            style={{ width: 40, height: 40, flex: "none", borderRadius: 999, border: "1px solid var(--line)", background: "none", display: "grid", placeItems: "center", cursor: "pointer", color: C.ink }}
          >
            <Glyph name="more" size={19} />
          </motion.button>
        </div>
      </div>

      {/* two tabs, and how many are showing */}
      <div style={{ position: "sticky", top: wide ? 72 : 60, zIndex: 5, background: "var(--bg)", display: "flex", alignItems: "flex-end", gap: 24, marginTop: wide ? 30 : 24, paddingTop: 6, borderBottom: "1px solid var(--line)" }}>
        {(["screens", "flows"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{ position: "relative", border: "none", background: "none", padding: "0 0 12px", fontFamily: FONT, fontSize: 16, fontWeight: W_UI, color: tab === t ? C.ink : C.faint, cursor: "pointer" }}
          >
            {t === "screens" ? "Screens" : "Flows"}
            {tab === t && <motion.span layoutId="kit-tab" style={{ position: "absolute", left: 0, right: 0, bottom: -1, height: 2, borderRadius: 2, background: "var(--ink)" }} />}
          </button>
        ))}
        <span style={{ flex: 1 }} />
        <span style={{ paddingBottom: 12, fontSize: 13, color: C.faint, fontVariantNumeric: "tabular-nums" }}>
          {tab === "screens" ? `${all.length} screen${all.length === 1 ? "" : "s"}` : `${flows.length} flow${flows.length === 1 ? "" : "s"}`}
        </span>
        {tab === "screens" && all.length > 0 && <span style={{ paddingBottom: 4 }}><PerRow size={34} /></span>}
      </div>

      {all.length === 0 ? (
        <div style={{ padding: "56px 0", display: "grid", justifyItems: "center", gap: 14, textAlign: "center" }}>
          <div style={{ fontSize: 17, fontWeight: W_UI }}>No screens yet</div>
          <div style={{ fontSize: 15, color: C.sub, maxWidth: 320 }}>Pick this app’s splash, onboarding, login and paywall from your warehouses.</div>
          <Pill dark onClick={() => openKitSheet({ kind: "screens", kit: kit.id })}>
            <Ico name="plus" size={17} color="var(--on-inv)" stroke={2.2} /> Add screens
          </Pill>
        </div>
      ) : tab === "screens" ? (
        <div style={{ display: "grid", gridTemplateColumns: gridCols(wide ? 210 : 140, wide, dense), gap: dense && !wide ? "14px 8px" : wide ? "28px 20px" : "18px 12px", paddingTop: wide ? 28 : 20 }}>
          {all.map((it) => (
            <HoldShot key={it.id} item={it} onOpen={open} onHold={(x, y) => setHeld({ item: it, x, y })} style={{ alignSelf: "start" }}>
              <Shot item={it} radius={it.viewport === "mobile" || it.viewport === "tablet" ? phoneR : 10} priority={2} />
            </HoldShot>
          ))}
        </div>
      ) : (
        <div style={{ display: wide ? "grid" : "block", gridTemplateColumns: wide ? "220px minmax(0, 1fr)" : undefined, gap: 36, paddingTop: wide ? 28 : 20 }}>
          {wide && (
            <nav style={{ position: "sticky", top: 140, alignSelf: "start", display: "grid", gap: 2 }}>
              {flows.map((f) => (
                <button
                  key={f.id}
                  onClick={() => jump(f.id)}
                  className="atlas-row"
                  style={{ display: "flex", alignItems: "center", gap: 8, height: 38, padding: "0 12px", borderRadius: 10, border: "none", background: active === f.id ? C.tile : "none", fontFamily: FONT, fontSize: 15, fontWeight: W_UI, color: active === f.id ? C.ink : C.sub, cursor: "pointer", textAlign: "left" }}
                >
                  <span style={{ flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</span>
                  <span style={{ fontSize: 13, color: C.faint }}>{f.items.length}</span>
                </button>
              ))}
            </nav>
          )}
          <div style={{ minWidth: 0 }}>
            {flows.map((f) => (
              <FlowRow key={f.id} id={f.id} name={f.name} items={f.items} wide={wide} onOpen={open} onHold={(item, x, y) => setHeld({ item, x, y })} />
            ))}
          </div>
        </div>
      )}

      <DarkMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        items={[
          { label: "Edit kit", icon: "edit", run: () => openKitSheet({ kind: "edit", kit: kit.id }) },
          { label: "Delete kit", icon: "trash", danger: true, run: del },
        ]}
        origin="top right"
        style={{ position: "fixed", top: (menu?.y ?? 0) + 8, left: Math.max(12, (menu?.x ?? 0) - 236), zIndex: 300 }}
      />
      <ShotMenu kit={kit} held={held} onClose={() => setHeld(null)} />
    </div>
  );
}

/** A screen in a kit: a tap opens it, press and hold (or right-click) brings up its menu. */
function HoldShot({ item, onOpen, onHold, style, children }: { item: Item; onOpen: (id: string) => void; onHold: (x: number, y: number) => void; style?: React.CSSProperties; children: ReactNode }) {
  const hold = useHold(onHold);
  return (
    <button
      {...hold.props}
      onClick={() => !hold.fired() && onOpen(item.id)}
      aria-label={`Open ${item.name}`}
      style={{ border: "none", background: "none", padding: 0, cursor: "pointer", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none", ...style }}
    >
      {children}
    </button>
  );
}

/** Press and hold a screen in a kit: open it, copy it, take it out of this kit, or delete it. */
function ShotMenu({ kit, held, onClose }: { kit: Kit; held: { item: Item; x: number; y: number } | null; onClose: () => void }) {
  const it = held?.item;
  const items: MenuItem[] = it
    ? [
        { label: "Open", icon: "expand", run: () => setUi({ fullId: it.id }) },
        ...(it.viewport === "square"
          ? [{ label: "Download", icon: "download", run: () => downloadLogoItem(it) }]
          : [
              { label: "Copy code", icon: "copy", run: () => copyCode(it) },
              { label: "Copy for Claude", icon: "claude", run: () => copyForClaude(it) },
            ]),
        {
          label: "Remove from kit",
          icon: "close",
          run: () => {
            const before = kit.items;
            removeFromKit(kit.id, it.id);
            toast(`Removed from ${kit.name}`, `${it.name} is still in your warehouse.`, "ok", { label: "Undo", run: () => setKitItems(kit.id, before) });
          },
        },
        {
          label: "Delete",
          icon: "trash",
          danger: true,
          run: () => {
            const gone = deleteItems([it.id]);
            toast(`${it.name} deleted`, undefined, "warn", { label: "Undo", run: () => restoreItems(gone) });
          },
        },
      ]
    : [];
  const spot = held ? menuSpot(held.x, held.y, items.length) : { left: 0, top: 0, above: false };
  return (
    <DarkMenu
      open={!!held}
      items={items}
      onClose={onClose}
      origin={spot.above ? "bottom center" : "top center"}
      style={{ position: "fixed", left: spot.left, top: spot.top, zIndex: 300 }}
    />
  );
}

/** One flow: its screens in a row, big, in order; its name under them. On a computer, an arrow moves along. */
function FlowRow({ id, name, items, wide, onOpen, onHold }: { id: string; name: string; items: Item[]; wide: boolean; onOpen: (id: string) => void; onHold: (item: Item, x: number, y: number) => void }) {
  const row = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const check = () => {
    const el = row.current;
    if (el) setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };
  useEffect(() => {
    check();
    addEventListener("resize", check);
    return () => removeEventListener("resize", check);
  }, [items.length]);
  return (
    <section id={"flow-" + id} style={{ scrollMarginTop: wide ? 140 : 120, marginBottom: wide ? 48 : 36 }}>
      <div style={{ position: "relative" }}>
        <div
          ref={row}
          onScroll={check}
          style={{ display: "flex", gap: wide ? 16 : 10, overflowX: "auto", scrollbarWidth: "none", margin: wide ? 0 : "0 -16px", padding: wide ? 0 : "0 16px", scrollSnapType: "x proximity" }}
        >
          {items.map((it) => {
            const phone = it.viewport === "mobile" || it.viewport === "tablet";
            const w = it.viewport === "square" ? (wide ? 200 : 140) : phone ? (wide ? 250 : 168) : wide ? 520 : 300;
            return (
              <HoldShot
                key={it.id}
                item={it}
                onOpen={onOpen}
                onHold={(x, y) => onHold(it, x, y)}
                style={{ width: w, flex: "none", scrollSnapAlign: "start", scrollMarginLeft: wide ? 0 : 16, alignSelf: "start" }}
              >
                <Shot item={it} radius={phone ? phoneR : it.viewport === "square" ? 24 : 12} priority={2} />
              </HoldShot>
            );
          })}
        </div>
        {wide && more && (
          <motion.button
            whileTap={{ scale: 0.92 }}
            aria-label="More screens"
            onClick={() => row.current?.scrollBy({ left: row.current.clientWidth * 0.8, behavior: "smooth" })}
            style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", width: 40, height: 40, borderRadius: 999, border: "none", background: "var(--surface)", boxShadow: "var(--ring), 0 4px 14px rgba(0,0,0,0.12)", display: "grid", placeItems: "center", cursor: "pointer" }}
          >
            <Ico name="arrow" size={18} color="var(--ink)" stroke={2.2} />
          </motion.button>
        )}
      </div>
      <div style={{ marginTop: 14, fontSize: 16, fontWeight: W_UI }}>{name}</div>
      <div style={{ marginTop: 2, fontSize: 14, color: C.sub }}>
        {items.length} screen{items.length === 1 ? "" : "s"}
      </div>
    </section>
  );
}

function Pill({ children, onClick, dark, outline }: { children: ReactNode; onClick: () => void; dark?: boolean; outline?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      style={{ height: 40, padding: "0 16px", flex: "none", borderRadius: 999, border: outline ? "1px solid var(--line)" : "none", background: dark ? "var(--inv)" : outline ? "none" : C.tile, color: dark ? "var(--on-inv)" : C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontFamily: FONT, fontSize: 15, fontWeight: W_UI, cursor: "pointer", whiteSpace: "nowrap" }}
    >
      {children}
    </motion.button>
  );
}

function Chip({ on, label, n, onClick }: { on: boolean; label: string; n?: number; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      aria-pressed={on}
      style={{ height: 36, padding: "0 14px", flex: "none", borderRadius: 999, border: "none", background: on ? "var(--inv)" : C.tile, color: on ? "var(--on-inv)" : C.ink, display: "flex", alignItems: "center", gap: 6, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer", whiteSpace: "nowrap" }}
    >
      {label}
      {n !== undefined && <span style={{ opacity: 0.55 }}>{n}</span>}
    </motion.button>
  );
}

// ---------- the sheets ----------

export function KitSheets() {
  const sheet = useUi((u) => u.kitSheet);
  const close = () => setUi({ kitSheet: null });
  return (
    <AnimatePresence>
      {sheet?.kind === "pick" && <PickSheet key="pick" item={sheet.item} onClose={close} />}
      {sheet?.kind === "edit" && <EditSheet key={"edit" + (sheet.kit ?? "")} kitId={sheet.kit} add={sheet.add} onClose={close} />}
      {sheet?.kind === "screens" && <ScreensSheet key="screens" kitId={sheet.kit} onClose={close} />}
    </AnimatePresence>
  );
}

/** One component: which kits is it in? Tap a kit to put it in or take it out. */
function PickSheet({ item, onClose }: { item: string; onClose: () => void }) {
  const kits = useKits();
  const items = useItemMap();
  const it = items.get(item);
  return (
    <BottomSheet
      z={700}
      title="Add to a kit"
      text={it ? `Choose the apps “${it.name}” belongs to.` : undefined}
      primary={{ label: "Done", run: onClose, tone: "dark" }}
      onClose={onClose}
    >
      <div style={{ display: "grid", gap: 8, marginTop: 20 }}>
        {kits.map((k) => {
          const on = k.items.includes(item);
          return (
            <motion.button
              key={k.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                toggleInKit(k.id, item);
                navigator.vibrate?.(6);
              }}
              aria-pressed={on}
              style={{ display: "flex", alignItems: "center", gap: 14, minHeight: 64, padding: "0 16px 0 10px", borderRadius: 18, border: "none", background: on ? "var(--inv)" : C.tile, color: on ? "var(--on-inv)" : C.ink, fontFamily: FONT, cursor: "pointer", textAlign: "left" }}
            >
              <KitIcon kit={k} size={44} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: "block", fontSize: 17, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{k.name}</span>
                <span style={{ display: "block", fontSize: 13, opacity: 0.6 }}>
                  {k.items.length} screen{k.items.length === 1 ? "" : "s"}
                </span>
              </span>
              {on && <Glyph name="check" size={22} stroke={2.8} />}
            </motion.button>
          );
        })}
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => openKitSheet({ kind: "edit", add: [item] })}
          style={{ display: "flex", alignItems: "center", gap: 14, minHeight: 64, padding: "0 16px 0 10px", borderRadius: 18, border: "1.5px dashed var(--line)", background: "none", color: C.ink, fontFamily: FONT, fontSize: 17, fontWeight: W_UI, cursor: "pointer", textAlign: "left" }}
        >
          <span style={{ width: 44, height: 44, borderRadius: 11, background: "var(--inv)", display: "grid", placeItems: "center" }}>
            <Ico name="plus" size={20} color="var(--on-inv)" stroke={2.2} />
          </span>
          New kit
        </motion.button>
      </div>
    </BottomSheet>
  );
}

/** Make a kit, or change one: its name, what the app is, and its icon. */
function EditSheet({ kitId, add, onClose }: { kitId?: string; add?: string[]; onClose: () => void }) {
  const editing = useKit(kitId ?? null);
  const kits = useKits();
  const all = useStore((s) => s.items);
  const logos = useMemo(() => all.filter((i) => i.viewport === "square").slice(0, 40), [all]);
  const [name, setName] = useState(editing?.name ?? "");
  const [tagline, setTagline] = useState(editing?.tagline ?? "");
  const [icon, setIcon] = useState<Kit["icon"]>(editing?.icon ?? { color: KIT_COLORS[kits.length % KIT_COLORS.length] });
  const [tried, setTried] = useState(false);
  const submit = () => {
    setTried(true);
    if (!name.trim()) return;
    if (editing) {
      updateKit(editing.id, { name: name.trim(), tagline: tagline.trim(), icon });
      onClose();
      return;
    }
    const k = createKit({ name, tagline, icon, items: add });
    toast(`${k.name} is ready`, add?.length ? "Added to it" : "Now add its screens", "ok");
    if (add?.length) onClose();
    else openKit(k.id);
  };
  return (
    <BottomSheet
      z={720}
      icon={<KitIcon kit={{ name: name || "K", icon }} size={72} />}
      title={editing ? "Edit kit" : "New kit"}
      text={editing ? undefined : "One app’s screens together: its splash, onboarding, login and paywall."}
      primary={{ label: editing ? "Save" : "Create kit", run: submit }}
      onClose={onClose}
    >
      <div style={{ marginTop: 22 }}>
        <MdField label="App name" value={name} onChange={setName} autoFocus={!editing} error={tried && !name.trim() ? "Give it a name." : null} />
      </div>
      <div style={{ height: 14 }} />
      <MdField label="What is it?" value={tagline} onChange={setTagline} hint="One line, like “Habit tracker” or “Food delivery”" />
      <div style={{ margin: "22px 0 10px 6px", fontSize: 16, fontWeight: W_UI, color: C.sub }}>Icon</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {KIT_COLORS.map((c) => {
          const on = !icon.logo && icon.color === c;
          return (
            <button
              key={c}
              type="button"
              aria-label={`Colour ${c}`}
              aria-pressed={on}
              onClick={() => setIcon({ color: c })}
              style={{ width: 40, height: 40, borderRadius: 11, border: "none", background: c, cursor: "pointer", boxShadow: on ? "0 0 0 3px var(--surface), 0 0 0 5px var(--ink)" : "inset 0 0 0 1px rgba(0,0,0,0.08)" }}
            />
          );
        })}
      </div>
      {logos.length > 0 && (
        <>
          <div style={{ margin: "16px 0 10px 6px", fontSize: 14, color: C.sub }}>Or one of your logos</div>
          <div style={{ display: "flex", gap: 10, overflowX: "auto", scrollbarWidth: "none", padding: "4px 4px 6px" }}>
            {logos.map((l) => {
              const on = icon.logo === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  aria-label={l.name}
                  aria-pressed={on}
                  onClick={() => setIcon({ ...icon, logo: l.id })}
                  style={{ flex: "none", width: 52, padding: 0, border: "none", background: "none", borderRadius: 14, cursor: "pointer", boxShadow: on ? "0 0 0 3px var(--surface), 0 0 0 5px var(--ink)" : "none" }}
                >
                  <Shot item={l} radius={13} style={{ width: 52 }} />
                </button>
              );
            })}
          </div>
        </>
      )}
    </BottomSheet>
  );
}

/** Pick screens for a kit from the whole library: a warehouse at a time, or search by name. */
function ScreensSheet({ kitId, onClose }: { kitId: string; onClose: () => void }) {
  const kit = useKit(kitId);
  const all = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  const rooms = useMemo(() => allRooms().all, [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of all) m.set(i.room, (m.get(i.room) ?? 0) + 1);
    return m;
  }, [all]);
  const [room, setRoom] = useState<string>(() => (counts.get("splash") ? "splash" : (rooms.find((r) => counts.get(r.id))?.id ?? "")));
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [limit, setLimit] = useState(36);
  const inKit = useMemo(() => new Set(kit?.items ?? []), [kit]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = needle ? all.filter((i) => i.name.toLowerCase().includes(needle) || i.tags.some((t) => t.includes(needle))) : room === "saved" ? all.filter((i) => i.favorite) : all.filter((i) => i.room === room);
    return [...out].sort((a, b) => b.createdAt - a.createdAt || (a.id < b.id ? -1 : 1));
  }, [all, room, q]);
  useEffect(() => setLimit(36), [room, q]);
  if (!kit) return null;
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const submit = () => {
    if (picked.length) {
      addToKit(kit.id, picked);
      toast(`${picked.length} screen${picked.length === 1 ? "" : "s"} added`, kit.name, "ok");
    }
    onClose();
  };
  return (
    <BottomSheet
      z={700}
      title={`Add screens to ${kit.name}`}
      primary={{ label: picked.length ? `Add ${picked.length} screen${picked.length === 1 ? "" : "s"}` : "Done", run: submit, tone: picked.length ? "go" : "dark" }}
      onClose={onClose}
    >
      <div style={{ marginTop: 18 }}>
        <MdField label="Search by name" value={q} onChange={setQ} leading={<Ico name="search" size={18} color="var(--sub)" />} />
      </div>
      {!q.trim() && (
        <div style={{ display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none", margin: "14px -22px 0", padding: "0 22px 4px" }}>
          {all.some((i) => i.favorite) && <Chip on={room === "saved"} label="Saved" onClick={() => setRoom("saved")} />}
          {rooms
            .filter((r) => counts.get(r.id))
            .map((r) => (
              <Chip key={r.id} on={room === r.id} label={r.name} n={counts.get(r.id)} onClick={() => setRoom(r.id)} />
            ))}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px 10px", marginTop: 16 }}>
        {list.slice(0, limit).map((it) => {
          const there = inKit.has(it.id);
          const on = there || picked.includes(it.id);
          return (
            <button
              key={it.id}
              type="button"
              disabled={there}
              data-pick={it.id}
              onClick={() => toggle(it.id)}
              aria-pressed={on}
              style={{ position: "relative", border: "none", background: "none", padding: 0, textAlign: "left", fontFamily: FONT, color: C.ink, cursor: there ? "default" : "pointer", opacity: there ? 0.55 : 1, minWidth: 0 }}
            >
              <Shot item={it} radius={it.viewport === "mobile" ? 14 : 8} style={{ outline: on ? "3px solid var(--ink)" : "none", outlineOffset: 2 }} />
              {on && (
                <span style={{ position: "absolute", top: 6, right: 6, width: 26, height: 26, borderRadius: 999, background: there ? "var(--sub)" : C.green, color: "#fff", display: "grid", placeItems: "center" }}>
                  <Glyph name="check" size={16} stroke={3} />
                </span>
              )}
              <div style={{ marginTop: 6, fontSize: 12, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{there ? "In this kit" : it.name}</div>
            </button>
          );
        })}
      </div>
      {list.length === 0 && <div style={{ padding: "28px 0", textAlign: "center", color: C.sub }}>Nothing here.</div>}
      {list.length > limit && (
        <button type="button" onClick={() => setLimit((l) => l + 36)} style={{ display: "block", margin: "18px auto 4px", height: 40, padding: "0 18px", borderRadius: 999, border: "none", background: C.tile, color: C.ink, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer" }}>
          Show more ({list.length - limit})
        </button>
      )}
    </BottomSheet>
  );
}
