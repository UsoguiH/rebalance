import {
  memo,
  useCallback,
  useSyncExternalStore,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  allRooms,
  deleteItems,
  deleteRoom,
  restoreItems,
  toast,
  toggleFavorite,
  useStore,
} from "../lib/store";
import {
  confirmDanger,
  enterRoom,
  goHome,
  openAdd,
  openSearch,
  setUi,
  startBuild,
  useUi,
} from "../lib/ui";
import { usePoster } from "../lib/posters";
import { tailwindFor } from "../lib/tailwind";
import { copyCode, copyForClaude } from "../lib/actions";
import { DISTRICTS, LOBBY_ID } from "../rooms";
import { Mark } from "../ui/Nav";
import { DarkMenu, FONT, useWide, type MenuItem } from "../ui/kit";
import type { Item, Room } from "../types";
import { Ico } from "./icons";

// The library as one calm, scrolling page:
//   a directory of every warehouse at the top (grouped in columns),
//   then Mobile / Web, a sort, a filter, and a grid of big screen cards that loads as you scroll.
// A card opens the component page (Detail).

export type Platform = "mobile" | "web";
type Sort = "latest" | "copied" | "opened" | "az";
const SORTS: { id: Sort; label: string }[] = [
  { id: "latest", label: "Latest" },
  { id: "copied", label: "Most copied" },
  { id: "opened", label: "Recently opened" },
  { id: "az", label: "A–Z" },
];
const PAGE = 36;
const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform);
export const platformOf = (i: Pick<Item, "viewport">): Platform =>
  i.viewport === "mobile" ? "mobile" : "web";

const C = {
  ink: "#111",
  sub: "#6b6b70",
  faint: "#a3a3a8",
  card: "#f3f3f3",
  line: "#ececec",
};

