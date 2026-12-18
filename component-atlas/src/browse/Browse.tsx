import {
  memo,
  useCallback,
  useSyncExternalStore,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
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
import { openClips, openPrompts,
  confirmDanger,
  editRoom,
  enterRoom,
  goHome,
  openAdd,
  openKitSheet,
  openSearch,
  overlayOpen,
  setUi,
  startBuild,
  useUi,
} from "../lib/ui";
import { holdPosters, usePoster, warmPosters } from "../lib/posters";
import { getSource } from "../lib/source";
import { takeOff } from "../lib/flight";
import { starting, stills } from "../lib/intro";
import { copyCode, copyForClaude, downloadLogoItem } from "../lib/actions";
import { isImageItem, isMediaItem } from "../lib/media";
import { DISTRICTS, LOBBY_ID } from "../rooms";
import { LiveMark } from "./Mark";
import { isBuddyOn, useBuddyOn } from "../lib/perf";
import { VirtualGrid } from "./VirtualGrid";
import { setDense, useDense } from "../lib/layout";
import { FloatSheet } from "./Menu";
import { LiveThumb } from "./LiveThumb";

// phones and tablets: no hover, so cards get a small play button instead
const touchOnly = typeof matchMedia === "function" && matchMedia("(hover: none)").matches;
import { DarkMenu, FONT, menuSpot, useHold, useWide, type MenuItem, W_UI } from "../ui/kit";
import { KitPage, KitsPage } from "./Kits";
import { PromptPage, PromptsPage } from "./Prompts";
import { ClipsPage } from "./Clips";
import { useAllClips } from "../lib/clips";
import { usePrompts } from "../lib/prompts";
import type { Item, Room } from "../types";
import { Ico } from "./icons";
import { RI } from "../ui/reicon";
import { J } from "../ui/icons";
import { PlayPause } from "../ui/pika";
import { setDirOpen, useDirOpen } from "./dir";

// The library as one calm, scrolling page:
//   a directory of every warehouse at the top (grouped in columns),
//   then Mobile / Web, a sort, a filter, and a grid of big screen cards that loads as you scroll.
// A card opens the component page (Detail).

export type Platform = "mobile" | "web" | "logos";
const PLATFORM_LABEL: Record<Platform, string> = { mobile: "Mobile", web: "Web", logos: "Logos" };
type Sort = "latest" | "opened" | "az";
const SORTS: { id: Sort; label: string }[] = [
  { id: "latest", label: "Latest" },
  { id: "opened", label: "Recently opened" },
  { id: "az", label: "A–Z" },
];
const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform);
export const platformOf = (i: Pick<Item, "viewport">): Platform =>
  i.viewport === "mobile" ? "mobile" : i.viewport === "square" ? "logos" : "web";

const C = {
  ink: "var(--ink)",
  sub: "var(--sub)",
  faint: "var(--faint)",
  card: "var(--well)",
  line: "var(--line)",
};

let markAutoPlayed = false;

