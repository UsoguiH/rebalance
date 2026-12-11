import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { setUi, useUi, backToMap } from "../lib/ui";
import { addItems, addRoom, allRooms, deleteRoom, exportBackup, setSettings, toast, updateRoom, useStore, wipeAll } from "../lib/store";
import { ROOM_COLORS, ROOM_ICONS } from "../rooms";
import { setWorld, world } from "../world/state";
import { stressPack } from "../seed";
import { Icon } from "./Icon";

function Shell({ children, onClose, width = 480 }: { children: React.ReactNode; onClose: () => void; width?: number }) {
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 1 }} exit={{ opacity: 1 }}>
      <motion.div className="absolute inset-0 bg-ink-950/75 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
        className="relative w-full overflow-hidden rounded-[24px] border border-fg/10 bg-ink-900 p-6 shadow-2xl"
        style={{ maxWidth: width }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function RoomDialog() {
  const d = useUi((u) => u.roomDialog);
  return <AnimatePresence>{d && <RoomBody key="room" editId={d.editId} />}</AnimatePresence>;
}

function RoomBody({ editId }: { editId?: string }) {
  const existing = editId ? allRooms().map.get(editId) : undefined;
  const [name, setName] = useState(existing?.name ?? "");
  const [color, setColor] = useState(existing?.color ?? ROOM_COLORS[Math.floor(Math.random() * ROOM_COLORS.length)]);
  const [icon, setIcon] = useState(existing?.icon ?? "box");
  const [keywords, setKeywords] = useState(existing?.keywords.join(", ") ?? "");
  const close = () => setUi({ roomDialog: null });
  const save = () => {
    if (!name.trim()) return;
    const kw = keywords.split(",").map((k) => k.trim().toLowerCase()).filter(Boolean);
    if (existing) {
      updateRoom(existing.id, { name: name.trim(), color, icon, keywords: kw });
      toast("Room updated", name);
    } else {
      // Hide the new warehouse, then fly over and raise it out of the ground.
      const id = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      setWorld({ pending: id || null });
      const r = addRoom({ name: name.trim(), color, icon, keywords: kw.length ? kw : [name.trim().toLowerCase()], viewport: "desktop" });
      setWorld({ pending: r.id });
      setUi({ screen: "map", inspectId: null });
      setTimeout(() => world.dive(r.id, { build: true }), 350);
      toast("+ New warehouse", `${r.name} is being built. Watch the sky.`, "xp");
    }
    close();
  };
  return (
    <Shell onClose={close}>
      <div className="flex items-center gap-4">
        <motion.span
          key={icon + color}
          initial={{ scale: 0.6, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 14 }}
          className="grid h-14 w-14 place-items-center rounded-2xl"
          style={{ background: color + "22", color, boxShadow: `0 0 40px ${color}55` }}
        >
          <Icon name={icon} size={26} />
        </motion.span>
        <div>
          <p className="font-display text-xl font-semibold">{existing ? "Edit room" : "Build a new room"}</p>
          <p className="text-sm text-ink-400">Rooms are categories. They appear on the world map.</p>
        </div>
      </div>
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && save()}
        placeholder="e.g. Chat UI, Settings pages, Arabic RTL…"
        className="mt-6 h-11 w-full rounded-xl border border-fg/10 bg-fg/[0.04] px-3 outline-none placeholder:text-ink-400 focus:border-fg/25"
      />
      <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Color</p>
      <div className="flex flex-wrap gap-2">
        {ROOM_COLORS.map((c) => (
          <motion.button key={c} whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }} onClick={() => setColor(c)} className="h-7 w-7 rounded-full" style={{ background: c, boxShadow: c === color ? `0 0 0 2px #0b0d17, 0 0 0 4px ${c}` : undefined }} />
        ))}
      </div>
      <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Icon</p>
      <div className="grid grid-cols-12 gap-1">
        {ROOM_ICONS.map((i) => (
          <button key={i} onClick={() => setIcon(i)} className={"grid h-8 w-8 place-items-center rounded-lg " + (i === icon ? "bg-fg/15 text-fg" : "text-ink-400 hover:bg-fg/5 hover:text-fg")}>
            <Icon name={i} size={16} />
          </button>
        ))}
      </div>
      <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">Auto-sort keywords</p>
      <input
        value={keywords}
        onChange={(e) => setKeywords(e.target.value)}
        placeholder="chat, message, bubble"
        className="h-10 w-full rounded-xl border border-fg/10 bg-fg/[0.04] px-3 text-sm outline-none placeholder:text-ink-400 focus:border-fg/25"
      />
      <p className="mt-1.5 text-xs text-ink-400">New code that mentions these words gets suggested for this room.</p>
      <div className="mt-6 flex items-center gap-2">
        {existing && (
          <button
            onClick={() => {
              const n = deleteRoom(existing.id);
              toast("Room removed", n ? `${n} components moved to Unsorted.` : undefined, "info");
              close();
              backToMap();
            }}
            className="rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-500/10"
          >
            Delete room
          </button>
        )}
        <button onClick={close} className="ml-auto rounded-xl px-4 py-2 text-sm text-ink-300 hover:bg-fg/5">
          Cancel
        </button>
        <motion.button whileTap={{ scale: 0.96 }} onClick={save} disabled={!name.trim()} className="rounded-xl px-5 py-2 text-sm font-semibold text-paper disabled:opacity-40" style={{ background: color }}>
          {existing ? "Save" : "Build warehouse"}
        </motion.button>
      </div>
    </Shell>
  );
}

