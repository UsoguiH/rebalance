import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { setUi, useUi, inspect, enterRoom } from "../lib/ui";
import { addItems, allRooms, findDuplicate, importBackup, prepareItem, toast, type Backup } from "../lib/store";
import { detectKind, detectName, guessRooms, guessTags } from "../lib/classify";
import { LOBBY_ID } from "../rooms";
import type { Item } from "../types";
import { LivePreview } from "./LivePreview";
import { CodeEditor, RoomPicker, TagEditor, useRoomsList } from "./Fields";
import { Icon } from "./Icon";

export function AddDialog() {
  const add = useUi((u) => u.add);
  return <AnimatePresence>{add && <Body key="add" preset={add} />}</AnimatePresence>;
}

const close = () => setUi({ add: null });

function Body({ preset }: { preset: { files?: File[]; code?: string; room?: string } }) {
  const rooms = useRoomsList();
  const [code, setCode] = useState(preset.code ?? "");
  const [name, setName] = useState("");
  const [room, setRoom] = useState<string | null>(preset.room ?? null);
  const [tags, setTags] = useState<string[] | null>(null);
  const [batch, setBatch] = useState<Item[] | null>(null);
  const [preview, setPreview] = useState(code);

  useEffect(() => {
    const t = setTimeout(() => setPreview(code), 500);
    return () => clearTimeout(t);
  }, [code]);

  // Files dropped onto the page arrive here.
  useEffect(() => {
    if (!preset.files?.length) return;
    readFiles(preset.files).then((r) => {
      if (r.backup) {
        const { added, duplicates } = importBackup(r.backup);
        toast(`Imported ${added.length} components`, duplicates ? `${duplicates} duplicates skipped` : undefined);
        close();
      } else if (r.items.length === 1) {
        setCode(r.items[0].code);
        setName(r.items[0].name);
      } else setBatch(r.items);
    });
  }, [preset.files]);

  const kind = detectKind(code);
  const autoName = code.trim() ? detectName(code) : "";
  const guesses = useMemo(() => (code.trim() ? guessRooms(code, name || autoName, rooms.all).slice(0, 4) : []), [code, name, autoName, rooms]);
  const autoTags = useMemo(() => (code.trim() ? guessTags(code, kind) : []), [code, kind]);
  const roomId = room ?? guesses[0]?.room.id ?? LOBBY_ID;
  const finalTags = tags ?? autoTags;
  const dup = code.trim() ? findDuplicate(code) : undefined;
  const draft = useMemo(() => prepareItem({ code: preview || " ", room: roomId }), [preview, roomId]);

  const save = () => {
    if (!code.trim()) return;
    const { added } = addItems([{ code, name: name || autoName, room: roomId, tags: finalTags }], { allowDuplicates: true });
    const it = added[0];
    toast("+10 XP · Stored", `${it.name} → ${allRooms().map.get(it.room)?.name ?? "Unsorted"}`, "xp");
    close();
    enterRoom(it.room);
    setTimeout(() => inspect(it.id, [it.id]), 450);
  };

  const saveBatch = () => {
    if (!batch) return;
    const { added, duplicates } = addItems(batch);
    toast(`+${added.length * 10} XP · ${added.length} stored`, duplicates ? `${duplicates} duplicates skipped` : "Each one was sorted into a room automatically.", "xp");
    close();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") batch ? saveBatch() : save();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.div className="absolute inset-0 bg-ink-950/75 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 340, damping: 30 }}
        className="relative flex h-[min(760px,92vh)] w-full max-w-[1280px] flex-col overflow-hidden rounded-[26px] border border-fg/10 bg-ink-900 shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-fg/5 px-6 py-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-hot/10 text-hot">
            <Icon name="wand" size={18} />
          </span>
          <div>
            <p className="font-display text-lg font-semibold">{batch ? `Import ${batch.length} components` : "Store a component"}</p>
            <p className="text-xs text-ink-400">Paste code or drop files. Name, room and tags are detected for you.</p>
          </div>
          <button onClick={close} className="ml-auto grid h-9 w-9 place-items-center rounded-xl text-ink-300 hover:bg-fg/10">
            <Icon name="x" size={18} />
          </button>
        </div>

        {batch ? (
          <BatchList batch={batch} setBatch={setBatch} onSave={saveBatch} />
        ) : (
          <div className="flex min-h-0 flex-1">
            <div className="relative flex w-[44%] flex-col border-r border-fg/5">
              <div className="relative min-h-0 flex-1 overflow-auto bg-ink-950/50">
                <CodeEditor value={code} onChange={setCode} autoFocus placeholder={"// Paste a React component or an HTML snippet…\n\nexport default function Hello() {\n  return <h1>Hi</h1>\n}"} />
              </div>
              <label className="flex cursor-pointer items-center justify-center gap-2 border-t border-fg/5 py-3 text-xs text-ink-300 hover:bg-fg/[0.03]">
                <Icon name="upload" size={14} /> or choose files (.jsx .tsx .html .json backup)
                <input
                  type="file"
                  multiple
                  accept=".js,.jsx,.ts,.tsx,.html,.htm,.json,.vue,.svelte"
                  className="hidden"
                  onChange={(e) => e.target.files && setUi({ add: { files: [...e.target.files] } })}
                />
              </label>
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="relative m-4 mb-0 min-h-0 flex-1 overflow-hidden rounded-2xl border border-fg/5 bg-ink-950">
                {preview.trim().length > 12 ? (
                  <LivePreview item={{ ...draft, id: "draft" }} viewport={draft.viewport === "mobile" ? "mobile" : "desktop"} className="h-full w-full" reportBroken={false} />
                ) : (
                  <div className="grid h-full place-items-center text-center">
                    <div>
                      <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.6 }} className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-fg/5 text-ink-300">
                        <Icon name="eye" size={28} />
                      </motion.div>
                      <p className="mt-4 text-sm text-ink-300">Live preview shows up here</p>
                      <button
                        onClick={() => setCode(SAMPLE)}
                        className="mt-3 rounded-lg border border-fg/10 px-3 py-1.5 text-xs text-ink-200 hover:bg-fg/5"
                      >
                        Try a sample
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 p-4">
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Name</p>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={autoName || "Component name"}
                    className="h-9 w-full rounded-xl border border-fg/10 bg-fg/[0.04] px-3 text-sm outline-none placeholder:text-ink-300 focus:border-fg/25"
                  />
                </div>
                <div>
                  <p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
                    Room {guesses[0] && room === null && <span className="rounded bg-hot/10 px-1 text-[10px] normal-case tracking-normal text-hot">auto</span>}
                  </p>
                  <RoomPicker value={roomId} onChange={setRoom} />
                </div>
                {guesses.length > 1 && (
                  <div className="col-span-2 -mt-2 flex flex-wrap items-center gap-1.5 text-xs text-ink-400">
                    Also fits:
                    {guesses.slice(1).map((g) => (
                      <button key={g.room.id} onClick={() => setRoom(g.room.id)} className="rounded-md border border-fg/10 px-2 py-0.5 hover:bg-fg/5" style={{ color: g.room.color }}>
                        {g.room.name}
                      </button>
                    ))}
                  </div>
                )}
                <div className="col-span-2">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Tags</p>
                  <TagEditor value={finalTags} onChange={setTags} />
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-fg/5 px-4 py-3">
                <AnimatePresence>
                  {dup && (
                    <motion.p initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 text-xs text-amber-500">
                      <Icon name="alert" size={14} /> Already stored as “{dup.name}”
                    </motion.p>
                  )}
                </AnimatePresence>
                <span className="ml-auto text-xs text-ink-400">
                  <kbd>⌘</kbd> <kbd>↵</kbd>
                </span>
                <motion.button
                  whileHover={{ scale: code.trim() ? 1.03 : 1 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={!code.trim()}
                  onClick={save}
                  className="h-10 rounded-xl bg-hot px-5 text-sm font-semibold text-paper shadow-[0_8px_30px_-8px] shadow-hot disabled:opacity-40"
                >
                  Store it
                </motion.button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function BatchList({ batch, setBatch, onSave }: { batch: Item[]; setBatch: (b: Item[]) => void; onSave: () => void }) {
  const rooms = allRooms().map;
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {batch.map((it, i) => {
          const r = rooms.get(it.room);
          return (
            <motion.div key={it.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 20) * 0.03 }} className="mb-2 flex items-center gap-3 rounded-xl border border-fg/5 bg-fg/[0.03] px-3 py-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: (r?.color ?? "#9aa1bd") + "22", color: r?.color }}>
                <Icon name={r?.icon ?? "box"} size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{it.name}</p>
                <p className="truncate text-xs text-ink-400">{it.tags.map((t) => "#" + t).join(" ")}</p>
              </div>
              <RoomPicker value={it.room} onChange={(room) => setBatch(batch.map((b) => (b.id === it.id ? { ...b, room } : b)))} />
              <button onClick={() => setBatch(batch.filter((b) => b.id !== it.id))} className="grid h-8 w-8 place-items-center rounded-lg text-ink-400 hover:bg-fg/10">
                <Icon name="x" size={14} />
              </button>
            </motion.div>
          );
        })}
      </div>
      <div className="flex justify-end border-t border-fg/5 px-4 py-3">
        <button onClick={onSave} className="h-10 rounded-xl bg-hot px-5 text-sm font-semibold text-paper">
          Store all {batch.length}
        </button>
      </div>
    </div>
  );
}

export async function readFiles(files: File[]): Promise<{ items: Item[]; backup?: Backup }> {
  const items: Item[] = [];
  for (const f of files) {
    const text = await f.text();
    if (f.name.endsWith(".json")) {
      try {
        const data = JSON.parse(text);
        if (data?.app === "component-atlas") return { items: [], backup: data };
      } catch {
        /* not a backup */
      }
      continue;
    }
    items.push(prepareItem({ code: text }, f.name));
  }
  return { items };
}

const SAMPLE = `import { motion } from "framer-motion";

export default function PulseBadge() {
  return (
    <div className="flex items-center gap-3 rounded-full bg-zinc-900 px-5 py-3 text-fg ring-1 ring-fg/10">
      <span className="relative flex h-3 w-3">
        <motion.span className="absolute inset-0 rounded-full bg-emerald-400" animate={{ scale: [1, 2.4], opacity: [0.7, 0] }} transition={{ repeat: Infinity, duration: 1.4 }} />
        <span className="relative h-3 w-3 rounded-full bg-emerald-400" />
      </span>
      All systems operational
    </div>
  );
}`;