export function Browse() {
  const items = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => (u.screen === "room" ? u.roomId : null));
  const focusId = useUi((u) => u.focusId);
  const kitId = useUi((u) => (u.screen === "kit" ? u.kitId : null));
  const promptId = useUi((u) => (u.screen === "prompt" ? u.promptId : null));
  const savedOnly = useUi(
    (u) => u.screen === "home" && u.collection === "saved",
  );
  const wide = useWide();
  const dense = useDense();
  const small = dense && !wide; // 3 per row on a phone
  const posterBg = useStore((s) => s.settings.bg);
  // once the app has settled, make the missing pictures for the whole library while it sits idle
  useEffect(() => {
    if (!items.length) return;
    const t = setTimeout(() => warmPosters([...items].sort((a, b) => b.createdAt - a.createdAt), posterBg), 3000);
    return () => clearTimeout(t);
  }, [items, posterBg]);

  const { all: rooms, map: roomMap } = useMemo(() => allRooms(), [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const room = roomId
    ? (roomMap.get(roomId) ?? (roomId === LOBBY_ID ? UNSORTED : undefined))
    : undefined;

  const [platform, setPlatform] = useState<Platform>("mobile");
  const [sort, setSort] = useState<Sort>("latest");
  const [tags, setTags] = useState<string[]>([]);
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
    const c: Record<Platform, number> = { mobile: 0, web: 0, logos: 0 };
    for (const i of scope) c[platformOf(i)]++;
    return c;
  }, [scope]);

  // walking into a warehouse with nothing for this platform: show the platform it has
  useEffect(() => {
    if (counts[platform] === 0) {
      const other = (["mobile", "web"] as const).find((p) => counts[p] > 0);
      if (other) setPlatform(other);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, savedOnly, counts.mobile, counts.web, counts.logos]);
  useEffect(() => {
    setTags([]);
    scroller.current?.scrollTo({ top: 0 });
  }, [roomId, savedOnly, screen, kitId]);

  // the logo warehouse only holds logos: no Mobile / Web to choose between
  const logoRoom = room?.viewport === "square";
  const shown: Platform = logoRoom ? "logos" : platform;
  const onPlatform = useMemo(
    () => scope.filter((i) => platformOf(i) === shown),
    [scope, shown],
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
    // ties are broken by id, so the order is the same on every start (items added together share a time)
    const byId = (a: Item, b: Item) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    if (sort === "latest") out.sort((a, b) => b.createdAt - a.createdAt || byId(a, b));
    else if (sort === "opened")
      out.sort((a, b) => b.openedAt - a.openedAt || b.createdAt - a.createdAt || byId(a, b));
    else out.sort((a, b) => a.name.localeCompare(b.name) || byId(a, b));
    return out;
  }, [onPlatform, tags, sort]);

  const pad = wide ? 40 : 16;
  const roomCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const i of items) m.set(i.room, (m.get(i.room) ?? 0) + 1);
    return m;
  }, [items]);

  return (
    <div
      ref={scroller}
      data-atlas-scroll
      onScroll={(e) => {
        setScrolled(e.currentTarget.scrollTop > 4);
        holdPosters(250);
        if (menu) setMenu(null);
      }}
      style={{
        position: "absolute",
        inset: 0,
        overflowY: "auto",
        overflowX: "hidden",
        background: "var(--bg)",
        color: C.ink,
        fontFamily: FONT,
      }}
    >
      <style>{`.dir-link:hover span:first-child{opacity:.55}.dir-link span{transition:opacity .15s}`}</style>
      <TopBar
        wide={wide}
        pad={pad}
        scrolled={scrolled}
        platform={shown}
        onAdd={() => openAdd(roomId ?? undefined)}
      />

      <div
        style={{ maxWidth: 1360, margin: "0 auto", padding: `0 ${pad}px 80px` }}
      >
        {screen === "kits" ? (
          <KitsPage wide={wide} />
        ) : screen === "kit" && kitId ? (
          <KitPage kitId={kitId} wide={wide} />
        ) : screen === "prompts" ? (
          <PromptsPage wide={wide} />
        ) : screen === "prompt" && promptId ? (
          <PromptPage key={promptId} promptId={promptId} wide={wide} />
        ) : screen === "clips" ? (
          <ClipsPage wide={wide} />
        ) : (
        <>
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
          platform={shown}
          hidePlatform={logoRoom}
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
                  : logoRoom
                    ? "No logos yet. Add pictures of your logos."
                    : "Nothing here yet."
                : logoRoom
                  ? "No logos match this filter."
                  : "No components match this filter."
            }
            addLabel={logoRoom ? "Add logos" : undefined}
            onAdd={savedOnly ? undefined : () => openAdd(roomId ?? undefined)}
          />
        ) : (
          <VirtualGrid
            items={list}
            scroller={scroller}
            minCol={Math.round((shown === "logos" ? (wide ? 220 : 150) : shown === "mobile" ? (wide ? 260 : 150) : wide ? 380 : 280) * (dense ? 0.68 : 1))}
            fixedCols={small ? (shown === "web" ? 2 : 3) : undefined}
            colGap={small ? 8 : wide ? 24 : 12}
            rowGap={small ? 16 : wide ? 36 : 24}
            keyOf={(it) => it.id}
            tail={savedOnly ? undefined : <AddCard shape={shown} wide={wide} small={small} caption={logoRoom ? "New logo" : room ? `New in ${room.name}` : "New component"} onAdd={() => openAdd(roomId ?? undefined)} />}
            render={(it, i) => (
              <ScreenCard
                item={it}
                index={i % 8}
                caption={
                  screen === "room"
                    ? tagLine(it)
                    : (roomMap.get(it.room)?.name ?? "Unsorted")
                }
                wide={wide}
                small={small}
                onMenu={onMenu}
              />
            )}
          />
        )}
        </>
        )}
        <CardMenu menu={menu} inRoom={screen === "room"} onClose={closeMenu} />
        <div style={{ height: wide ? 48 : 32 }} />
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
  platform,
  onAdd,
}: {
  wide: boolean;
  pad: number;
  scrolled: boolean;
  platform: Platform;
  onAdd: () => void;
}) {
  // Buddy comes out of the mark once, a little after the app has opened (then on every tap of it)
  const [markPlay, setMarkPlay] = useState(0);
  const buddyOn = useBuddyOn();
  useEffect(() => {
    if (!buddyOn) return setMarkPlay(0); // switched off in the menu: the still logo, and he stops now
    if (markAutoPlayed || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = window as Window & { __atlasIntroEnd?: number };
    const wait = Math.max(0, (w.__atlasIntroEnd ?? 0) - performance.now()) + 900;
    let idle = 0;
    const t = setTimeout(() => {
      const go = () => {
        markAutoPlayed = true;
        setMarkPlay((n) => n || 1);
      };
      idle = "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 1500 }) : (setTimeout(go, 0) as unknown as number);
    }, wait);
    return () => {
      clearTimeout(t);
      if (idle && "cancelIdleCallback" in window) cancelIdleCallback(idle);
    };
  }, [buddyOn]);
  // then again 4 seconds after each time he is back in the logo; while the header is covered (a
  // component open, a sheet up) or the app is in the background he waits, so nothing runs unseen
  const again = useRef(0);
  const playAgain = useCallback(() => {
    clearTimeout(again.current);
    if (!isBuddyOn() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const go = () => {
      if (!isBuddyOn()) return;
      if (document.hidden || overlayOpen()) again.current = window.setTimeout(go, 1000);
      else setMarkPlay((n) => n + 1);
    };
    again.current = window.setTimeout(go, 2700); // he takes about 1.4s to load: the logo rests about 4s
  }, []);
  useEffect(() => () => clearTimeout(again.current), []);
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "var(--bg)",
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
          onClick={() => {
            goHome();
            if (isBuddyOn()) setMarkPlay((n) => n + 1);
          }}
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
          <LiveMark size={26} play={markPlay} onDone={playAgain} />
          {wide && (
            <span
              style={{ fontSize: 17, fontWeight: W_UI, letterSpacing: -0.3 }}
            >
              Atlas
            </span>
          )}
        </button>

        <div style={{ flex: 1, minWidth: 0, display: "flex", justifyContent: wide ? "center" : "flex-start" }}>
          {
            <button
              onClick={openSearch}
              aria-label="Search"
              style={{
                width: wide ? "min(360px, 100%)" : "100%",
                height: wide ? 42 : 40,
                borderRadius: 999,
                border: "none",
                background: "var(--raised)",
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
              <Ico name="search" size={18} color="var(--ink)" />
              <span style={{ flex: 1, minWidth: 0, textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {wide ? `Search ${platform === "mobile" ? "mobile" : "web"} components…` : "Search"}
              </span>
              {wide && (
                <span style={{ fontSize: 12, fontWeight: W_UI, color: C.faint }}>
                  {isMac ? "⌘K" : "Ctrl K"}
                </span>
              )}
            </button>
          }
        </div>
        <MenuAddPair onAdd={onAdd} />
      </div>
    </div>
  );
}

// Menu and Add as one joined pair, like the Claude app's top-right buttons: 41 px each, 2 px apart,
// fully round on the outside and 6 px round where they meet. A press lights a button up (#626262 on
// dark), and while its sheet is open it stays lit, drawn above the sheet's dimmed page, as in the app.
function MenuAddPair({ onAdd }: { onAdd: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const open = useUi((u) => (u.menu ? "menu" : u.sheet?.kind === "add" ? "add" : null));
  const [at, setAt] = useState<DOMRect | null>(null);
  useLayoutEffect(() => setAt(open && ref.current ? ref.current.getBoundingClientRect() : null), [open]);
  const shut = () => (open === "menu" ? setUi({ menu: false }) : setUi({ sheet: null }));
  return (
    <>
      <div ref={ref} role="group" aria-label="Menu and Add" style={{ display: "flex", gap: 2, flex: "none" }}>
        <PairBtn side="left" label="Menu" icon="menu" onClick={() => setUi({ menu: true })} />
        <PairBtn side="right" label="Add" icon="add" onClick={onAdd} />
      </div>
      {/* while one is open: the same pair above the dimmed page; a tap on either only closes the sheet */}
      {open &&
        at &&
        createPortal(
          <div aria-hidden style={{ position: "fixed", left: at.left, top: at.top, zIndex: 430, display: "flex", gap: 2 }}>
            <PairBtn side="left" label="Close menu" icon="menu" lit={open === "menu"} onClick={shut} />
            <PairBtn side="right" label="Close" icon="add" lit={open === "add"} onClick={shut} />
          </div>,
          document.body,
        )}
    </>
  );
}

function PairBtn({ side, label, icon, onClick, lit }: { side: "left" | "right"; label: string; icon: string; onClick: () => void; lit?: boolean }) {
  // lit while the finger is on it (pointer events, so it shows on every phone, not only where :active does)
  const [down, setDown] = useState(false);
  const up = () => setDown(false);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      onPointerDown={() => setDown(true)}
      onPointerUp={up}
      onPointerCancel={up}
      onPointerLeave={up}
      className="atlas-pair"
      data-lit={lit || down || undefined}
      style={{ borderRadius: side === "left" ? "20.5px 6px 6px 20.5px" : "6px 20.5px 20.5px 6px" }}
    >
      <RI name={icon} size={23} />
    </button>
  );
}

// ---------- directory ----------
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
  const [menu, setMenu] = useState<{ room: Room; x: number; y: number } | null>(null);
  const total = order.reduce((n, c) => n + c.rooms.length, 0);
  const promptCount = usePrompts().length;
  const clips = useAllClips();
  const soundCount = clips.filter((c) => c.kind === "sound").length;
  const motionCount = clips.length - soundCount;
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
          fontWeight: W_UI,
          color: C.ink,
          cursor: "pointer",
        }}
      >
        <span>Warehouses</span>
        <span style={{ fontWeight: W_UI, color: C.faint }}>{total}</span>
        <span
          style={{
            height: 26,
            padding: "0 10px 0 8px",
            borderRadius: 999,
            background: "var(--raised)",
            display: "flex",
            alignItems: "center",
            gap: 3,
            fontSize: 12,
            fontWeight: W_UI,
            color: C.sub,
          }}
        >
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            style={{ display: "grid" }}
          >
            <Ico name="chevronDown" size={14} color="var(--sub)" stroke={2.2} />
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
              {order.map(({ d, rooms }, col) => (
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
                        onHold={(x, y) => setMenu({ room: r, x, y })}
                        wide={wide}
                      />
                    ))}
                    {/* prompts live with the flows they make: last in Flows */}
                    {col === 0 && <DirLink label="Prompts" count={promptCount} onClick={() => openPrompts()} wide={wide} />}
                    {/* what isn't a screen sits with its kind: sounds with feedback, motion videos in the motion lab */}
                    {d.id === "feedback" && <DirLink label="Sounds" count={soundCount} onClick={() => openClips("sound")} wide={wide} />}
                    {d.id === "motion" && <DirLink label="Motion" count={motionCount} onClick={() => openClips("motion")} wide={wide} />}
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
      <RoomMenu menu={menu} count={menu ? (counts.get(menu.room.id) ?? 0) : 0} onClose={() => setMenu(null)} />
    </div>
  );
}

function RoomMenu({ menu, count, onClose }: { menu: { room: Room; x: number; y: number } | null; count: number; onClose: () => void }) {
  const r = menu?.room;
  const unsorted = r?.id === LOBBY_ID;
  const items: MenuItem[] = r
    ? [
        { label: "Open", icon: "enter", run: () => enterRoom(r.id) },
        { label: r.viewport === "square" ? "Add logos here" : "Add a component here", icon: "plus", run: () => openAdd(r.id) },
        ...(unsorted ? [] : [{ label: "Rename", icon: "edit", run: () => editRoom(r.id) }]),
        ...(r.custom
          ? [
              {
                label: "Delete",
                icon: "trash",
                danger: true,
                run: () =>
                  confirmDanger(`Delete ${r.name}?`, count ? `Its ${count} component${count === 1 ? "" : "s"} move to Unsorted.` : "It's empty.", "Delete", () => {
                    deleteRoom(r.id);
                    toast(`${r.name} removed`, undefined, "warn");
                  }),
              },
            ]
          : []),
      ]
    : [];
  const spot = menu ? menuSpot(menu.x, menu.y, items.length) : { left: 0, top: 0, above: false };
  return (
    <DarkMenu
      open={!!menu}
      items={items}
      onClose={onClose}
      origin={spot.above ? "bottom center" : "top center"}
      style={{ position: "fixed", left: spot.left, top: spot.top, zIndex: 300 }}
    />
  );
}

function DirLink({
  label,
  count,
  onClick,
  onHold,
  faint,
  wide,
}: {
  label: string;
  count?: number;
  onClick: () => void;
  onHold?: (x: number, y: number) => void;
  faint?: boolean;
  wide: boolean;
}) {
  const hold = useHold(onHold);
  return (
    <button
      {...hold.props}
      onClick={() => !hold.fired() && onClick()}
      className="dir-link"
      style={{
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
        border: "none",
        background: "none",
        padding: "1px 0",
        textAlign: "left",
        fontFamily: FONT,
        fontSize: wide ? 19 : 17,
        fontWeight: W_UI,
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
        <span style={{ fontSize: 12, fontWeight: W_UI, color: C.faint }}>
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
            background: "var(--raised)",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
          }}
        >
          <Ico name="back" size={19} color="var(--ink)" stroke={2} />
        </motion.button>
        <div style={{ fontSize: 13, color: C.sub }}>{kicker}</div>
      </div>
      <h1 className="type-hero" style={{ margin: "4px 0 0", overflowWrap: "anywhere" }}>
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
      count ? `Its ${count} component${count === 1 ? "" : "s"} move to Unsorted.` : "It's empty.",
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
      sub={room.viewport === "square" ? `${count} logo${count === 1 ? "" : "s"}` : `${count} component${count === 1 ? "" : "s"}`}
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
              background: r.id === room.id ? "var(--inv)" : "var(--raised)",
              color: r.id === room.id ? "var(--on-inv)" : C.ink,
              fontFamily: FONT,
              fontSize: 14,
              fontWeight: W_UI,
              cursor: "pointer",
            }}
          >
            {r.name}{" "}
            <span style={{ opacity: 0.5, marginLeft: 2 }}>
              {counts.get(r.id) ?? 0}
            </span>
          </button>
        ))}
        {room.id !== LOBBY_ID && (
          <button
            onClick={() => editRoom(room.id)}
            style={{
              height: 34,
              padding: "0 14px",
              borderRadius: 999,
              border: "none",
              background: "none",
              color: C.sub,
              fontFamily: FONT,
              fontSize: 14,
              fontWeight: W_UI,
              cursor: "pointer",
            }}
          >
            Rename
          </button>
        )}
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
              fontWeight: W_UI,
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
/** One calm row: Mobile / Web and one View button.
 * Fewer choices on screen, so deciding is quick (Hick's law). Sort, cards per row and tags
 * live in the View sheet; whatever is changed from the usual shows as a chip you can clear. */
