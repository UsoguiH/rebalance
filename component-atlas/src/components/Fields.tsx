import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EditorModule from "react-simple-code-editor";

// The package ships CommonJS; depending on the bundler its default export can arrive wrapped.
const Editor = ((EditorModule as unknown as { default?: typeof EditorModule }).default ?? EditorModule) as typeof EditorModule;
import { highlight } from "sugar-high";
import { LOBBY_ID } from "../rooms";
import { allRooms, useStore } from "../lib/store";
import { normaliseTag } from "../lib/classify";
import type { Room } from "../types";
import { Icon } from "./Icon";

export function CodeEditor({ value, onChange, readOnly, autoFocus, placeholder }: { value: string; onChange?: (v: string) => void; readOnly?: boolean; autoFocus?: boolean; placeholder?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.querySelector("textarea")?.focus();
  }, [autoFocus]);
  return (
    <div ref={ref} className="code-editor sh min-h-full">
      <Editor
        value={value}
        onValueChange={(v) => onChange?.(v)}
        highlight={(code) => highlight(code)}
        readOnly={readOnly}
        padding={18}
        tabSize={2}
        placeholder={placeholder}
        textareaClassName="placeholder:text-ink-400"
        style={{ fontFamily: '"JetBrains Mono", ui-monospace, monospace', fontSize: 12.5, lineHeight: 1.65, minHeight: "100%" }}
      />
    </div>
  );
}

export function useRoomsList() {
  const custom = useStore((s) => s.customRooms);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => allRooms(), [custom]);
}

export function RoomPill({ room, onClick, active }: { room?: Room; onClick?: () => void; active?: boolean }) {
  const color = room?.color ?? "#9aa1bd";
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 items-center gap-2 rounded-xl border px-3 text-sm"
      style={{ borderColor: active ? color : "#0b0b101a", background: active ? color + "22" : "#0b0b1008" }}
    >
      <span style={{ color }}>
        <Icon name={room?.icon ?? "box"} size={15} />
      </span>
      <span className="text-fg">{room?.name ?? "Unsorted"}</span>
    </button>
  );
}

/** Room selector with type-to-filter. */
export function RoomPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const rooms = useRoomsList();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [open]);
  const list = [...rooms.all, { id: LOBBY_ID, name: "Unsorted", icon: "box", color: "#9aa1bd" } as Room].filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div ref={box} className="relative">
      <div className="flex items-center gap-1">
        <RoomPill room={rooms.map.get(value)} onClick={() => setOpen((o) => !o)} active />
        <Icon name="chevronRight" size={14} className={"text-ink-400 transition-transform " + (open ? "rotate-90" : "")} />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 top-11 z-50 w-72 overflow-hidden rounded-2xl border border-fg/10 bg-ink-850 shadow-2xl"
          >
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && list[0]) {
                  onChange(list[0].id);
                  setOpen(false);
                }
                if (e.key === "Escape") {
                  e.stopPropagation();
                  setOpen(false);
                }
              }}
              placeholder="Move to room…"
              className="h-10 w-full border-b border-fg/10 bg-transparent px-3 text-sm outline-none placeholder:text-ink-400"
            />
            <div className="max-h-72 overflow-y-auto p-1">
              {list.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    onChange(r.id);
                    setOpen(false);
                    setQ("");
                  }}
                  className={"flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-fg/5 " + (r.id === value ? "bg-fg/5" : "")}
                >
                  <span className="grid h-6 w-6 place-items-center rounded-md" style={{ background: r.color + "22", color: r.color }}>
                    <Icon name={r.icon} size={13} />
                  </span>
                  {r.name}
                  {r.id === value && <Icon name="check" size={14} className="ml-auto text-ink-300" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TagEditor({ value, onChange, suggestions = [] }: { value: string[]; onChange: (t: string[]) => void; suggestions?: string[] }) {
  const [draft, setDraft] = useState("");
  const allTags = useStore((s) => s.items);
  const known = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of allTags) for (const t of it.tags) m.set(t, (m.get(t) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, [allTags]);
  const d = normaliseTag(draft);
  const hints = (d ? known.filter((t) => t.startsWith(d) && !value.includes(t)) : suggestions.filter((t) => !value.includes(t))).slice(0, 6);
  const add = (t: string) => {
    const n = normaliseTag(t);
    if (n && !value.includes(n)) onChange([...value, n]);
    setDraft("");
  };
  return (
    <div>
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-xl border border-fg/10 bg-fg/[0.04] p-1.5 focus-within:border-fg/25">
        <AnimatePresence initial={false}>
          {value.map((t) => (
            <motion.span
              key={t}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-1 rounded-lg bg-fg/10 py-1 pl-2 pr-1 text-xs text-fg"
            >
              #{t}
              <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} className="rounded p-0.5 text-ink-300 hover:bg-fg/10 hover:text-fg">
                <Icon name="x" size={11} />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === "," || e.key === "Tab") && draft.trim()) {
              e.preventDefault();
              add(hints[0] && e.key === "Tab" ? hints[0] : draft);
            } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => draft.trim() && add(draft)}
          placeholder={value.length ? "" : "Add tags…"}
          className="h-7 min-w-24 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-ink-400"
        />
      </div>
      {hints.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {hints.map((t) => (
            <button key={t} type="button" onClick={() => add(t)} className="rounded-md border border-dashed border-fg/15 px-1.5 py-0.5 text-[11px] text-ink-300 hover:border-fg/30 hover:text-fg">
              + #{t}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Seg<T extends string>({ value, onChange, options, id }: { value: T; onChange: (v: T) => void; options: { id: T; label?: string; icon?: string; title?: string }[]; id: string }) {
  return (
    <div className="flex items-center rounded-xl border border-fg/10 bg-fg/5 p-0.5">
      {options.map((o) => (
        <button key={o.id} title={o.title ?? o.label} onClick={() => onChange(o.id)} className="relative flex h-8 items-center gap-1.5 rounded-[10px] px-2.5 text-[12.5px]">
          {value === o.id && <motion.span layoutId={id} className="absolute inset-0 rounded-[10px] bg-fg/12 ring-1 ring-fg/10" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span className={"relative flex items-center gap-1.5 " + (value === o.id ? "text-fg" : "text-ink-300")}>
            {o.icon && <Icon name={o.icon} size={14} />}
            {o.label}
          </span>
        </button>
      ))}
    </div>
  );
}
