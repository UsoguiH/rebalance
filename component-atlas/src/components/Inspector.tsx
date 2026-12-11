import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { closeInspector, inspect, useUi } from "../lib/ui";
import { allRooms, deleteItems, markOpened, restoreItems, setSettings, toast, toggleFavorite, updateItem, useStore } from "../lib/store";
import { copyCode, copyForClaude } from "../lib/actions";
import { openInNewTab, type PreviewBg } from "../lib/preview";
import type { Item, Viewport } from "../types";
import { LivePreview } from "./LivePreview";
import { CodeEditor, RoomPicker, Seg, TagEditor } from "./Fields";
import { Icon } from "./Icon";

type Tab = "preview" | "code" | "split";

export function Inspector() {
  const id = useUi((u) => u.inspectId);
  return <AnimatePresence>{id && <InspectorBody key="inspector" id={id} />}</AnimatePresence>;
}

function InspectorBody({ id }: { id: string }) {
  const item = useStore((s) => s.items.find((i) => i.id === id));
  const list = useUi((u) => u.inspectList);
  const bg = useStore((s) => s.settings.bg);
  const [tab, setTab] = useState<Tab>("preview");
  const [viewport, setViewport] = useState<Viewport>(item?.viewport ?? "desktop");
  const [replay, setReplay] = useState(0);
  const [draft, setDraft] = useState(item?.code ?? "");
  const [liveCode, setLiveCode] = useState(item?.code ?? "");
  const [error, setError] = useState<string | null>(null);
  const [dir, setDir] = useState(0);

  useEffect(() => {
    if (!item) return;
    markOpened(item.id);
    setViewport(item.viewport);
    setDraft(item.code);
    setLiveCode(item.code);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Live-update the preview while editing (debounced).
  useEffect(() => {
    const t = setTimeout(() => setLiveCode(draft), 450);
    return () => clearTimeout(t);
  }, [draft]);

  const idx = list.indexOf(id);
  const step = (d: number) => {
    const next = list[idx + d];
    if (next) {
      setDir(d);
      inspect(next, list);
    }
  };
  const dirty = item ? draft !== item.code : false;
  const save = () => {
    if (!item || !dirty) return;
    updateItem(item.id, { code: draft });
    toast("Saved", item.name);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest("input,textarea,select");
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        save();
        return;
      }
      if (e.key === "Escape") {
        if (typing) (e.target as HTMLElement).blur();
        else closeInspector();
        return;
      }
      if (typing || !item) return;
      if (e.key === "ArrowRight" || e.key === "j") step(1);
      else if (e.key === "ArrowLeft" || e.key === "k") step(-1);
      else if (e.key === "c") copyCode(item);
      else if (e.key === "p") copyForClaude(item);
      else if (e.key === "f") toggleFavorite(item.id);
      else if (e.key === "r") setReplay((r) => r + 1);
      else if (e.key === "1") setTab("preview");
      else if (e.key === "2") setTab("code");
      else if (e.key === "3") setTab("split");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const previewItem = useMemo(() => (item ? { ...item, code: liveCode } : null), [item, liveCode]);
  if (!item || !previewItem) return null;
  const room = allRooms().map.get(item.room);
  const color = room?.color ?? "#a78bfa";

  const remove = () => {
    const removed = deleteItems([item.id]);
    closeInspector();
    toast("Deleted", item.name, "info", { label: "Undo", run: () => restoreItems(removed) });
  };

  return (
    <motion.div className="fixed inset-0 z-40 flex items-center justify-center p-3 md:p-6" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.div
        className="absolute inset-0 bg-ink-950/75 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeInspector}
      />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className="relative flex h-full max-h-[920px] w-full max-w-[1480px] overflow-hidden rounded-[26px] border border-fg/10 bg-ink-900 shadow-[0_40px_120px_-30px_#000]"
      >
        <div className="pointer-events-none absolute -left-20 -top-32 h-72 w-96 rounded-full opacity-25 blur-[100px]" style={{ background: color }} />

        {/* stage */}
        <div className="relative flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-2 border-b border-fg/5 px-4 py-3">
            <Seg
              id="tab"
              value={tab}
              onChange={setTab}
              options={[
                { id: "preview", label: "Preview", icon: "eye", title: "Preview (1)" },
                { id: "code", label: "Code", icon: "code", title: "Code (2)" },
                { id: "split", label: "Split", icon: "layout", title: "Split (3)" },
              ]}
            />
            {tab !== "code" && (
              <>
                <Seg
                  id="vp"
                  value={viewport}
                  onChange={setViewport}
                  options={[
                    { id: "mobile", icon: "phone", title: "Mobile 390" },
                    { id: "tablet", icon: "tablet", title: "Tablet 820" },
                    { id: "desktop", icon: "monitor", title: "Desktop" },
                  ]}
                />
                <Seg
                  id="bg"
                  value={bg}
                  onChange={(v: PreviewBg) => setSettings({ bg: v })}
                  options={[
                    { id: "dark", icon: "moon", title: "Dark background" },
                    { id: "light", icon: "sun", title: "Light background" },
                    { id: "grid", icon: "grid", title: "Grid background" },
                  ]}
                />
                <ToolBtn icon="refresh" title="Replay animation (R)" onClick={() => setReplay((r) => r + 1)} spinKey={replay} />
                <ToolBtn icon="external" title="Open in a new tab" onClick={() => openInNewTab(previewItem, bg)} />
              </>
            )}
            <div className="ml-auto flex items-center gap-1 text-xs text-ink-400">
              {list.length > 1 && (
                <>
                  <ToolBtn icon="chevronLeft" title="Previous (←)" onClick={() => step(-1)} disabled={idx <= 0} />
                  <span className="w-16 text-center tabular-nums">
                    {idx + 1} / {list.length}
                  </span>
                  <ToolBtn icon="chevronRight" title="Next (→)" onClick={() => step(1)} disabled={idx >= list.length - 1} />
                </>
              )}
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1">
            {tab !== "code" && (
              <motion.div
                layoutId={`preview-${item.id}`}
                key={item.id}
                initial={{ opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 32 }}
                className={"relative min-w-0 flex-1 " + (viewport !== "desktop" ? "bg-[radial-gradient(circle_at_center,#0b0b1008,transparent_70%)] p-5" : "")}
              >
                <LivePreview
                  item={previewItem}
                  viewport={viewport}
                  bg={bg}
                  replay={replay}
                  className="h-full w-full"
                  onStatus={(s, m) => setError(s === "error" ? m ?? "Unknown error" : null)}
                />
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 20, opacity: 0 }}
                      className="absolute inset-x-4 bottom-4 rounded-xl border border-rose-500/30 bg-rose-50 p-3 font-mono text-xs text-rose-700 backdrop-blur"
                    >
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
            {tab !== "preview" && (
              <div className={"relative min-h-0 overflow-auto bg-ink-950/60 " + (tab === "split" ? "w-[46%] border-l border-fg/5" : "flex-1")}>
                <CodeEditor value={draft} onChange={setDraft} />
                <AnimatePresence>
                  {dirty && (
                    <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} className="sticky bottom-4 flex justify-end gap-2 px-4">
                      <button onClick={() => setDraft(item.code)} className="rounded-lg border border-fg/10 bg-ink-850 px-3 py-1.5 text-xs text-ink-200">
                        Revert
                      </button>
                      <button onClick={save} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-paper" style={{ background: color }}>
                        Save <span className="opacity-60">⌘S</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* details */}
        <Details item={item} color={color} onDelete={remove} />

        <button onClick={closeInspector} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-xl text-ink-300 hover:bg-fg/10 hover:text-fg" title="Close (Esc)">
          <Icon name="x" size={18} />
        </button>
      </motion.div>
    </motion.div>
  );
}

function Details({ item, color, onDelete }: { item: Item; color: string; onDelete: () => void }) {
  const [name, setName] = useState(item.name);
  const [notes, setNotes] = useState(item.notes);
  const [copied, setCopied] = useState<"code" | "claude" | null>(null);
  useEffect(() => {
    setName(item.name);
    setNotes(item.notes);
  }, [item.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const flash = (k: "code" | "claude") => {
    setCopied(k);
    setTimeout(() => setCopied(null), 1400);
  };
  const lines = item.code.split("\n").length;

  return (
    <aside className="relative flex w-[340px] shrink-0 flex-col gap-5 overflow-y-auto border-l border-fg/5 bg-ink-900/60 p-5 pt-14">
      <div>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => name.trim() && name !== item.name && updateItem(item.id, { name: name.trim() })}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          className="w-full rounded-lg bg-transparent font-display text-2xl font-semibold leading-tight outline-none hover:bg-fg/[0.03] focus:bg-fg/5"
        />
        <div className="mt-2 flex items-center gap-2 text-xs text-ink-400">
          <span className="rounded-md bg-fg/5 px-1.5 py-0.5">{item.kind === "react" ? "React" : "HTML"}</span>
          <span>{lines} lines</span>
          <span>·</span>
          <span>copied {item.uses}×</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            copyCode(item);
            flash("code");
          }}
          className="relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl text-sm font-semibold text-paper"
          style={{ background: color }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={copied === "code" ? "y" : "n"} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} className="flex items-center gap-2">
              <Icon name={copied === "code" ? "check" : "copy"} size={16} strokeWidth={2.2} /> {copied === "code" ? "Copied!" : "Copy code"}
            </motion.span>
          </AnimatePresence>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            copyForClaude(item);
            flash("claude");
          }}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#d97757]/40 bg-[#d97757]/15 text-sm font-semibold text-[#b9512e]"
          title="Copies a ready prompt + the code, to paste into Claude Code (P)"
        >
          <Icon name={copied === "claude" ? "check" : "claude"} size={16} /> {copied === "claude" ? "Copied!" : "For Claude"}
        </motion.button>
      </div>

      <Field label="Room">
        <RoomPicker value={item.room} onChange={(room) => updateItem(item.id, { room })} />
      </Field>

      <Field label="Tags">
        <TagEditor value={item.tags} onChange={(tags) => updateItem(item.id, { tags })} />
      </Field>

      <Field label="Notes">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={() => notes !== item.notes && updateItem(item.id, { notes })}
          placeholder="Where you found it, what to tweak, which project used it…"
          rows={3}
          className="w-full resize-none rounded-xl border border-fg/10 bg-fg/[0.04] p-3 text-sm outline-none placeholder:text-ink-400 focus:border-fg/25"
        />
      </Field>

      <Field label="Default preview">
        <Seg
          id="default-vp"
          value={item.viewport}
          onChange={(viewport: Viewport) => updateItem(item.id, { viewport })}
          options={[
            { id: "mobile", label: "Mobile", icon: "phone" },
            { id: "desktop", label: "Desktop", icon: "monitor" },
          ]}
        />
      </Field>

      <div className="mt-auto flex items-center gap-2 border-t border-fg/5 pt-4">
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => toggleFavorite(item.id)}
          className={"flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm " + (item.favorite ? "bg-amber-300/15 text-amber-600" : "bg-fg/5 text-ink-300 hover:text-fg")}
        >
          <Icon name="star" size={15} /> {item.favorite ? "Favorited" : "Favorite"}
        </motion.button>
        <button onClick={onDelete} className="ml-auto flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm text-ink-400 hover:bg-rose-500/10 hover:text-rose-600">
          <Icon name="trash" size={15} /> Delete
        </button>
      </div>
      <p className="-mt-2 text-[11px] leading-relaxed text-ink-400">
        <kbd>C</kbd> copy · <kbd>P</kbd> prompt · <kbd>F</kbd> fav · <kbd>R</kbd> replay · <kbd>←</kbd>
        <kbd>→</kbd> browse
      </p>
    </aside>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">{label}</p>
      {children}
    </div>
  );
}

function ToolBtn({ icon, title, onClick, disabled, spinKey }: { icon: string; title: string; onClick: () => void; disabled?: boolean; spinKey?: number }) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="grid h-9 w-9 place-items-center rounded-xl border border-fg/10 bg-fg/5 text-ink-200 hover:bg-fg/10 disabled:opacity-30"
    >
      <motion.span key={spinKey} initial={spinKey ? { rotate: -360 } : false} animate={{ rotate: 0 }} transition={{ duration: 0.6 }}>
        <Icon name={icon} size={15} />
      </motion.span>
    </motion.button>
  );
}