export function SettingsDialog() {
  const open = useUi((u) => u.settings);
  return <AnimatePresence>{open && <SettingsBody key="settings" />}</AnimatePresence>;
}

function SettingsBody() {
  const settings = useStore((s) => s.settings);
  const count = useStore((s) => s.items.length);
  const close = () => setUi({ settings: false });
  const [confirm, setConfirm] = useState(false);
  return (
    <Shell onClose={close} width={520}>
      <p className="font-display text-xl font-semibold">Settings</p>
      <div className="mt-5 space-y-3">
        <Toggle
          label="Live thumbnails"
          desc="Cards render the real component. Turn off on slow machines to show code instead."
          on={settings.liveThumbs}
          onChange={(v) => setSettings({ liveThumbs: v })}
        />
        <Row label="Export backup" desc={`${count.toLocaleString()} components as one .json file.`}>
          <Btn onClick={() => exportBackup()} icon="download">
            Export
          </Btn>
        </Row>
        <Row label="Import backup" desc="Drop the .json file anywhere on the page, or use Add.">
          <Btn
            onClick={() => {
              close();
              setUi({ add: {} });
            }}
            icon="upload"
          >
            Import
          </Btn>
        </Row>
        <Row label="Stress test" desc="Add 1,000 generated variants to feel the speed at scale.">
          <Btn
            onClick={() => {
              const { added } = addItems(stressPack(1000), { silent: true, allowDuplicates: false });
              toast(`+${added.length.toLocaleString()} mock components`, "Now try searching. It's still instant.", "xp");
            }}
            icon="dice"
          >
            Add 1,000
          </Btn>
        </Row>
        <Row label="Start over" desc="Delete every component and custom room.">
          <Btn
            danger
            onClick={async () => {
              if (!confirm) return setConfirm(true);
              await wipeAll();
              toast("Everything deleted", undefined, "info");
              close();
            }}
            icon="trash"
          >
            {confirm ? "Click again to confirm" : "Delete all"}
          </Btn>
        </Row>
      </div>
    </Shell>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-fg/5 bg-fg/[0.02] p-4">
      <div className="flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-0.5 text-xs text-ink-400">{desc}</p>
      </div>
      {children}
    </div>
  );
}

function Btn({ children, onClick, icon, danger }: { children: React.ReactNode; onClick: () => void; icon: string; danger?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={"flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-sm " + (danger ? "border-rose-500/30 text-rose-600 hover:bg-rose-500/10" : "border-fg/10 text-ink-200 hover:bg-fg/5")}
    >
      <Icon name={icon} size={14} /> {children}
    </motion.button>
  );
}

function Toggle({ label, desc, on, onChange }: { label: string; desc: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <Row label={label} desc={desc}>
      <button onClick={() => onChange(!on)} className={"flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors " + (on ? "justify-end bg-hot" : "justify-start bg-fg/10")}>
        <motion.span layout transition={{ type: "spring", stiffness: 600, damping: 32 }} className="h-5 w-5 rounded-full bg-paper shadow" />
      </button>
    </Row>
  );
}

export function HelpDialog() {
  const open = useUi((u) => u.help);
  const close = () => setUi({ help: false });
  const keys: [string, string][] = [
    ["⌘K  /", "Search everything"],
    ["type", "Start a search from the map"],
    ["← ↑ → ↓", "Walk the map / move in a room"],
    ["↵", "Enter room / open component"],
    ["Esc", "Back"],
    ["N", "New component"],
    ["C", "Copy code"],
    ["P", "Copy prompt for Claude Code"],
    ["F", "Favorite"],
    ["R", "Replay animation"],
    ["1 2 3", "Preview / Code / Split"],
    ["?", "This help"],
  ];
  return (
    <AnimatePresence>
      {open && (
        <Shell key="help" onClose={close} width={460}>
          <p className="font-display text-xl font-semibold">Keyboard</p>
          <div className="mt-4 grid gap-1.5">
            {keys.map(([k, d], i) => (
              <motion.div key={k} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.025 }} className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-fg/[0.03]">
                <span className="text-sm text-ink-200">{d}</span>
                <kbd>{k}</kbd>
              </motion.div>
            ))}
          </div>
        </Shell>
      )}
    </AnimatePresence>
  );
}