function Toolbar({
  platform,
  hidePlatform,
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
  hidePlatform?: boolean;
  setPlatform: (p: Platform) => void;
  counts: Record<Platform, number>;
  sort: Sort;
  setSort: (s: Sort) => void;
  topTags: string[];
  tags: string[];
  setTags: (t: string[]) => void;
  wide: boolean;
}) {
  const [view, setView] = useState(false);
  const changed = tags.length + (sort !== "latest" ? 1 : 0);
  const chip = (label: string, clear: () => void) => (
    <motion.button
      key={label}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.1 } }}
      aria-label={`Clear ${label}`}
      onClick={clear}
      style={{ height: 32, padding: "0 8px 0 13px", flex: "none", borderRadius: 999, border: "none", background: "var(--inv)", color: "var(--on-inv)", display: "flex", alignItems: "center", gap: 5, fontFamily: FONT, fontSize: 13, fontWeight: W_UI, cursor: "pointer", whiteSpace: "nowrap" }}
    >
      {label}
      <Ico name="x" size={13} color="var(--on-inv)" stroke={2.4} />
    </motion.button>
  );
  return (
    <div style={{ position: "relative", marginBottom: wide ? 24 : 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: wide ? 12 : 8, minHeight: 44 }}>
        <div style={{ display: hidePlatform ? "none" : "flex", padding: 3, borderRadius: 999, background: "var(--raised)", flex: "none" }}>
          {/* logos live in their own warehouse: the switch is only Mobile / Web */}
          {(["mobile", "web"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPlatform(p)}
              aria-pressed={platform === p}
              aria-label={PLATFORM_LABEL[p]}
              title={PLATFORM_LABEL[p]}
              style={{ position: "relative", height: 34, padding: wide ? "0 14px" : "0 16px", borderRadius: 999, border: "none", background: "none", fontFamily: FONT, fontSize: 13, fontWeight: W_UI, color: platform === p ? C.ink : C.faint, cursor: "pointer" }}
            >
              {platform === p && (
                <motion.span
                  layoutId="plat"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  style={{ position: "absolute", inset: 0, borderRadius: 999, background: "var(--thumb)", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
                />
              )}
              <span style={{ position: "relative", display: "flex", alignItems: "center", gap: 6 }}>
                <RI name={p === "mobile" ? "mobile" : "display"} size={20} />
                {wide && <span style={{ fontWeight: W_UI, color: C.faint }}>{counts[p]}</span>}
              </span>
            </button>
          ))}
        </div>
        <span style={{ flex: 1 }} />
        <button
          onClick={() => setView(true)}
          aria-label="View: sort, cards per row, tags"
          aria-haspopup="dialog"
          style={{ position: "relative", height: 36, minWidth: 36, padding: wide ? "0 14px 0 11px" : 0, flex: "none", borderRadius: 999, border: "none", background: "var(--raised)", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontFamily: FONT, fontSize: 13, fontWeight: W_UI, color: C.ink, cursor: "pointer" }}
        >
          <RI name="setting5" size={20} />
          {wide && "View"}
          {changed > 0 && (
            <span style={{ position: "absolute", top: -3, right: -3, minWidth: 17, height: 17, borderRadius: 9, padding: "0 4px", background: "var(--inv)", color: "var(--on-inv)", fontSize: 10.5, display: "grid", placeItems: "center", boxShadow: "0 0 0 2px var(--bg)" }}>{changed}</span>
          )}
        </button>
      </div>
      {/* only what's changed from the usual: one tap clears it */}
      <AnimatePresence initial={false}>
        {changed > 0 && (
          <motion.div
            key="changed"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.3, 0, 0.2, 1] }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none", padding: "10px 0 2px" }}>
              <AnimatePresence initial={false} mode="popLayout">
                {sort !== "latest" && chip(SORTS.find((x) => x.id === sort)!.label, () => setSort("latest"))}
                {tags.map((t) => chip(t, () => setTags(tags.filter((x) => x !== t))))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {view && <ViewSheet sort={sort} setSort={setSort} topTags={topTags} tags={tags} setTags={setTags} onClose={() => setView(false)} />}
      </AnimatePresence>
    </div>
  );
}

/** Everything about how the grid looks, in one sheet: changes show at once. */
function ViewSheet({ sort, setSort, topTags, tags, setTags, onClose }: { sort: Sort; setSort: (s: Sort) => void; topTags: string[]; tags: string[]; setTags: (t: string[]) => void; onClose: () => void }) {
  const dense = useDense();
  // no scrolling: if the tags don't all fit on this screen, the least used ones step aside
  const body = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState(topTags.length);
  useLayoutEffect(() => {
    const el = body.current;
    if (el && cap > 0 && el.scrollHeight > el.clientHeight + 1) setCap(cap - 1);
  }, [cap]);
  useEffect(() => {
    const fit = () => setCap(topTags.length);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [topTags.length]);
  const shownTags = [...topTags.slice(0, cap), ...tags.filter((t) => !topTags.slice(0, cap).includes(t))];
  const head = (t: string, extra?: ReactNode) => (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", margin: "18px 4px 9px" }}>
      <span style={{ fontSize: 14, fontWeight: W_UI, color: C.sub }}>{t}</span>
      {extra}
    </div>
  );
  const seg = <T extends string | number>(opts: { id: T; label: string }[], on: T, set: (v: T) => void) => (
    <div style={{ display: "flex", padding: 3, borderRadius: 16, background: "var(--raised)" }}>
      {opts.map((o) => (
        <button
          key={String(o.id)}
          onClick={() => set(o.id)}
          aria-pressed={on === o.id}
          style={{ flex: 1, height: 38, borderRadius: 13, border: "none", background: on === o.id ? "var(--thumb)" : "none", boxShadow: on === o.id ? "0 1px 3px rgba(0,0,0,0.12)" : "none", color: on === o.id ? C.ink : C.sub, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer", whiteSpace: "nowrap" }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
  return (
    <FloatSheet
      label="View"
      bodyRef={body}
      onClose={onClose}
      footer={
        <button onClick={onClose} style={{ width: "100%", height: 52, borderRadius: 16, border: "none", background: "var(--inv)", color: "var(--on-inv)", fontFamily: FONT, fontSize: 17, fontWeight: W_UI, cursor: "pointer" }}>
          Done
        </button>
      }
    >
      <h2 className="type-section" style={{ margin: "2px 4px 0" }}>View</h2>
      {head("Sort by")}
      {seg(SORTS.map((x) => ({ id: x.id, label: x.id === "opened" ? "Opened" : x.label })), sort, setSort)}
      {head("Cards per row")}
      {seg([{ id: 2, label: "2" }, { id: 3, label: "3" }], dense ? 3 : 2, (n) => setDense(n === 3))}
      {head(
        "Tags",
        tags.length > 0 && (
          <button onClick={() => setTags([])} style={{ border: "none", background: "none", padding: 0, color: C.sub, fontFamily: FONT, fontSize: 13, textDecoration: "underline", cursor: "pointer" }}>
            Clear
          </button>
        ),
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingBottom: 4 }}>
        {topTags.length === 0 && <span style={{ color: C.faint, fontSize: 14, margin: "0 4px" }}>No tags here yet.</span>}
        {shownTags.map((t) => {
          const on = tags.includes(t);
          return (
            <button
              key={t}
              aria-pressed={on}
              onClick={() => setTags(on ? tags.filter((x) => x !== t) : [...tags, t])}
              style={{ height: 32, padding: "0 13px", borderRadius: 999, border: `1px solid ${on ? "var(--inv)" : C.line}`, background: on ? "var(--inv)" : "none", color: on ? "var(--on-inv)" : C.ink, fontFamily: FONT, fontSize: 13, fontWeight: W_UI, cursor: "pointer" }}
            >
              {t}
            </button>
          );
        })}
      </div>
    </FloatSheet>
  );
}

// ---------- one card ----------
const ScreenCard = memo(function ScreenCard({
  item,
  index,
  caption,
  wide,
  small,
  onMenu,
}: {
  item: Item;
  index: number;
  caption: string;
  wide: boolean;
  /** 3 per row on a phone: tighter corners, buttons and text */
  small?: boolean;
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
  const [seen, setSeen] = useState(false); // near the screen right now
  const [hover, setHover] = useState(false);
  const bg = useStore((s) => s.settings.bg);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => setSeen(e[0].isIntersecting), {
      rootMargin: "400px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const poster = usePoster(seen ? item : undefined, bg, 1);
  // until its own picture is read, a card shows the one from the start page copy (no blank flash)
  const pic = poster.url ?? stills.get(item.id) ?? null;
  // live play: hover a moment on a computer, or the play button on a phone (a picture has nothing to play)
  const picture = isImageItem(item);
  const [live, setLive] = useState(false);
  const hoverT = useRef(0);
  useEffect(() => {
    if (!seen) setLive(false);
  }, [seen]);
  useEffect(() => () => clearTimeout(hoverT.current), []);
  const mobile = item.viewport === "mobile";
  const logo = item.viewport === "square"; // a plain square: no device, no play
  const open = () => {
    takeOff(item.id, ref.current?.querySelector<HTMLElement>("[data-poster]") ?? null);
    setUi({ fullId: item.id });
  };
  // cards that are there from the start are simply there, like the rest of the page (no rise)
  const [still] = useState(starting);
  const [shown, setShown] = useState(false);
  // a picture there from the first moment (the start page copy) just shows; one that arrives later
  // fades in, and until then the frame it will appear in shimmers
  const [hadPic] = useState(() => !!pic);
  const waiting = !poster.failed && !(pic && (shown || hadPic));
  useEffect(() => {
    if (waiting) requestAnimationFrame(inStep);
  }, [waiting]);

  return (
    <div
      ref={ref}
      className={still ? "atlas-card atlas-still" : "atlas-card"}
      data-card={item.id}
      style={{ animationDelay: `${Math.min(index, 8) * 12}ms` }}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        setHover(true);
        if (logo || picture) return;
        clearTimeout(hoverT.current);
        hoverT.current = window.setTimeout(() => setLive(true), 350);
      }}
      onPointerLeave={(e) => {
        setHover(false);
        if (e.pointerType === "mouse") {
          clearTimeout(hoverT.current);
          setLive(false);
        }
      }}
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Open ${item.name}`}
        className="atlas-press"
        onPointerDown={(e) => {
          void getSource(item.id); // read the code before the finger lifts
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
          aspectRatio: logo ? "1" : mobile ? "0.74" : "1.45",
          borderRadius: small ? 14 : wide ? 28 : 20,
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
          data-poster
          className={waiting ? "atlas-shimmer" : undefined}
          style={{
            transform: hover ? "scale(1.025)" : "none",
            transition: "transform .25s cubic-bezier(.2,0,0,1)",
            width: logo ? (small ? "70%" : "64%") : mobile ? (small ? "66%" : "58%") : small ? "88%" : "84%",
            aspectRatio: logo ? "1 / 1" : mobile ? "390 / 844" : "1280 / 800",
            borderRadius: logo ? (small ? 12 : wide ? 24 : 18) : mobile ? (small ? 10 : wide ? 26 : 16) : small ? 6 : 10,
            overflow: "hidden",
            background: waiting ? "var(--placeholder)" : "var(--well)",
            // no outline while it loads: just the shapes and the shine
            boxShadow: waiting ? "none" : "var(--poster-ring)",
            position: "relative",
          }}
        >
          {waiting && !logo && <SkUi kind={mobile ? skKind(item.id) : "w"} />}
          {pic ? (
            <img
              src={pic}
              alt=""
              draggable={false}
              loading="lazy"
              onLoad={() => setShown(true)}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 0%",
                // the picture fades in where its frame already is
                opacity: shown || hadPic ? 1 : 0,
                transition: hadPic ? undefined : "opacity .2s ease-out",
              }}
            />
          ) : poster.failed ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                padding: "0 12%",
                textAlign: "center",
                fontSize: 13,
                fontWeight: W_UI,
                color: "var(--faint)",
              }}
            >
              {item.name}
            </div>
          ) : null}
          {live && <LiveThumb item={item} bg={bg} onStop={() => setLive(false)} />}
        </div>
        {touchOnly && poster.url && !logo && !picture && (
          <button
            aria-label={live ? `Stop ${item.name}` : `Play ${item.name}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setLive((v) => !v);
            }}
            style={{
              position: "absolute",
              left: small ? 6 : 10,
              bottom: small ? 6 : 10,
              width: small ? 30 : 38,
              height: small ? 30 : 38,
              borderRadius: 999,
              border: "none",
              background: "var(--surface)",
              color: "var(--ink)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
          >
            <PlayPause playing={live} size={small ? 14 : 18} />
          </button>
        )}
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
                label={logo ? "Copy logo" : isMediaItem(item) ? (isImageItem(item) ? "Download picture" : "Download video") : "Copy code"}
                name={isMediaItem(item) ? "download" : "copy"}
                onClick={() => copyCode(item)}
              />
              <HoverBtn
                label={item.favorite ? "Unsave" : "Save"}
                name={item.favorite ? "saved" : "bookmark"} /* saved = filled green bookmark */
                onClick={() => toggleFavorite(item.id)}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {item.favorite && !hover && (
          <button
            aria-label={`Unsave ${item.name}`}
            title="Unsave"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(item.id);
              toast("Removed from Saved", item.name, "info", { label: "Undo", run: () => toggleFavorite(item.id) });
            }}
            style={{
              position: "absolute",
              top: small ? 6 : 10,
              right: small ? 6 : 10,
              width: small ? 30 : 38,
              height: small ? 30 : 38,
              borderRadius: 999,
              border: "none",
              background: "var(--surface)",
              color: "#3fb653",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
          >
            <J name="bookmark" size={small ? 16 : 20} />
          </button>
        )}
      </div>
      <div style={{ padding: small ? "8px 2px 0" : "12px 4px 0", minWidth: 0 }}>
        <div
          style={{
            fontSize: small ? 13 : 15,
            fontWeight: W_UI,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {item.name}
        </div>
        <div
          style={{
            fontSize: small ? 11.5 : 13,
            color: C.faint,
            marginTop: small ? 1 : 2,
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

/** The last card of every list: add one more, same size as the cards before it. */
function AddCard({ shape, wide, small, caption, onAdd }: { shape: string; wide: boolean; small?: boolean; caption: string; onAdd: () => void }) {
  return (
    <div className="atlas-card">
      <button
        aria-label="Add a component"
        className="atlas-press"
        onClick={onAdd}
        style={{
          width: "100%",
          aspectRatio: shape === "logos" ? "1" : shape === "mobile" ? "0.74" : "1.45",
          borderRadius: small ? 14 : wide ? 28 : 20,
          border: "none",
          background: C.card,
          display: "grid",
          placeItems: "center",
          cursor: "pointer",
          padding: 0,
          fontFamily: FONT,
        }}
      >
        <span style={{ width: small ? 40 : 52, height: small ? 40 : 52, borderRadius: 999, background: "var(--inv)", display: "grid", placeItems: "center" }}>
          <Ico name="plus" size={small ? 18 : 22} color="var(--on-inv)" stroke={2.2} />
        </span>
      </button>
      <div style={{ padding: small ? "8px 2px 0" : "12px 4px 0", minWidth: 0 }}>
        <div style={{ fontSize: small ? 13 : 15, fontWeight: W_UI }}>Add</div>
        <div style={{ fontSize: small ? 11.5 : 13, color: C.faint, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{caption}</div>
      </div>
    </div>
  );
}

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
        ...(it.viewport === "square"
          ? [
              { label: "Copy logo", icon: "copy", run: () => copyCode(it) },
              { label: "Download", icon: "download", run: () => downloadLogoItem(it) },
            ]
          : isMediaItem(it)
            ? [{ label: isImageItem(it) ? "Download picture" : "Download video", icon: "download", run: () => copyCode(it) }]
            : [
                { label: "Copy code", icon: "copy", run: () => copyCode(it) },
                { label: "Copy for Claude", icon: "claude", run: () => copyForClaude(it) },
              ]),
        { label: "Move to warehouse", icon: "folder", run: () => setUi({ roomMove: [it.id] }) },
        ...(it.link ? [{ label: "Open link", icon: "enter", run: () => void window.open(it.link, "_blank", "noopener,noreferrer") }] : []),
        {
          label: it.favorite ? "Unsave" : "Save",
          icon: "star",
          run: () => toggleFavorite(it.id),
        },
        { label: "Add to kit", icon: "layers", run: () => openKitSheet({ kind: "pick", item: it.id }) },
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
        background: "var(--surface)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
        display: "grid",
        placeItems: "center",
        cursor: "pointer",
      }}
    >
      {name === "saved" || name === "bookmark" ? (
        <span style={{ color: name === "saved" ? "#3fb653" : "var(--ink)" }}>
          <J name="bookmark" size={18} outline={name !== "saved"} />
        </span>
      ) : (
        <Ico name={name} size={17} color="var(--ink)" />
      )}
    </button>
  );
}

function Empty({ text, onAdd, addLabel = "Add a component" }: { text: string; onAdd?: () => void; addLabel?: string }) {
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
            borderRadius: 14,
            border: "none",
            background: "var(--inv)",
            color: "var(--on-inv)",
            fontFamily: FONT,
            fontSize: 15,
            fontWeight: W_UI,
            cursor: "pointer",
          }}
        >
          {addLabel}
        </button>
      )}
    </div>
  );
}

// The outline of a screen inside a frame whose picture is on its way: the same markup the start
// page draws (index.html keeps the one copy of it), one of a few kinds so the grid looks varied.
type SkWin = Window & { __atlasSkUi?: (v: number | "w") => string };
const skHtml = new Map<number | "w", string>();
function SkUi({ kind }: { kind: number | "w" }) {
  let html = skHtml.get(kind);
  if (html === undefined) {
    html = (window as SkWin).__atlasSkUi?.(kind) ?? "";
    skHtml.set(kind, html);
  }
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />;
}
function skKind(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h) % 3;
}
// every frame's shine on one clock, so they sweep together instead of each from when it appeared
let stepQueued = false;
function inStep() {
  if (stepQueued) return;
  stepQueued = true;
  requestAnimationFrame(() => {
    stepQueued = false;
    for (const a of document.getAnimations()) if ((a as CSSAnimation).animationName === "atlas-shimmer" && a.startTime !== 0) a.startTime = 0;
  });
}
