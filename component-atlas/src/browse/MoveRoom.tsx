import { AnimatePresence, motion } from "framer-motion";
import { allRooms, moveItems, toast, useStore } from "../lib/store";
import { setUi, startBuild, useUi } from "../lib/ui";
import { BottomSheet } from "../ui/Sheets";
import { FONT, W_UI } from "../ui/kit";
import { RI } from "../ui/reicon";
import { Ico } from "./icons";
import { DISTRICTS, LOBBY_ID } from "../rooms";
import type { Room } from "../types";

// Move a component to another warehouse: every warehouse in one list, grouped like the directory.
export function RoomMoveHost() {
  const ids = useUi((u) => u.roomMove);
  return <AnimatePresence>{ids && <RoomMoveSheet key={ids.join()} ids={ids} onClose={() => setUi({ roomMove: null })} />}</AnimatePresence>;
}

function RoomMoveSheet({ ids, onClose }: { ids: string[]; onClose: () => void }) {
  const items = useStore((s) => s.items);
  useStore((s) => s.customRooms);
  const moving = items.filter((i) => ids.includes(i.id));
  if (!moving.length) return null;
  const here = moving.length === 1 ? moving[0].room : null;
  const { all } = allRooms();
  const count = (id: string) => items.filter((i) => i.room === id).length;
  const to = (r: Room | { id: string; name: string }) => {
    onClose();
    if (r.id === here) return;
    const undo = moveItems(ids, r.id);
    toast(`Moved to ${r.name}`, moving.length === 1 ? moving[0].name : `${moving.length} components`, "ok", { label: "Undo", run: undo });
  };
  const row = (r: { id: string; name: string }) => {
    const on = r.id === here;
    const n = count(r.id);
    return (
      <motion.button
        key={r.id}
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={() => to(r)}
        aria-pressed={on}
        style={{ width: "100%", minHeight: 54, padding: "6px 14px 6px 8px", borderRadius: 16, border: "none", background: on ? "var(--raised)" : "none", color: "var(--ink)", display: "flex", alignItems: "center", gap: 12, fontFamily: FONT, textAlign: "left", cursor: "pointer" }}
      >
        <span style={{ width: 38, height: 38, flex: "none", borderRadius: 12, background: "var(--raised)", display: "grid", placeItems: "center" }}>
          <RI name="folder" size={19} />
        </span>
        <span style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</span>
        <span style={{ fontSize: 13, color: "var(--faint)" }}>{n}</span>
        {on && <Ico name="check" size={18} color="#4cc95e" stroke={2.4} />}
      </motion.button>
    );
  };
  const groups = DISTRICTS.map((d) => ({ d, rooms: all.filter((r) => r.district === d.id) })).filter((g) => g.rooms.length);
  return (
    <BottomSheet
      title="Move to warehouse"
      text={moving.length === 1 ? moving[0].name : `${moving.length} components`}
      primary={{ label: "New warehouse", tone: "dark", type: "button", run: () => (onClose(), startBuild()) }}
      onClose={onClose}
      z={470}
    >
      <div style={{ maxHeight: "min(48dvh, 420px)", overflowY: "auto", margin: "14px -8px 0", padding: "0 4px" }}>
        {groups.map(({ d, rooms }) => (
          <div key={d.id} style={{ marginBottom: 10 }}>
            <div style={{ margin: "8px 10px 4px", fontSize: 13, color: "var(--sub)" }}>{d.id === "custom" ? "Your warehouses" : d.name}</div>
            {rooms.map(row)}
          </div>
        ))}
        <div style={{ marginBottom: 6 }}>{row({ id: LOBBY_ID, name: "Unsorted" })}</div>
      </div>
    </BottomSheet>
  );
}
