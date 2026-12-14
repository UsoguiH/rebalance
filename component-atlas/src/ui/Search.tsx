import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { allRooms, getState, updateItem, useStore } from "../lib/store";
import { enterRoom, setUi, useUi } from "../lib/ui";
import { search } from "../lib/search";
import { usePoster } from "../lib/posters";
import { FONT, W_UI } from "./kit";
import type { Item, Room } from "../types";
import { Ico } from "../browse/icons";

// Search: one plain white pill, and a white card under it.
//   empty  → tags to tap (with counts) and the components you opened lately, side by side
//   typing → matching warehouses as chips, then the best components as rows

const C = { ink: "var(--ink)", sub: "var(--sub)", faint: "var(--faint)", soft: "var(--raised)", line: "var(--line)" };
type Row = { kind: "room"; room: Room; count: number } | { kind: "item"; item: Item };

export function Search() {
  const open = useUi((u) => u.search);
  return <AnimatePresence>{open && <Panel key="search" />}</AnimatePresence>;
}

const openItem = (it: Item) => setUi({ search: false, fullId: it.id });

function Panel() {
  const leaving = !useIsPresent(); // going away: taps go straight to the page
  const items = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const close = () => setUi({ search: false });
  useEffect(() => {
    input.current?.focus();
  }, []);

  const query = q.trim();
  const { map } = useMemo(() => allRooms(), [custom]); // eslint-disable-line react-hooks/exhaustive-deps

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of items) m.set(i.room, (m.get(i.room) ?? 0) + 1);
    return m;
  }, [items]);
  const tags = useMemo(() => {
    const n = new Map<string, number>();
    for (const i of items) for (const t of i.tags) if (t !== "framer-motion") n.set(t, (n.get(t) ?? 0) + 1);
    return [...n.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
  }, [items]);
  const recent = useMemo(
    () =>
      items
        .filter((i) => i.openedAt > 0)
        .sort((a, b) => b.openedAt - a.openedAt)
        .slice(0, 12),
    [items],
  );

  const rows: Row[] = useMemo(() => {
    if (!query) return [];
    const low = query.toLowerCase();
    const rooms = allRooms()
      .all.filter((r) => r.name.toLowerCase().includes(low) || r.keywords.some((k) => k.startsWith(low)))
      .slice(0, 4)
      .map((room) => ({ kind: "room" as const, room, count: counts.get(room.id) ?? 0 }));
    const hits = search(getState().items, map, query, 12).map((h) => ({ kind: "item" as const, item: h.item }));
    return [...rooms, ...hits];
  }, [query, map, counts]);
  useEffect(() => setAt(0), [query]);

  const go = (r: Row | undefined) => {
    if (!r) return;
    if (r.kind === "room") enterRoom(r.room.id);
    else openItem(r.item);
  };
  const roomRows = rows.filter((r): r is Extract<Row, { kind: "room" }> => r.kind === "room");
  const itemRows = rows.filter((r): r is Extract<Row, { kind: "item" }> => r.kind === "item");

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 350, fontFamily: FONT, color: C.ink, pointerEvents: leaving ? "none" : undefined }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.12 }}
        onClick={close}
        style={{ position: "absolute", inset: 0, background: "var(--scrim)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}
      />
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8, transition: { duration: 0.1 } }}
        transition={{ type: "spring", stiffness: 700, damping: 45 }}
        style={{ position: "absolute", top: 12, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", padding: "0 12px", pointerEvents: "none" }}
      >
        {/* the field */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(rows[at]);
          }}
          style={{
            pointerEvents: "auto",
            width: "min(620px, 100%)",
            height: 58,
            borderRadius: 999,
            background: "var(--surface)",
            boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 10px 30px rgba(0,0,0,0.12)",
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "0 10px 0 20px",
          }}
        >
          <Ico name="search" size={21} color="var(--sub)" stroke={2} />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            aria-label={`Search ${items.length.toLocaleString()} components`}
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
            onKeyDown={(e) => {
              if (e.key === "Escape") close();
              else if (e.key === "ArrowDown") (e.preventDefault(), setAt((a) => Math.min(rows.length - 1, a + 1)));
              else if (e.key === "ArrowUp") (e.preventDefault(), setAt((a) => Math.max(0, a - 1)));
            }}
            style={{ flex: 1, minWidth: 0, height: "100%", border: "none", outline: "none", background: "none", fontFamily: FONT, fontSize: 18, color: C.ink, caretColor: "var(--ink)" }}
          />
          {q ? (
            <button type="button" aria-label="Clear" onClick={() => (setQ(""), input.current?.focus())} style={roundBtn}>
              <Ico name="x" size={16} color="var(--sub)" stroke={2.2} />
            </button>
          ) : (
            <button type="button" aria-label="Close search" onClick={close} style={{ ...roundBtn, background: "none", fontFamily: FONT, fontSize: 14, color: C.sub, width: "auto", padding: "0 10px" }}>
              Cancel
            </button>
          )}
        </form>

        {/* the card */}
        <div
          style={{
            pointerEvents: "auto",
            marginTop: 10,
            width: "min(620px, 100%)",
            maxHeight: "calc(100dvh - 96px)",
            overflowY: "auto",
            borderRadius: 30,
            background: "var(--surface)",
            boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 16px 44px rgba(0,0,0,0.14)",
            padding: "22px 0 18px",
          }}
        >
          {!query ? (
            <>
              <Section title="Tags">
                <Rail>
                  {tags.map(([t, n]) => (
                    <Chip key={t} label={cap(t)} count={n} onClick={() => (setQ("#" + t), input.current?.focus())} />
                  ))}
                </Rail>
              </Section>
              <Section
                title={recent.length ? "Recently viewed" : "Newest"}
                action={recent.length ? { label: "Clear", run: () => recent.forEach((i) => updateItem(i.id, { openedAt: 0 })) } : undefined}
              >
                <Rail gap={12}>
                  {(recent.length ? recent : [...items].sort((a, b) => b.createdAt - a.createdAt).slice(0, 12)).map((it) => (
                    <Tile key={it.id} item={it} onClick={() => openItem(it)} />
                  ))}
                </Rail>
              </Section>
            </>
          ) : rows.length === 0 ? (
            <div style={{ padding: "26px 24px 18px", textAlign: "center", color: C.sub, fontSize: 15 }}>
              Nothing found for “{query}”. Try fewer words.
            </div>
          ) : (
            <>
              {roomRows.length > 0 && (
                <Section title="Warehouses">
                  <Rail>
                    {roomRows.map((r) => (
                      <Chip key={r.room.id} label={r.room.name} count={r.count} onClick={() => enterRoom(r.room.id)} active={rows[at] === r} />
                    ))}
                  </Rail>
                </Section>
              )}
              {itemRows.length > 0 && (
                <Section title="Components" last>
                  <div style={{ padding: "0 10px" }}>
                    {itemRows.map((r) => {
                      const i = rows.indexOf(r);
                      return <ResultRow key={r.item.id} item={r.item} room={map.get(r.item.room)?.name ?? "Unsorted"} active={i === at} onHover={() => setAt(i)} onClick={() => go(r)} />;
                    })}
                  </div>
                </Section>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const roundBtn = { width: 36, height: 36, flex: "none", borderRadius: 999, border: "none", background: C.soft, display: "grid", placeItems: "center", cursor: "pointer" } as const;

function Section({ title, action, last, children }: { title: string; action?: { label: string; run: () => void }; last?: boolean; children: ReactNode }) {
  return (
    <div style={{ marginBottom: last ? 0 : 24 }}>
      <div style={{ display: "flex", alignItems: "center", padding: "0 24px", marginBottom: 12 }}>
        <span className="type-label" style={{ flex: 1, fontSize: 12.5, letterSpacing: 0.9, color: C.sub }}>{title}</span>
        {action && (
          <button onClick={action.run} style={{ border: "none", background: "none", padding: 4, fontFamily: FONT, fontSize: 14, color: C.sub, cursor: "pointer" }}>
            {action.label}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

/** A row that scrolls sideways and fades out at the right edge. */
function Rail({ children, gap = 8 }: { children: ReactNode; gap?: number }) {
  return (
    <div
      style={{
        display: "flex",
        gap,
        overflowX: "auto",
        padding: "0 24px",
        scrollbarWidth: "none",
        scrollSnapType: "x proximity",
        scrollPaddingLeft: 24,
        maskImage: "linear-gradient(90deg, #000 calc(100% - 44px), transparent)",
        WebkitMaskImage: "linear-gradient(90deg, #000 calc(100% - 44px), transparent)",
      }}
    >
      {children}
      <span style={{ flex: "none", width: 20 }} />
    </div>
  );
}

function Chip({ label, count, onClick, active }: { label: string; count: number; onClick: () => void; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      className="atlas-press"
      style={{
        flex: "none",
        height: 40,
        padding: "0 16px",
        borderRadius: 999,
        border: "none",
        background: active ? "#e8e8ea" : C.soft,
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontFamily: FONT,
        fontSize: 15,
        fontWeight: W_UI,
        color: C.ink,
        cursor: "pointer",
        scrollSnapAlign: "start",
        whiteSpace: "nowrap",
      }}
    >
      {label}
      <span style={{ fontSize: 13, color: C.faint, fontVariantNumeric: "tabular-nums" }}>{count}</span>
    </button>
  );
}

function Tile({ item, onClick }: { item: Item; onClick: () => void }) {
  const bg = useStore((s) => s.settings.bg);
  const poster = usePoster(item, bg, 25);
  const mobile = item.viewport === "mobile";
  return (
    <button onClick={onClick} className="atlas-press" style={{ flex: "none", width: 150, border: "none", background: "none", padding: 0, textAlign: "left", cursor: "pointer", fontFamily: FONT, scrollSnapAlign: "start" }}>
      <span style={{ display: "grid", placeItems: "center", width: 150, height: 150, borderRadius: 20, background: C.soft, overflow: "hidden" }}>
        <span
          style={{
            position: "relative",
            width: mobile ? 66 : 122,
            aspectRatio: mobile ? "390 / 844" : "1280 / 800",
            borderRadius: mobile ? 10 : 6,
            overflow: "hidden",
            background: poster.url ? "#fff" : "var(--placeholder)",
            boxShadow: "0 0 0 1px rgba(0,0,0,0.05), 0 6px 16px rgba(0,0,0,0.08)",
          }}
        >
          {poster.url && <img src={poster.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />}
        </span>
      </span>
      <span style={{ display: "block", marginTop: 10, fontSize: 15, fontWeight: W_UI, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</span>
    </button>
  );
}

function ResultRow({ item, room, active, onHover, onClick }: { item: Item; room: string; active: boolean; onHover: () => void; onClick: () => void }) {
  const bg = useStore((s) => s.settings.bg);
  const poster = usePoster(item, bg, 25);
  return (
    <button
      onMouseEnter={onHover}
      onClick={onClick}
      className="atlas-press"
      style={{ display: "flex", width: "100%", alignItems: "center", gap: 14, padding: "8px 14px", borderRadius: 18, border: "none", background: active ? C.soft : "transparent", color: C.ink, textAlign: "left", cursor: "pointer", fontFamily: FONT }}
    >
      <span style={{ flex: "none", width: 48, height: 48, borderRadius: 12, overflow: "hidden", background: poster.url ? "#fff" : "var(--raised)", boxShadow: "var(--ring)" }}>
        {poster.url && <img src={poster.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%" }} />}
      </span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span style={{ display: "block", fontSize: 16, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</span>
        <span style={{ display: "block", fontSize: 13, color: C.faint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{room}</span>
      </span>
      {active && <Ico name="arrow" size={17} color="var(--faint)" stroke={2} />}
    </button>
  );
}
