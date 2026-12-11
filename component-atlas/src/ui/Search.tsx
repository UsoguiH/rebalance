import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { allRooms, getState, useStore } from "../lib/store";
import { enterRoom, setUi, useUi } from "../lib/ui";
import { search } from "../lib/search";
import { usePoster } from "../lib/posters";
import { Icon } from "../components/Icon";
import { Circle, FONT, Glyph, ink, spring, whitePill } from "./kit";
import type { Item, Room } from "../types";

type Row =
  | { kind: "room"; room: Room; count: number }
  | { kind: "item"; item: Item };

/** The address bar grows into a search field; results drop out of it on a dark card. */
export function Search() {
  const open = useUi((u) => u.search);
  return <AnimatePresence>{open && <Panel key="search" />}</AnimatePresence>;
}

function Panel() {
  const items = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const close = () => setUi({ search: false });
  useEffect(() => {
    const t = setTimeout(() => input.current?.focus(), 60);
    return () => clearTimeout(t);
  }, []);

  const rows: Row[] = useMemo(() => {
    const { all, map } = allRooms();
    const counts = new Map<string, number>();
    for (const i of items) counts.set(i.room, (counts.get(i.room) ?? 0) + 1);
    const query = q.trim().toLowerCase();
    if (!query) {
      const recent = [...items]
        .filter((i) => i.openedAt > 0)
        .sort((a, b) => b.openedAt - a.openedAt);
      const list = (
        recent.length
          ? recent
          : [...items].sort((a, b) => b.createdAt - a.createdAt)
      ).slice(0, 7);
      return list.map((item) => ({ kind: "item" as const, item }));
    }
    const rooms = all
      .filter(
        (r) =>
          r.name.toLowerCase().includes(query) ||
          r.keywords.some((k) => k.startsWith(query)),
      )
      .slice(0, 3);
    const hits = search(getState().items, map, q, 8).map((h) => h.item);
    return [
      ...rooms.map((room) => ({
        kind: "room" as const,
        room,
        count: counts.get(room.id) ?? 0,
      })),
      ...hits.map((item) => ({ kind: "item" as const, item })),
    ];
  }, [q, items, custom]);
  useEffect(() => setAt(0), [q]);

  const go = (r: Row | undefined) => {
    if (!r) return;
    if (r.kind === "room") enterRoom(r.room.id);
    else enterRoom(r.item.room, r.item.id);
  };

  return (
    <motion.div
      style={{ position: "fixed", inset: 0, zIndex: 350, fontFamily: FONT }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={close}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(240,240,240,0.7)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 14,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "0 14px",
        }}
      >
        <div style={{ display: "flex", gap: 10, width: "min(560px, 100%)" }}>
          <motion.form
            layoutId="address"
            transition={spring}
            onSubmit={(e) => {
              e.preventDefault();
              go(rows[at]);
            }}
            style={{
              ...whitePill,
              flex: 1,
              height: 48,
              borderRadius: 999,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 18px",
            }}
          >
            <span style={{ color: "#3a3a3c", display: "grid" }}>
              <Glyph name="search" size={18} stroke={2.2} />
            </span>
            <input
              ref={input}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") close();
                else if (e.key === "ArrowDown")
                  (e.preventDefault(),
                    setAt((a) => Math.min(rows.length - 1, a + 1)));
                else if (e.key === "ArrowUp")
                  (e.preventDefault(), setAt((a) => Math.max(0, a - 1)));
              }}
              placeholder={`Search ${items.length.toLocaleString()} components`}
              spellCheck={false}
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 16,
                fontWeight: 500,
                color: "#111",
                fontFamily: FONT,
              }}
            />
          </motion.form>
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={spring}
          >
            <Circle label="Close" onClick={close}>
              <Glyph name="close" size={20} stroke={2.4} />
            </Circle>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.97, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, scale: 0.98, filter: "blur(6px)" }}
          transition={{ ...spring, delay: 0.05 }}
          style={{
            marginTop: 10,
            width: "min(560px, 100%)",
            padding: 8,
            borderRadius: 28,
            background: "rgba(44,44,46,0.97)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
            maxHeight: "calc(100vh - 110px)",
            overflow: "auto",
          }}
        >
          <div
            style={{
              padding: "8px 16px 6px",
              fontSize: 12,
              fontWeight: 500,
              color: ink.mute,
            }}
          >
            {q.trim()
              ? rows.length
                ? "Best matches"
                : "Nothing found. Try fewer words."
              : "Recently opened"}
          </div>
          {rows.map((r, i) => (
            <ResultRow
              key={r.kind === "room" ? "r" + r.room.id : r.item.id}
              row={r}
              active={i === at}
              onHover={() => setAt(i)}
              onClick={() => go(r)}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}

function ResultRow({
  row,
  active,
  onHover,
  onClick,
}: {
  row: Row;
  active: boolean;
  onHover: () => void;
  onClick: () => void;
}) {
  const bg = useStore((s) => s.settings.bg);
  const poster = usePoster(row.kind === "item" ? row.item : undefined, bg, 25);
  const room =
    row.kind === "item" ? allRooms().map.get(row.item.room) : row.room;
  return (
    <motion.button
      layout
      onMouseEnter={onHover}
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      style={{
        display: "flex",
        width: "100%",
        alignItems: "center",
        gap: 14,
        padding: "8px 10px",
        borderRadius: 20,
        border: "none",
        background: active ? ink.darkHover : "transparent",
        color: "#fff",
        textAlign: "left",
        cursor: "pointer",
        fontFamily: FONT,
      }}
    >
      <span
        style={{
          flex: "none",
          width: 44,
          height: 44,
          borderRadius: 12,
          overflow: "hidden",
          background: row.kind === "room" ? "#fff" : "#48484a",
          display: "grid",
          placeItems: "center",
          color: "#111",
        }}
      >
        {row.kind === "room" ? (
          <Icon name={row.room.icon} size={20} strokeWidth={2} />
        ) : poster.url ? (
          <img
            src={poster.url}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
      </span>
      <span style={{ minWidth: 0, flex: 1 }}>
        <span
          style={{
            display: "block",
            fontSize: 16,
            fontWeight: 500,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.kind === "room" ? row.room.name : row.item.name}
        </span>
        <span
          style={{
            display: "block",
            fontSize: 13,
            color: ink.mute,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {row.kind === "room"
            ? `Warehouse · ${row.count} components`
            : (room?.name ?? "Unsorted")}
        </span>
      </span>
      {active && (
        <span style={{ color: ink.mute, display: "grid", paddingRight: 6 }}>
          <Glyph name="enter" size={18} />
        </span>
      )}
    </motion.button>
  );
}
