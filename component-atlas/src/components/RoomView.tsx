import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useVirtualizer } from "@tanstack/react-virtual";
import { LOBBY, LOBBY_ID } from "../rooms";
import { allRooms, setSettings, toggleFavorite, useStore } from "../lib/store";
import { backToMap, inspect, overlayOpen, setUi, useUi } from "../lib/ui";
import { search } from "../lib/search";
import { copyCode } from "../lib/actions";
import type { Item } from "../types";
import { ItemCard } from "./ItemCard";
import { Icon } from "./Icon";

type Sort = "recent" | "name" | "used" | "opened";
const SORTS: { id: Sort; label: string }[] = [
  { id: "recent", label: "Newest" },
  { id: "opened", label: "Recently viewed" },
  { id: "used", label: "Most copied" },
  { id: "name", label: "A → Z" },
];
const CARD_MIN = [210, 290, 400];

export function RoomView() {
  const roomId = useUi((u) => u.roomId) ?? LOBBY_ID;
  const items = useStore((s) => s.items);
  const customRooms = useStore((s) => s.customRooms);
  const density = useStore((s) => s.settings.density);
  const broken = useStore((s) => s.broken);
  const rooms = useMemo(() => allRooms(), [customRooms]); // eslint-disable-line react-hooks/exhaustive-deps
  const isLobby = roomId === LOBBY_ID;
  const room = isLobby ? LOBBY : rooms.map.get(roomId) ?? LOBBY;
  const color = isLobby ? "#a78bfa" : room.color;

  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const [tags, setTags] = useState<string[]>([]);
  const [favOnly, setFavOnly] = useState(false);
  const [lobbyRoom, setLobbyRoom] = useState<string | null>(null);
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQ("");
    setTags([]);
    setSel(0);
    setLobbyRoom(null);
  }, [roomId]);

  const inRoom = useMemo(() => (isLobby ? items : items.filter((i) => i.room === roomId)), [items, roomId, isLobby]);

  const topTags = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of inRoom) for (const t of it.tags) m.set(t, (m.get(t) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14);
  }, [inRoom]);

  const roomCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of items) m.set(it.room, (m.get(it.room) ?? 0) + 1);
    return m;
  }, [items]);

  const list = useMemo(() => {
    let base = inRoom;
    if (lobbyRoom) base = base.filter((i) => i.room === lobbyRoom);
    if (favOnly) base = base.filter((i) => i.favorite);
    if (tags.length) base = base.filter((i) => tags.every((t) => i.tags.includes(t)));
    if (q.trim()) return search(base, rooms.map, q, Infinity, broken).map((h) => h.item);
    const sorted = [...base];
    if (sort === "recent") sorted.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "used") sorted.sort((a, b) => b.uses - a.uses || b.createdAt - a.createdAt);
    if (sort === "opened") sorted.sort((a, b) => b.openedAt - a.openedAt || b.createdAt - a.createdAt);
    return sorted;
  }, [inRoom, lobbyRoom, favOnly, tags, q, sort, rooms, broken]);

  // ---------- virtual grid ----------
  const scroller = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1200);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const GAP = 18;
  const PAD = 32;
  const inner = Math.max(300, width - PAD * 2);
  const cols = Math.max(1, Math.floor((inner + GAP) / (CARD_MIN[density] + GAP)));
  const cardW = (inner - GAP * (cols - 1)) / cols;
  const cardH = Math.round(cardW * 0.68 + 62);
  const rows = Math.ceil(list.length / cols);
  const virt = useVirtualizer({
    count: rows,
    getScrollElement: () => scroller.current,
    estimateSize: () => cardH + GAP,
    overscan: 2,
  });
  useEffect(() => virt.measure(), [cardH, cols, virt]);

  const ids = useMemo(() => list.map((i) => i.id), [list]);
  const open = (i: number) => {
    const it = list[i];
    if (it) inspect(it.id, ids);
  };

  // keep selection in range + visible
  useEffect(() => setSel((s) => Math.min(s, Math.max(0, list.length - 1))), [list.length]);
  const scrollToSel = (i: number) => virt.scrollToIndex(Math.floor(i / cols), { align: "auto" });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overlayOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
      const typing = (e.target as HTMLElement)?.closest("input,textarea,select");
      if (typing) {
        if (e.key === "Escape") {
          (e.target as HTMLElement).blur();
          if (q) setQ("");
        } else if (e.key === "ArrowDown" || e.key === "Enter") {
          (e.target as HTMLElement).blur();
          if (e.key === "Enter" && list.length) open(sel);
        }
        return;
      }
      const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
      if (step[e.key] !== undefined) {
        e.preventDefault();
        setSel((s) => {
          const n = Math.max(0, Math.min(list.length - 1, s + step[e.key]));
          scrollToSel(n);
          return n;
        });
      } else if (e.key === "Enter") open(sel);
      else if (e.key === "Escape" || e.key === "Backspace") backToMap();
      else if (e.key === "/") {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === "f" && list[sel]) toggleFavorite(list[sel].id);
      else if (e.key === "c" && list[sel]) copyCode(list[sel]);
      else if (e.key === "n") {
        e.preventDefault();
        setUi({ add: { room: isLobby ? undefined : roomId } });
      }
      else if (e.key.length === 1 && /[\p{L}\p{N}#]/u.test(e.key) && e.key !== "?") {
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const toggleTag = (t: string) => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));

  return (
    <motion.div
      className="absolute inset-0 flex flex-col"
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[70%] -translate-x-1/2 rounded-full opacity-25 blur-[120px]" style={{ background: color }} />

      {/* header */}
      <div className="relative z-10 px-8 pt-20">
        <div className="flex flex-wrap items-end gap-5">
          <motion.button
            whileHover={{ x: -3 }}
            onClick={backToMap}
            className="mb-1 flex items-center gap-1.5 rounded-xl border border-fg/10 bg-fg/5 px-3 py-2 text-sm text-ink-200 hover:bg-fg/10"
            title="Back to map (Esc)"
          >
            <Icon name="arrowLeft" size={15} /> Map
          </motion.button>
          <div className="flex items-center gap-4">
            <motion.span
              initial={{ scale: 0.6, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="grid h-14 w-14 place-items-center rounded-2xl"
              style={{ background: color + "22", color, boxShadow: `0 0 40px ${color}44` }}
            >
              <Icon name={room.icon} size={26} />
            </motion.span>
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight">{isLobby ? "Lobby" : room.name}</h1>
              <p className="text-sm text-ink-300">
                {list.length === inRoom.length ? `${inRoom.length.toLocaleString()} components` : `${list.length.toLocaleString()} of ${inRoom.length.toLocaleString()} components`}
                {isLobby && " across every room"}
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {room.custom && (
              <button onClick={() => setUi({ roomDialog: { editId: room.id } })} className="grid h-10 w-10 place-items-center rounded-xl border border-fg/10 bg-fg/5 text-ink-200 hover:bg-fg/10" title="Edit room">
                <Icon name="settings" size={16} />
              </button>
            )}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setUi({ add: { room: isLobby ? undefined : roomId } })}
              className="flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-paper"
              style={{ background: color }}
            >
              <Icon name="plus" size={16} strokeWidth={2.4} /> Add here
            </motion.button>
          </div>
        </div>

        {/* toolbar */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-sm">
            <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setSel(0);
              }}
              placeholder={`Search in ${isLobby ? "all rooms" : room.name}…  (#tag, is:fav, -word)`}
              className="h-10 w-full rounded-xl border border-fg/10 bg-fg/5 pl-9 pr-10 text-sm outline-none placeholder:text-ink-400 focus:border-fg/25 focus:bg-fg/[0.07]"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2">/</kbd>
          </div>
          <Seg value={sort} onChange={setSort} options={SORTS} />
          <button
            onClick={() => setFavOnly((f) => !f)}
            className={"flex h-10 items-center gap-1.5 rounded-xl border px-3 text-sm " + (favOnly ? "border-amber-300/50 bg-amber-300/10 text-amber-600" : "border-fg/10 bg-fg/5 text-ink-300 hover:text-fg")}
          >
            <Icon name="star" size={15} /> Favorites
          </button>
          <div className="ml-auto flex items-center gap-1 rounded-xl border border-fg/10 bg-fg/5 p-1">
            {[0, 1, 2].map((d) => (
              <button
                key={d}
                onClick={() => setSettings({ density: d as 0 | 1 | 2 })}
                className={"grid h-8 w-8 place-items-center rounded-lg " + (density === d ? "bg-fg/15 text-fg" : "text-ink-400 hover:text-fg")}
                title={["Small cards", "Medium cards", "Large cards"][d]}
              >
                <span className="grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${3 - d}, 1fr)` }}>
                  {Array.from({ length: (3 - d) * (3 - d) }).map((_, i) => (
                    <span key={i} className="rounded-[1.5px] bg-current" style={{ width: 12 / (3 - d) - 1, height: 12 / (3 - d) - 1 }} />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </div>

        {(topTags.length > 0 || isLobby) && (
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [mask-image:linear-gradient(90deg,#000_92%,transparent)]">
            {isLobby &&
              rooms.all
                .filter((r) => roomCounts.get(r.id))
                .map((r) => (
                  <Chip key={r.id} active={lobbyRoom === r.id} color={r.color} onClick={() => setLobbyRoom((x) => (x === r.id ? null : r.id))}>
                    <Icon name={r.icon} size={12} /> {r.name} <span className="opacity-50">{roomCounts.get(r.id)}</span>
                  </Chip>
                ))}
            {isLobby && roomCounts.get(LOBBY_ID) ? (
              <Chip active={lobbyRoom === LOBBY_ID} color="#9aa1bd" onClick={() => setLobbyRoom((x) => (x === LOBBY_ID ? null : LOBBY_ID))}>
                Unsorted <span className="opacity-50">{roomCounts.get(LOBBY_ID)}</span>
              </Chip>
            ) : null}
            {isLobby && topTags.length > 0 && <span className="mx-1 w-px shrink-0 bg-fg/10" />}
            {topTags.map(([t, n]) => (
              <Chip key={t} active={tags.includes(t)} color={color} onClick={() => toggleTag(t)}>
                #{t} <span className="opacity-50">{n}</span>
              </Chip>
            ))}
          </div>
        )}
      </div>

      {/* grid */}
      <div ref={scroller} className="relative mt-3 flex-1 overflow-y-auto">
        {list.length === 0 ? (
          <EmptyRoom color={color} icon={room.icon} filtered={inRoom.length > 0} onAdd={() => setUi({ add: { room: isLobby ? undefined : roomId } })} />
        ) : (
          <div className="relative" style={{ height: virt.getTotalSize() + 40 }}>
            {virt.getVirtualItems().map((row) => (
              <div key={row.key} className="absolute left-0 right-0 flex" style={{ top: row.start + 8, gap: GAP, paddingLeft: PAD, paddingRight: PAD }}>
                {Array.from({ length: cols }).map((_, c) => {
                  const i = row.index * cols + c;
                  const it: Item | undefined = list[i];
                  if (!it) return <div key={c} style={{ width: cardW }} />;
                  return (
                    <div key={it.id} style={{ width: cardW }}>
                      <ItemCard
                        item={it}
                        room={rooms.map.get(it.room)}
                        showRoom={isLobby}
                        selected={i === sel}
                        height={cardH}
                        onOpen={() => {
                          setSel(i);
                          open(i);
                        }}
                        onHover={() => setSel(i)}
                      />
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-4 rounded-full border border-fg/10 bg-ink-900/80 px-4 py-2 text-xs text-ink-300 backdrop-blur-xl md:flex">
        <span>
          <kbd>←↑→↓</kbd> select
        </span>
        <span>
          <kbd>↵</kbd> open
        </span>
        <span>
          <kbd>C</kbd> copy
        </span>
        <span>
          <kbd>F</kbd> favorite
        </span>
        <span>
          <kbd>Esc</kbd> map
        </span>
      </div>
    </motion.div>
  );
}

function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[] }) {
  return (
    <div className="flex h-10 items-center rounded-xl border border-fg/10 bg-fg/5 p-1">
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange(o.id)} className="relative h-8 rounded-lg px-3 text-[13px]">
          {value === o.id && <motion.span layoutId="seg-sort" className="absolute inset-0 rounded-lg bg-fg/12 ring-1 ring-fg/10" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span className={"relative " + (value === o.id ? "text-fg" : "text-ink-300")}>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function Chip({ active, color, onClick, children }: { active: boolean; color: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      layout
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      className="flex h-7 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[12px]"
      style={{ borderColor: active ? color + "88" : "#0b0b1014", background: active ? color + "22" : "#0b0b1008", color: active ? "#fff" : "#9aa1bd" }}
    >
      {children}
    </motion.button>
  );
}

function EmptyRoom({ color, icon, filtered, onAdd }: { color: string; icon: string; filtered: boolean; onAdd: () => void }) {
  return (
    <div className="grid h-full place-items-center pb-24">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <motion.div className="absolute inset-0 rounded-3xl blur-2xl" style={{ background: color }} animate={{ opacity: [0.15, 0.35, 0.15] }} transition={{ repeat: Infinity, duration: 3 }} />
          <motion.div
            animate={{ y: [0, -8, 0], rotate: [0, -3, 3, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="relative grid h-20 w-20 place-items-center rounded-3xl border border-fg/10 bg-ink-850"
            style={{ color }}
          >
            <Icon name={filtered ? "search" : icon} size={34} />
          </motion.div>
        </div>
        <h3 className="mt-6 font-display text-xl font-semibold">{filtered ? "Nothing matches" : "This room is empty"}</h3>
        <p className="mt-2 max-w-xs text-sm text-ink-300">
          {filtered ? "Try fewer filters or a different word." : "Paste code, or drop .jsx / .tsx / .html files anywhere on the page."}
        </p>
        {!filtered && (
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={onAdd} className="mt-6 rounded-xl px-5 py-2.5 text-sm font-semibold text-paper" style={{ background: color }}>
            Add the first one
          </motion.button>
        )}
      </div>
    </div>
  );
}