export function Browse() {
  const items = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => (u.screen === "room" ? u.roomId : null));
  const focusId = useUi((u) => u.focusId);
  const savedOnly = useUi(
    (u) => u.screen === "home" && u.collection === "saved",
  );
  const wide = useWide();

  const { all: rooms, map: roomMap } = useMemo(() => allRooms(), [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const room = roomId
    ? (roomMap.get(roomId) ?? (roomId === LOBBY_ID ? UNSORTED : undefined))
    : undefined;

  const [platform, setPlatform] = useState<Platform>("mobile");
  const [sort, setSort] = useState<Sort>("latest");
  const [tags, setTags] = useState<string[]>([]);
  const [shown, setShown] = useState(PAGE);
  const scroller = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState<{ item: Item; x: number; y: number } | null>(
    null,
  );
  const onMenu = useCallback(
    (item: Item, x: number, y: number) => setMenu({ item, x, y }),
    [],
  );
  const closeMenu = useCallback(() => setMenu(null), []);
  const [scrolled, setScrolled] = useState(false);

  // a search hit or a freshly added component: open its page straight away
  useEffect(() => {
    if (!focusId) return;
    setUi({ fullId: focusId, focusId: null });
  }, [focusId]);

  // the scope: everything, one warehouse, or saved
  const scope = useMemo(
    () =>
      items.filter(
        (i) =>
          (roomId ? i.room === roomId : true) &&
          (savedOnly ? i.favorite : true),
      ),
    [items, roomId, savedOnly],
  );
  const counts = useMemo(() => {
    let m = 0;
    for (const i of scope) if (i.viewport === "mobile") m++;
    return { mobile: m, web: scope.length - m };
  }, [scope]);

  // walking into a warehouse with nothing for this platform: show the platform it has
  useEffect(() => {
    if (
      counts[platform] === 0 &&
      counts[platform === "mobile" ? "web" : "mobile"] > 0
    )
      setPlatform(platform === "mobile" ? "web" : "mobile");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, savedOnly]);
  useEffect(() => {
    setShown(PAGE);
    setTags([]);
    scroller.current?.scrollTo({ top: 0 });
  }, [roomId, savedOnly]);
  useEffect(() => setShown(PAGE), [platform, sort, tags]);

  const onPlatform = useMemo(
    () => scope.filter((i) => platformOf(i) === platform),
    [scope, platform],
  );
  const topTags = useMemo(() => {
    const n = new Map<string, number>();
    for (const i of onPlatform)
      for (const t of i.tags)
        if (t !== "framer-motion") n.set(t, (n.get(t) ?? 0) + 1);
    return [...n.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 18)
      .map(([t]) => t);
  }, [onPlatform]);
  const list = useMemo(() => {
    const out = tags.length
      ? onPlatform.filter((i) => tags.every((t) => i.tags.includes(t)))
      : [...onPlatform];
    if (sort === "latest") out.sort((a, b) => b.createdAt - a.createdAt);
    else if (sort === "copied")
      out.sort((a, b) => b.uses - a.uses || b.createdAt - a.createdAt);
    else if (sort === "opened")
      out.sort((a, b) => b.openedAt - a.openedAt || b.createdAt - a.createdAt);
    else out.sort((a, b) => a.name.localeCompare(b.name));
    return out;
  }, [onPlatform, tags, sort]);

  // load the next page when the bottom comes into view
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (e) => e[0].isIntersecting && setShown((n) => n + PAGE),
      { root: scroller.current, rootMargin: "1200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [list.length]);

  const pad = wide ? 40 : 16;
  const roomCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of items) m.set(i.room, (m.get(i.room) ?? 0) + 1);
    return m;
  }, [items]);

  return (
    <div
      ref={scroller}
      onScroll={(e) => {
        setScrolled(e.currentTarget.scrollTop > 4);
        if (menu) setMenu(null);
      }}
      style={{
        position: "absolute",
        inset: 0,
        overflowY: "auto",
        overflowX: "hidden",
        background: "#fff",
        color: C.ink,
        fontFamily: FONT,
      }}
    >
      <style>{`.dir-link:hover span:first-child{opacity:.55}.dir-link span{transition:opacity .15s}`}</style>
      <TopBar
        wide={wide}
        pad={pad}
        scrolled={scrolled}
        savedOnly={savedOnly}
        platform={platform}
        onAdd={() => openAdd(roomId ?? undefined)}
      />

      <div
        style={{ maxWidth: 1360, margin: "0 auto", padding: `0 ${pad}px 80px` }}
      >
        {room ? (
          <RoomHead
            room={room}
            count={scope.length}
            rooms={rooms}
            counts={roomCounts}
          />
        ) : savedOnly ? (
          <PageHead
            kicker="Your library"
            title="Saved"
            sub={`${scope.length} saved component${scope.length === 1 ? "" : "s"}`}
          />
        ) : (
          <Directory rooms={rooms} counts={roomCounts} wide={wide} />
        )}

        <Toolbar
          platform={platform}
          setPlatform={setPlatform}
          counts={counts}
          sort={sort}
          setSort={setSort}
          topTags={topTags}
          tags={tags}
          setTags={setTags}
          wide={wide}
        />

        {list.length === 0 ? (
          <Empty
            text={
              scope.length === 0
                ? savedOnly
                  ? "Nothing saved yet. Tap the bookmark on any card to keep it here."
                  : "Nothing here yet."
                : "No components match this filter."
            }
            onAdd={savedOnly ? undefined : () => openAdd(roomId ?? undefined)}
          />
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(auto-fill, minmax(${platform === "mobile" ? (wide ? 260 : 150) : wide ? 380 : 280}px, 1fr))`,
              gap: wide ? "36px 24px" : "24px 12px",
            }}
          >
            {list.slice(0, shown).map((it, i) => (
              <ScreenCard
                key={it.id}
                item={it}
                index={i % PAGE}
                caption={
                  screen === "room"
                    ? tagLine(it)
                    : (roomMap.get(it.room)?.name ?? "Unsorted")
                }
                wide={wide}
                onMenu={onMenu}
              />
            ))}
          </div>
        )}
        <CardMenu menu={menu} inRoom={screen === "room"} onClose={closeMenu} />
        <div ref={sentinel} style={{ height: 1 }} />
        {shown < list.length && (
          <div
            style={{
              padding: "28px 0",
              textAlign: "center",
              color: C.faint,
              fontSize: 14,
            }}
          >
            Loading more…
          </div>
        )}
      </div>
    </div>
  );
}

const UNSORTED: Room = {
  id: LOBBY_ID,
  name: "Unsorted",
  icon: "box",
  color: "#999",
  district: "custom",
  keywords: [],
  viewport: "desktop",
};
const tagLine = (it: Item) =>
  it.tags
    .filter((t) => t !== "framer-motion")
    .slice(0, 3)
    .join(" · ") || (it.kind === "html" ? "HTML" : "React");

// ---------- top bar ----------
function TopBar({
  wide,
  pad,
  scrolled,
  savedOnly,
  platform,
  onAdd,
}: {
  wide: boolean;
  pad: number;
  scrolled: boolean;
  savedOnly: boolean;
  platform: Platform;
  onAdd: () => void;
}) {
  const screen = useUi((u) => u.screen);
  const link = (on: boolean): CSSProperties => ({
    border: "none",
    background: "none",
    padding: "6px 2px",
    fontFamily: FONT,
    fontSize: 15,
    fontWeight: on ? 600 : 500,
    color: on ? C.ink : C.faint,
    cursor: "pointer",
  });
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "rgba(255,255,255,0.94)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: `1px solid ${scrolled ? C.line : "transparent"}`,
        transition: "border-color .2s",
      }}
    >
      <div
        style={{
          maxWidth: 1360,
          margin: "0 auto",
          height: wide ? 72 : 60,
          padding: `0 ${pad}px`,
          display: "flex",
          alignItems: "center",
          gap: wide ? 28 : 12,
        }}
      >
        <button
          onClick={() => goHome()}
          aria-label="All components"
          style={{
            border: "none",
            background: "none",
            padding: 0,
            display: "flex",
            alignItems: "center",
            gap: 8,
            cursor: "pointer",
            color: C.ink,
          }}
        >
          <Mark size={26} />
          {wide && (
            <span
              style={{ fontSize: 17, fontWeight: 700, letterSpacing: -0.3 }}
            >
              Atlas
            </span>
          )}
        </button>
        <div style={{ display: "flex", gap: wide ? 20 : 12 }}>
          <button style={link(!savedOnly)} onClick={() => goHome()}>
            {screen === "room" || !wide ? "All" : "Components"}
          </button>
          <button style={link(savedOnly)} onClick={() => goHome("saved")}>
            Saved
          </button>
        </div>
        <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
          {wide ? (
            <button
              onClick={openSearch}
              style={{
                width: "min(360px, 100%)",
                height: 42,
                borderRadius: 999,
                border: "none",
                background: "#f1f1f1",
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "0 16px",
                fontFamily: FONT,
                fontSize: 15,
                color: C.faint,
                cursor: "pointer",
              }}
            >
              <Ico name="search" size={18} color="#111" />
              <span style={{ flex: 1, textAlign: "left" }}>
                Search {platform === "mobile" ? "mobile" : "web"} components…
              </span>
              <span style={{ fontSize: 12, fontWeight: 600, color: C.faint }}>
                {isMac ? "⌘K" : "Ctrl K"}
              </span>
            </button>
          ) : null}
        </div>
        {!wide && <IconBtn label="Search" name="search" onClick={openSearch} />}
        <MoreMenu onAdd={onAdd} />
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onAdd}
          style={{
            height: 40,
            padding: "0 16px 0 12px",
            borderRadius: 999,
            border: "none",
            background: "#111",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontFamily: FONT,
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <Ico name="plus" size={18} color="#fff" />
          Add
        </motion.button>
      </div>
    </div>
  );
}

/** ⋮ : the few things you can do from anywhere, in the dark menu. */
function MoreMenu({ onAdd }: { onAdd: () => void }) {
  const [open, setOpen] = useState(false);
  const dir = useDirOpen();
  const screen = useUi((u) => u.screen);
  const close = useCallback(() => setOpen(false), []);
  const items: MenuItem[] = [
    { label: "Search", icon: "search", run: openSearch },
    { label: "Add component", icon: "upload", run: onAdd },
    { label: "New warehouse", icon: "cube", run: startBuild },
    { label: "Saved", icon: "star", run: () => goHome("saved") },
  ];
  if (screen === "home")
    items.push({
      label: dir ? "Hide warehouses" : "Show warehouses",
      icon: "toggle",
      run: () => setDirOpen(!dir),
    });
  return (
    <div style={{ position: "relative" }}>
      <IconBtn
        label="More"
        name="more"
        active={open}
        onClick={() => setOpen(!open)}
      />
      <DarkMenu
        open={open}
        items={items}
        onClose={close}
        origin="top right"
        style={{ top: 48, right: -4 }}
      />
    </div>
  );
}

function IconBtn({
  name,
  label,
  onClick,
  active,
}: {
  name: string;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{
        width: 40,
        height: 40,
        borderRadius: 999,
        border: "none",
        background: active ? "#111" : "transparent",
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
      }}
    >
      <Ico name={name} size={20} color={active ? "#fff" : "#111"} />
    </button>
  );
}

// ---------- directory ----------
// shown or folded away; remembered, and shared with the ⋮ menu
let dirOpen = (() => {
  try {
    return localStorage.getItem("atlas.dir") !== "0";
  } catch {
    return true;
  }
})();
const dirLs = new Set<() => void>();
function setDirOpen(v: boolean) {
  dirOpen = v;
  try {
    localStorage.setItem("atlas.dir", v ? "1" : "0");
  } catch {
    /* remembered for this visit only */
  }
  dirLs.forEach((l) => l());
}
const useDirOpen = () =>
  useSyncExternalStore(
    (l) => (dirLs.add(l), () => void dirLs.delete(l)),
    () => dirOpen,
  );
function Directory({
  rooms,
  counts,
  wide,
}: {
  rooms: Room[];
  counts: Map<string, number>;
  wide: boolean;
}) {
  const cols = DISTRICTS.map((d) => ({
    d,
    rooms: rooms.filter((r) => r.district === d.id),
  }));
  const loose = counts.get(LOBBY_ID) ?? 0;
  const mine = cols.find((c) => c.d.id === "custom")!;
  if (loose) mine.rooms = [...mine.rooms, UNSORTED];
  // custom last
  const order = [...cols.filter((c) => c.d.id !== "custom"), mine];
  const open = useDirOpen();
  const toggle = () => setDirOpen(!open);
  const total = order.reduce((n, c) => n + c.rooms.length, 0);
  return (
    <div style={{ paddingTop: wide ? 24 : 14 }}>
      <button
        onClick={toggle}
        aria-expanded={open}
        style={{
          border: "none",
          background: "none",
          padding: "6px 0",
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontFamily: FONT,
          fontSize: 14,
          fontWeight: 600,
          color: C.ink,
          cursor: "pointer",
        }}
      >
        Warehouses
        <span style={{ fontWeight: 500, color: C.faint }}>{total}</span>
        <span
          style={{
            height: 26,
            padding: "0 10px 0 8px",
            borderRadius: 999,
            background: "#f1f1f1",
            display: "flex",
            alignItems: "center",
            gap: 3,
            fontSize: 12,
            fontWeight: 600,
            color: C.sub,
          }}
        >
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            style={{ display: "grid" }}
          >
            <Ico name="chevronDown" size={14} color="#6b6b70" stroke={2.2} />
          </motion.span>
          {open ? "Hide" : "Show"}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="dir"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.3, 0, 0.2, 1] }}
            style={{ overflow: "hidden", margin: wide ? undefined : "0 -16px" }}
          >
            <div
              style={{
                display: wide ? "grid" : "flex",
                gridTemplateColumns: wide
                  ? "repeat(auto-fit, minmax(170px, 1fr))"
                  : undefined,
                gap: wide ? "28px 24px" : 28,
                padding: wide ? "18px 0 8px" : "14px 0 6px",
                overflowX: wide ? undefined : "auto",
                paddingLeft: wide ? undefined : 16,
                paddingRight: wide ? undefined : 16,
                scrollbarWidth: "none",
              }}
            >
              {order.map(({ d, rooms }) => (
                <div
                  key={d.id}
                  style={{ minWidth: wide ? 0 : 150, flex: "none" }}
                >
                  <div style={{ fontSize: 13, color: C.sub, marginBottom: 10 }}>
                    {d.id === "custom" ? "Your warehouses" : d.name}
                  </div>
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 3 }}
                  >
                    {rooms.map((r) => (
                      <DirLink
                        key={r.id}
                        label={r.name}
                        count={counts.get(r.id) ?? 0}
                        onClick={() => enterRoom(r.id)}
                        wide={wide}
                      />
                    ))}
                    {d.id === "custom" && (
                      <DirLink
                        label="+ New warehouse"
                        faint
                        onClick={startBuild}
                        wide={wide}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div style={{ height: wide ? 28 : 18 }} />
    </div>
  );
}

function DirLink({
  label,
  count,
  onClick,
  faint,
  wide,
}: {
  label: string;
  count?: number;
  onClick: () => void;
  faint?: boolean;
  wide: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="dir-link"
      style={{
        border: "none",
        background: "none",
        padding: "1px 0",
        textAlign: "left",
        fontFamily: FONT,
        fontSize: wide ? 19 : 17,
        fontWeight: 500,
        letterSpacing: -0.2,
        color: faint ? C.faint : C.ink,
        cursor: "pointer",
        whiteSpace: "nowrap",
        display: "flex",
        alignItems: "baseline",
        gap: 6,
      }}
    >
      <span>{label}</span>
      {count !== undefined && (
        <span style={{ fontSize: 12, fontWeight: 500, color: C.faint }}>
          {count}
        </span>
      )}
    </button>
  );
}

function PageHead({
  kicker,
  title,
  sub,
  children,
}: {
  kicker: ReactNode;
  title: string;
  sub: string;
  children?: ReactNode;
}) {
  return (
    <div style={{ padding: "24px 0 30px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 12,
        }}
      >
        <motion.button
          whileTap={{ scale: 0.92 }}
          onClick={() => goHome()}
          aria-label="Back to all"
          title="Back"
          style={{
            width: 40,
            height: 40,
            flex: "none",
            borderRadius: 999,
            border: "none",
            background: "#f1f1f1",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
          }}
        >
          <Ico name="back" size={19} color="#111" stroke={2} />
        </motion.button>
        <div style={{ fontSize: 13, color: C.sub }}>{kicker}</div>
      </div>
      <h1
        style={{
          margin: 0,
          fontSize: "clamp(30px, 5vw, 44px)",
          fontWeight: 700,
          letterSpacing: -1.2,
          lineHeight: 1.05,
        }}
      >
        {title}
      </h1>
      <div style={{ marginTop: 8, fontSize: 15, color: C.sub }}>{sub}</div>
      {children}
    </div>
  );
}

function RoomHead({
  room,
  count,
  rooms,
  counts,
}: {
  room: Room;
  count: number;
  rooms: Room[];
  counts: Map<string, number>;
}) {
  const district = DISTRICTS.find((d) => d.id === room.district);
  const siblings =
    room.id === LOBBY_ID
      ? []
      : rooms.filter((r) => r.district === room.district);
  const remove = () =>
    confirmDanger(
      `Delete ${room.name}?`,
      `${room.name} and everything inside it will be removed.`,
      "Delete",
      () => {
        deleteRoom(room.id);
        goHome();
        toast(`${room.name} removed`, undefined, "warn");
      },
    );
  return (
    <PageHead
      kicker={
        <span>
          <button
            onClick={() => goHome()}
            style={{
              border: "none",
              background: "none",
              padding: 0,
              font: "inherit",
              color: C.sub,
              cursor: "pointer",
            }}
          >
            All
          </button>
          {"  /  "}
          {district?.id === "custom"
            ? "Your warehouses"
            : (district?.name ?? "Unsorted")}
        </span>
      }
      title={room.name}
      sub={`${count} component${count === 1 ? "" : "s"}`}
    >
      <div
        style={{
          display: "flex",
          gap: 8,
          marginTop: 18,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        {siblings.map((r) => (
          <button
            key={r.id}
            onClick={() => enterRoom(r.id)}
            style={{
              height: 34,
              padding: "0 14px",
              borderRadius: 999,
              border: "none",
              background: r.id === room.id ? "#111" : "#f1f1f1",
              color: r.id === room.id ? "#fff" : C.ink,
              fontFamily: FONT,
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {r.name}{" "}
            <span style={{ opacity: 0.5, marginLeft: 2 }}>
              {counts.get(r.id) ?? 0}
            </span>
          </button>
        ))}
        {room.custom && (
          <button
            onClick={remove}
            style={{
              height: 34,
              padding: "0 14px",
              borderRadius: 999,
              border: "none",
              background: "none",
              color: "#d4342c",
              fontFamily: FONT,
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Delete warehouse
          </button>
        )}
      </div>
    </PageHead>
  );
}

// ---------- toolbar: platform · sort · filter ----------
function Toolbar({
  platform,
  setPlatform,
  counts,
  sort,
  setSort,
  topTags,
  tags,
  setTags,
  wide,
}: {
  platform: Platform;
  setPlatform: (p: Platform) => void;
  counts: { mobile: number; web: number };
  sort: Sort;
  setSort: (s: Sort) => void;
  topTags: string[];
  tags: string[];
  setTags: (t: string[]) => void;
  wide: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative", marginBottom: wide ? 24 : 16 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: wide ? 20 : 12,
          minHeight: 44,
        }}
      >
        <div
          style={{
            display: "flex",
            padding: 3,
            borderRadius: 999,
            background: "#f1f1f1",
            flex: "none",
          }}
        >
          {(["mobile", "web"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              style={{
                position: "relative",
                height: 30,
                padding: "0 12px",
                borderRadius: 999,
                border: "none",
                background: "none",
                fontFamily: FONT,
                fontSize: 13,
                fontWeight: 600,
                color: platform === p ? C.ink : C.faint,
                cursor: "pointer",
              }}
            >
              {platform === p && (
                <motion.span
                  layoutId="plat"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 999,
                    background: "#fff",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                  }}
                />
              )}
              <span style={{ position: "relative" }}>
                {p === "mobile" ? "Mobile" : "Web"}
                {wide && (
                  <span
                    style={{ fontWeight: 500, color: C.faint, marginLeft: 5 }}
                  >
                    {counts[p]}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
        {wide && <span style={{ width: 1, height: 22, background: C.line }} />}
        <div
          style={{
            display: "flex",
            gap: wide ? 22 : 16,
            overflowX: "auto",
            scrollbarWidth: "none",
            flex: 1,
            minWidth: 0,
          }}
        >
          {SORTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSort(s.id)}
              style={{
                position: "relative",
                border: "none",
                background: "none",
                padding: "10px 0",
                fontFamily: FONT,
                fontSize: 14,
                fontWeight: sort === s.id ? 600 : 500,
                color: sort === s.id ? C.ink : C.faint,
                whiteSpace: "nowrap",
                cursor: "pointer",
              }}
            >
              {s.label}
              {sort === s.id && (
                <motion.span
                  layoutId="sortline"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 4,
                    height: 2,
                    borderRadius: 2,
                    background: "#111",
                  }}
                />
              )}
            </button>
          ))}
        </div>
        <button
          onClick={() => setOpen(!open)}
          style={{
            flex: "none",
            height: 36,
            padding: "0 12px",
            borderRadius: 999,
            border: "none",
            background: open || tags.length ? "#f1f1f1" : "none",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontFamily: FONT,
            fontSize: 14,
            fontWeight: 600,
            color: C.ink,
            cursor: "pointer",
          }}
        >
          <Ico name="filter" size={17} color="#111" />
          {wide && "Filter"}
          {tags.length > 0 && (
            <span
              style={{
                minWidth: 18,
                height: 18,
                borderRadius: 9,
                background: "#111",
                color: "#fff",
                fontSize: 11,
                display: "grid",
                placeItems: "center",
                padding: "0 5px",
              }}
            >
              {tags.length}
            </span>
          )}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.3, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                padding: "14px 0 4px",
              }}
            >
              {topTags.length === 0 && (
                <span style={{ color: C.faint, fontSize: 14 }}>
                  No tags here yet.
                </span>
              )}
              {topTags.map((t) => {
                const on = tags.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() =>
                      setTags(on ? tags.filter((x) => x !== t) : [...tags, t])
                    }
                    style={{
                      height: 32,
                      padding: "0 13px",
                      borderRadius: 999,
                      border: `1px solid ${on ? "#111" : C.line}`,
                      background: on ? "#111" : "#fff",
                      color: on ? "#fff" : C.ink,
                      fontFamily: FONT,
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    {t}
                  </button>
                );
              })}
              {tags.length > 0 && (
                <button
                  onClick={() => setTags([])}
                  style={{
                    height: 32,
                    padding: "0 10px",
                    border: "none",
                    background: "none",
                    color: C.sub,
                    fontFamily: FONT,
                    fontSize: 13,
                    cursor: "pointer",
                    textDecoration: "underline",
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- one card ----------
const ScreenCard = memo(function ScreenCard({
  item,
  index,
  caption,
  wide,
  onMenu,
}: {
  item: Item;
  index: number;
  caption: string;
  wide: boolean;
  onMenu: (item: Item, x: number, y: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // press and hold (or right-click) for the menu; a quick tap opens
  const hold = useRef<{ t: number; x: number; y: number; fired: boolean } | null>(
    null,
  );
  const cancelHold = () => {
    if (hold.current) clearTimeout(hold.current.t);
  };
  const fire = (x: number, y: number) => {
    cancelHold();
    hold.current = { t: 0, x, y, fired: true };
    navigator.vibrate?.(8);
    onMenu(item, x, y);
  };
  const [seen, setSeen] = useState(false);
  const [hover, setHover] = useState(false);
  const bg = useStore((s) => s.settings.bg);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (e) => e[0].isIntersecting && (setSeen(true), io.disconnect()),
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  const poster = usePoster(seen ? item : undefined, bg, 1);
  const mobile = item.viewport === "mobile";
  const open = () => setUi({ fullId: item.id });

  return (
    <div
      ref={ref}
      className="atlas-card"
      style={{ animationDelay: `${Math.min(index, 8) * 12}ms` }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open ${item.name}`}
        className="atlas-press"
        onPointerDown={(e) => {
          tailwindFor(item.code); // warm the page up before the finger lifts
          if (e.button !== 0) return;
          const x = e.clientX,
            y = e.clientY;
          cancelHold();
          hold.current = {
            x,
            y,
            fired: false,
            t: window.setTimeout(() => fire(x, y), 460),
          };
        }}
        onPointerMove={(e) => {
          const h = hold.current;
          if (h && !h.fired && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 10)
            cancelHold();
        }}
        onPointerUp={cancelHold}
        onPointerCancel={cancelHold}
        onContextMenu={(e) => {
          e.preventDefault();
          if (!hold.current?.fired) fire(e.clientX, e.clientY);
        }}
        onClick={() => {
          if (hold.current?.fired) {
            hold.current = null;
            return;
          }
          open();
        }}
        onKeyDown={(e) =>
          (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open())
        }
        style={{
          position: "relative",
          aspectRatio: mobile ? "0.74" : "1.45",
          borderRadius: wide ? 28 : 20,
          background: C.card,
          overflow: "hidden",
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
        }}
      >
        <div
          style={{
            transform: hover ? "scale(1.025)" : "none",
            transition: "transform .25s cubic-bezier(.2,0,0,1)",
            width: mobile ? "58%" : "84%",
            aspectRatio: mobile ? "390 / 844" : "1280 / 800",
            borderRadius: mobile ? (wide ? 26 : 16) : 10,
            overflow: "hidden",
            background: poster.url
              ? "#fff"
              : "linear-gradient(160deg,#e9e9ec,#dadade)",
            boxShadow:
              "0 0 0 1px rgba(0,0,0,0.05), 0 10px 30px rgba(0,0,0,0.08)",
            position: "relative",
          }}
        >
          {poster.url ? (
            <img
              src={poster.url}
              alt=""
              draggable={false}
              loading="lazy"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 0%",
              }}
            />
          ) : (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                padding: "0 12%",
                textAlign: "center",
                fontSize: 13,
                fontWeight: 600,
                color: "#8a8a8f",
              }}
            >
              {item.name}
            </div>
          )}
        </div>
        <AnimatePresence>
          {hover && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                display: "flex",
                gap: 6,
              }}
            >
              <HoverBtn
                label="Copy code"
                name="copy"
                onClick={() => copyCode(item)}
              />
              <HoverBtn
                label={item.favorite ? "Unsave" : "Save"}
                name={item.favorite ? "bookmarkFill" : "bookmark"}
                onClick={() => toggleFavorite(item.id)}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {item.favorite && !hover && (
          <span style={{ position: "absolute", top: 14, right: 14 }}>
            <Ico name="bookmarkFill" size={18} color="#111" />
          </span>
        )}
      </div>
      <div style={{ padding: "12px 4px 0", minWidth: 0 }}>
        <div
          style={{
            fontSize: 15,
            fontWeight: 600,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {item.name}
        </div>
        <div
          style={{
            fontSize: 13,
            color: C.faint,
            marginTop: 2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {caption}
        </div>
      </div>
    </div>
  );
});

/** Press and hold a card: everything you can do with it, in the dark menu. */
function CardMenu({
  menu,
  inRoom,
  onClose,
}: {
  menu: { item: Item; x: number; y: number } | null;
  inRoom: boolean;
  onClose: () => void;
}) {
  const it = menu?.item;
  const items: MenuItem[] = it
    ? [
        { label: "Open", icon: "expand", run: () => setUi({ fullId: it.id }) },
        { label: "Copy code", icon: "copy", run: () => copyCode(it) },
        { label: "Copy for Claude", icon: "claude", run: () => copyForClaude(it) },
        {
          label: it.favorite ? "Unsave" : "Save",
          icon: "star",
          run: () => toggleFavorite(it.id),
        },
        ...(inRoom
          ? []
          : [
              {
                label: "Open warehouse",
                icon: "enter",
                run: () => enterRoom(it.room),
              },
            ]),
        {
          label: "Delete",
          icon: "trash",
          danger: true,
          run: () => {
            const gone = deleteItems([it.id]);
            toast(`${it.name} deleted`, undefined, "warn", {
              label: "Undo",
              run: () => restoreItems(gone),
            });
          },
        },
      ]
    : [];
  const h = 16 + items.length * 52;
  const vw = typeof window === "undefined" ? 400 : window.innerWidth;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const left = menu ? Math.max(12, Math.min(menu.x - 118, vw - 248)) : 0;
  const top = menu
    ? menu.y + h + 12 > vh
      ? Math.max(12, menu.y - h - 8)
      : menu.y + 8
    : 0;
  return (
    <DarkMenu
      open={!!menu}
      items={items}
      onClose={onClose}
      origin={menu && top < menu.y ? "bottom center" : "top center"}
      style={{ position: "fixed", left, top, zIndex: 300 }}
    />
  );
}

function HoverBtn({
  name,
  label,
  onClick,
}: {
  name: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{
        width: 36,
        height: 36,
        borderRadius: 999,
        border: "none",
        background: "#fff",
        boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
      }}
    >
      <Ico name={name} size={17} color="#111" />
    </button>
  );
}

function Empty({ text, onAdd }: { text: string; onAdd?: () => void }) {
  return (
    <div
      style={{
        padding: "70px 20px",
        borderRadius: 28,
        background: C.card,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 16, color: C.sub }}>{text}</div>
      {onAdd && (
        <button
          onClick={onAdd}
          style={{
            marginTop: 18,
            height: 42,
            padding: "0 20px",
            borderRadius: 999,
            border: "none",
            background: "#111",
            color: "#fff",
            fontFamily: FONT,
            fontSize: 15,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Add a component
        </button>
      )}
    </div>
  );
}
