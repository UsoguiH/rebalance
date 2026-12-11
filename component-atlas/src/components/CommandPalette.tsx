import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getUi, inspect, setUi, enterRoom, useUi } from "../lib/ui";
import { allRooms, exportBackup, useStore } from "../lib/store";
import { matchRoom, parseQuery, search, suggestTokens } from "../lib/search";
import { copyCode, copyForClaude } from "../lib/actions";
import type { Item, Room } from "../types";
import { LivePreview } from "./LivePreview";
import { Icon } from "./Icon";
import { LOBBY_ID } from "../rooms";

type Row =
  | { type: "room"; room: Room; count: number }
  | { type: "item"; item: Item; where: string }
  | { type: "action"; id: string; label: string; keys?: string; icon: string; hint?: string; run: () => void };

export function CommandPalette() {
  const open = useUi((u) => u.palette);
  return <AnimatePresence>{open && <Palette key="palette" />}</AnimatePresence>;
}

const close = () => setUi({ palette: false });

function Palette() {
  const items = useStore((s) => s.items);
  const broken = useStore((s) => s.broken);
  const bg = useStore((s) => s.settings.bg);
  const rooms = useMemo(() => allRooms(), []);
  const [q, setQ] = useState(() => getUi().paletteQuery);
  const [sel, setSel] = useState(0);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { rows, ms, total } = useMemo(() => {
    const t0 = performance.now();
    const p = parseQuery(q);
    const out: Row[] = [];
    let total = 0;
    if (!q.trim()) {
      const recent = [...items].filter((i) => i.openedAt).sort((a, b) => b.openedAt - a.openedAt).slice(0, 5);
      const used = [...items].filter((i) => i.uses && !recent.includes(i)).sort((a, b) => b.uses - a.uses).slice(0, 4);
      const fresh = [...items].filter((i) => !recent.includes(i) && !used.includes(i)).sort((a, b) => b.createdAt - a.createdAt).slice(0, 6 - Math.min(5, recent.length));
      for (const i of recent) out.push({ type: "item", item: i, where: "Recently viewed" });
      for (const i of used) out.push({ type: "item", item: i, where: "Most copied" });
      for (const i of fresh) out.push({ type: "item", item: i, where: "Newest" });
      out.push(...actions());
      total = items.length;
    } else {
      const free = p.words.join(" ");
      if (free && !p.rooms.length && !p.tags.length) {
        const counts = new Map<string, number>();
        for (const it of items) counts.set(it.room, (counts.get(it.room) ?? 0) + 1);
        for (const r of rooms.all) if (p.words.every((w) => matchRoom(r, w))) out.push({ type: "room", room: r, count: counts.get(r.id) ?? 0 });
      }
      // commands first: "new room", "build", "export"… should never drown under components
      if (free) out.push(...actions().filter((a) => a.type === "action" && p.words.every((w) => (a.label + " " + (a.keys ?? "")).toLowerCase().includes(w))));
      const hits = search(items, rooms.map, p, Infinity, broken);
      total = hits.length;
      for (const h of hits.slice(0, 80)) out.push({ type: "item", item: h.item, where: h.where });
    }
    return { rows: out, ms: performance.now() - t0, total };
  }, [q, items, rooms, broken]);

  const tokenHints = useMemo(() => {
    const tags = new Map<string, number>();
    for (const it of items) for (const t of it.tags) tags.set(t, (tags.get(t) ?? 0) + 1);
    return suggestTokens(q, [...tags.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t), rooms.all);
  }, [q, items, rooms]);

  useEffect(() => setSel(0), [q]);
  const current = rows[sel];

  // Debounced preview so arrowing through results stays snappy.
  useEffect(() => {
    const id = current?.type === "item" ? current.item.id : null;
    const t = setTimeout(() => setPreviewId(id), 110);
    return () => clearTimeout(t);
  }, [current]);
  const previewItem = items.find((i) => i.id === previewId);

  useEffect(() => {
    listRef.current?.querySelector(`[data-row="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const itemIds = rows.filter((r): r is Extract<Row, { type: "item" }> => r.type === "item").map((r) => r.item.id);

  const run = (row: Row | undefined, mod?: "copy" | "claude") => {
    if (!row) return;
    if (row.type === "item") {
      if (mod === "copy") return copyCode(row.item);
      if (mod === "claude") return copyForClaude(row.item);
      close();
      inspect(row.item.id, itemIds);
    } else if (row.type === "room") {
      close();
      enterRoom(row.room.id);
    } else {
      close();
      row.run();
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(rows.length - 1, s + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(current, e.metaKey || e.ctrlKey ? "copy" : e.shiftKey ? "claude" : undefined);
    } else if (e.key === "Tab" && tokenHints[0]) {
      e.preventDefault();
      setQ((x) => x.replace(/\S*$/, tokenHints[0] + " "));
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (q) setQ("");
      else close();
    }
  };

  let lastGroup = "";

  return (
    <motion.div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[9vh]" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
      <motion.div
        initial={{ opacity: 0, y: -24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.97, transition: { duration: 0.15 } }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        className="relative flex h-[min(640px,80vh)] w-full max-w-[1100px] flex-col overflow-hidden rounded-[24px] border border-fg/10 bg-ink-900/95 shadow-[0_40px_120px_-20px_#000] backdrop-blur-2xl"
      >
        <div className="pointer-events-none absolute -top-24 left-1/2 h-40 w-2/3 -translate-x-1/2 rounded-full bg-hot/10 blur-[80px]" />
        {/* input */}
        <div className="relative flex items-center gap-3 border-b border-fg/[0.06] px-5">
          <motion.span animate={{ rotate: q ? 90 : 0 }} className="text-hot">
            <Icon name="search" size={20} />
          </motion.span>
          <input
            ref={inputRef}
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search 1000s of components…  try  onboarding #dark  or  in:loaders is:fav"
            className="h-16 flex-1 bg-transparent text-lg outline-none placeholder:text-ink-400"
            spellCheck={false}
          />
          <motion.span key={total} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="hidden shrink-0 text-xs tabular-nums text-ink-400 sm:block">
            {total.toLocaleString()} {q ? "found" : "stored"} · {ms < 1 ? "<1" : ms.toFixed(1)} ms
          </motion.span>
          <kbd>esc</kbd>
        </div>

        <AnimatePresence>
          {tokenHints.length > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex gap-1.5 border-b border-fg/[0.06] px-5 py-2">
              {tokenHints.map((h, i) => (
                <button
                  key={h}
                  onClick={() => {
                    setQ((x) => x.replace(/\S*$/, h + " "));
                    inputRef.current?.focus();
                  }}
                  className="rounded-md bg-fg/5 px-2 py-1 font-mono text-xs text-ink-200 hover:bg-fg/10"
                >
                  {h} {i === 0 && <span className="text-ink-400">tab</span>}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex min-h-0 flex-1">
          {/* results */}
          <div ref={listRef} className="w-[46%] min-w-[320px] overflow-y-auto p-2">
            {rows.length === 0 && (
              <div className="grid h-full place-items-center text-center">
                <div>
                  <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ repeat: Infinity, duration: 2, repeatDelay: 1 }} className="text-4xl">
                    🔭
                  </motion.div>
                  <p className="mt-3 text-sm text-ink-300">Nothing matches “{q}”.</p>
                  <p className="mt-1 text-xs text-ink-400">Fewer words, or try a tag like #dark.</p>
                </div>
              </div>
            )}
            {rows.map((row, i) => {
              const group = row.type === "room" ? "Rooms" : row.type === "action" ? "Actions" : q.trim() ? "Components" : row.where;
              const header = group !== lastGroup;
              lastGroup = group;
              return (
                <div key={row.type === "item" ? row.item.id : row.type === "room" ? "r-" + row.room.id : "a-" + row.id}>
                  {header && <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-400">{group}</p>}
                  <ResultRow row={row} q={q} active={i === sel} index={i} onHover={() => setSel(i)} onClick={() => run(row)} />
                </div>
              );
            })}
          </div>

          {/* live preview */}
          <div className="relative hidden flex-1 border-l border-fg/[0.06] bg-ink-950/50 md:block">
            <AnimatePresence mode="wait">
              {previewItem ? (
                <motion.div key={previewItem.id} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="absolute inset-0 flex flex-col">
                  <div className="relative m-3 flex-1 overflow-hidden rounded-2xl border border-fg/[0.06]">
                    <LivePreview item={previewItem} viewport={previewItem.viewport === "mobile" ? "mobile" : "desktop"} bg={bg} thumb className="h-full w-full" />
                  </div>
                  <div className="flex items-center gap-3 px-4 pb-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{previewItem.name}</p>
                      <p className="truncate text-xs text-ink-400">{previewItem.tags.map((t) => "#" + t).join("  ")}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-ink-400">
                      <kbd>↵</kbd> open <kbd>⌘↵</kbd> copy <kbd>⇧↵</kbd> Claude
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="help" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center p-8">
                  <SyntaxHelp onPick={(t) => setQ((x) => (x ? x + " " : "") + t)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function actions(): Row[] {
  return [
    { type: "action", id: "add", label: "Add a component", keys: "new paste import save store", icon: "plus", hint: "N", run: () => setUi({ add: {} }) },
    { type: "action", id: "room", label: "Build a new warehouse", keys: "create new room add category", icon: "box", run: () => setUi({ roomDialog: {} }) },
    { type: "action", id: "lobby", label: "Open the Lobby (everything)", icon: "home", run: () => enterRoom(LOBBY_ID) },
    { type: "action", id: "map", label: "Back to the world map", keys: "city street walk", icon: "map", hint: "M", run: () => setUi({ screen: "map", inspectId: null }) },
    { type: "action", id: "export", label: "Export backup", icon: "download", run: () => exportBackup() },
    { type: "action", id: "settings", label: "Settings", icon: "settings", run: () => setUi({ settings: true }) },
  ];
}

function Highlight({ text, q }: { text: string; q: string }) {
  const words = parseQuery(q).words.filter((w) => w.length > 0);
  if (!words.length) return <>{text}</>;
  const lower = text.toLowerCase();
  const marks = new Array(text.length).fill(false);
  for (const w of words) {
    const at = lower.indexOf(w);
    if (at >= 0) for (let i = at; i < at + w.length; i++) marks[i] = true;
    else {
      // fuzzy: mark the subsequence
      let h = 0;
      for (const c of w) {
        while (h < lower.length && lower[h] !== c) h++;
        if (h < lower.length) marks[h++] = true;
      }
    }
  }
  const out: React.ReactNode[] = [];
  let buf = "";
  let on = false;
  text.split("").forEach((ch, i) => {
    if (marks[i] !== on) {
      if (buf) out.push(on ? <mark key={i} className="rounded-sm bg-hot/15 text-fg">{buf}</mark> : buf);
      buf = "";
      on = marks[i];
    }
    buf += ch;
  });
  if (buf) out.push(on ? <mark key="end" className="rounded-sm bg-hot/15 text-fg">{buf}</mark> : buf);
  return <>{out}</>;
}

function ResultRow({ row, q, active, index, onHover, onClick }: { row: Row; q: string; active: boolean; index: number; onHover: () => void; onClick: () => void }) {
  const rooms = allRooms().map;
  let icon = "box";
  let color = "#9aa1bd";
  let title: React.ReactNode = "";
  let sub: React.ReactNode = "";
  let right: React.ReactNode = null;
  if (row.type === "item") {
    const r = rooms.get(row.item.room);
    icon = r?.icon ?? "box";
    color = r?.color ?? "#9aa1bd";
    title = <Highlight text={row.item.name} q={q} />;
    sub = (
      <>
        <span style={{ color }}>{r?.name ?? "Unsorted"}</span>
        {row.item.tags.slice(0, 3).map((t) => (
          <span key={t}> · #{t}</span>
        ))}
        {row.where === "code" && <span className="text-amber-500/80"> · matched in code</span>}
      </>
    );
    right = row.item.favorite ? <Icon name="star" size={13} className="text-amber-500" /> : null;
  } else if (row.type === "room") {
    icon = row.room.icon;
    color = row.room.color;
    title = <Highlight text={row.room.name} q={q} />;
    sub = `${row.count.toLocaleString()} components · enter room`;
  } else {
    icon = row.icon;
    title = row.label;
    right = row.hint ? <kbd>{row.hint}</kbd> : null;
  }
  return (
    <motion.button
      data-row={index}
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index, 12) * 0.012 }}
      onMouseMove={onHover}
      onClick={onClick}
      className="relative flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left"
    >
      {active && <motion.span layoutId="palette-active" className="absolute inset-0 rounded-xl bg-fg/[0.07] ring-1 ring-fg/10" transition={{ type: "spring", stiffness: 600, damping: 40 }} />}
      <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: color + "22", color }}>
        <Icon name={icon} size={15} />
      </span>
      <span className="relative min-w-0 flex-1">
        <span className="block truncate text-[14px] text-ink-200">{title}</span>
        {sub && <span className="block truncate text-[11.5px] text-ink-400">{sub}</span>}
      </span>
      <span className="relative">{right}</span>
    </motion.button>
  );
}

function SyntaxHelp({ onPick }: { onPick: (t: string) => void }) {
  const ex = [
    ["onboarding", "plain words, fuzzy (onbrd works)"],
    ["#dark", "has a tag"],
    ["in:loaders", "only one room"],
    ["is:fav", "favorites (also is:used, is:new)"],
    ["kind:html", "HTML or React"],
    ["-light", "exclude a word"],
  ];
  return (
    <div className="w-full max-w-sm">
      <p className="font-display text-lg font-semibold">Find anything in seconds</p>
      <p className="mt-1 text-sm text-ink-400">Mix words and filters. Everything is matched on every keystroke.</p>
      <div className="mt-5 space-y-1.5">
        {ex.map(([t, d], i) => (
          <motion.button
            key={t}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => onPick(t)}
            className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-fg/5"
          >
            <code className="w-28 shrink-0 rounded-md bg-hot/10 px-2 py-1 font-mono text-xs text-hot">{t}</code>
            <span className="text-xs text-ink-300">{d}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
