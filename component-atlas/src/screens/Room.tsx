import { useMemo } from "react";
import { Finder, type Collection } from "../finder/Finder";
import { rigState, type Card } from "../finder/state";
import {
  allRooms,
  deleteItems,
  markOpened,
  restoreItems,
  toast,
  toggleFavorite,
  useStore,
} from "../lib/store";
import { goHome, openAdd, setUi } from "../lib/ui";
import { ADD_ID, addCard } from "./cards";
import { copyCode, copyForClaude } from "../lib/actions";
import { B, FONT, Tip } from "../ui/kit";
import { motion } from "framer-motion";
import { J } from "../ui/icons";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Inside one warehouse: its components on the shelf, newest first. */
export function Room({
  roomId,
  focusId,
}: {
  roomId: string;
  focusId: string | null;
}) {
  const all = useStore((s) => s.items);
  const custom = useStore((s) => s.customRooms);
  const room = useMemo(() => allRooms().map.get(roomId), [roomId, custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const items = useMemo(
    () => all.filter((i) => i.room === roomId),
    [all, roomId],
  );

  const collections = useMemo<Collection[]>(() => {
    const sorted = [...items].sort((a, b) => b.createdAt - a.createdAt);
    const out: Collection[] = [
      {
        id: "all",
        label: room?.name ?? "Unsorted",
        items: [...sorted, addCard(room?.viewport ?? "desktop")],
      },
    ];
    if (sorted.length > 16)
      out.push({ id: "new", label: "Newest", items: sorted.slice(0, 16) });
    const fav = sorted.filter((i) => i.favorite);
    if (fav.length) out.push({ id: "fav", label: "Saved", items: fav });
    const used = [...items]
      .filter((i) => i.uses > 0)
      .sort((a, b) => b.uses - a.uses);
    if (out.length < 3 && used.length >= 3)
      out.push({ id: "used", label: "Most used", items: used });
    const vps = new Set(items.map((i) => i.viewport));
    if (out.length < 3 && vps.size > 1)
      for (const v of ["mobile", "desktop"] as const) {
        const list = sorted.filter((i) => i.viewport === v);
        if (list.length && out.length < 3)
          out.push({ id: v, label: cap(v), items: list });
      }
    return out.slice(0, 3);
  }, [items, room]);

  const remove = (c: Card) => {
    rigState.activeId = null;
    const gone = deleteItems([c.id]);
    toast(`${c.name} deleted`, undefined, "warn", {
      label: "Undo",
      run: () => restoreItems(gone),
    });
  };

  if (items.length === 0) return <EmptyRoom name={room?.name ?? "This warehouse"} onAdd={() => openAdd(roomId)} />;

  return (
    <Finder
      key={roomId}
      collections={collections}
      focusId={focusId}
      onBack={goHome}
      hint={
        items.length > 0
          ? {
              key: "room",
              node: (
                <Tip icon="card">
                  Tap a component to <B>play it live</B>,
                  <br />
                  then <B>copy its code</B> in one tap.
                </Tip>
              ),
            }
          : undefined
      }
      actionFor={(c) =>
        c.id === ADD_ID
          ? { label: "Add component", run: () => openAdd(roomId) }
          : { label: "Copy code", run: () => copyCode(c) }
      }
      onEnter={(c) => (c.id === ADD_ID ? openAdd(roomId) : copyCode(c))}
      onPick={(c) => setUi({ fullId: c.id })}
      onFocus={(c) => c.id !== ADD_ID && markOpened(c.id)}
      menuFor={(c) =>
        c.id === ADD_ID
          ? []
          : [
              {
                label: "Copy for Claude",
                icon: "claude",
                run: () => copyForClaude(c),
              },
              {
                label: c.favorite ? "Unsave" : "Save",
                icon: "star",
                run: () => toggleFavorite(c.id),
              },
              {
                label: "Full screen",
                icon: "expand",
                run: () => setUi({ fullId: c.id }),
              },
              {
                label: "Delete",
                icon: "trash",
                danger: true,
                run: () => remove(c),
              },
            ]
      }
    />
  );
}

/** A new warehouse: one card, one obvious thing to do. */
function EmptyRoom({ name, onAdd }: { name: string; onAdd: () => void }) {
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 20, background: "#f0f0f0", fontFamily: FONT }}>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        style={{ width: "min(440px, 100%)", padding: "34px 24px 24px", borderRadius: 36, background: "#353535", color: "#fff", textAlign: "center", boxShadow: "0 30px 70px rgba(0,0,0,0.18)" }}
      >
        <span style={{ width: 64, height: 64, borderRadius: 999, background: "#454547", display: "inline-grid", placeItems: "center" }}>
          <J name="cube" size={32} />
        </span>
        <h2 style={{ margin: "16px 0 0", fontSize: 24, fontWeight: 700 }}>{name} is empty</h2>
        <p style={{ margin: "12px 0 0", fontSize: 17, lineHeight: 1.45, color: "#aeaeae" }}>Add your first component and it will appear here.</p>
        <motion.button
          onClick={onAdd}
          whileTap={{ scale: 0.97 }}
          style={{ marginTop: 24, width: "100%", height: 60, borderRadius: 999, border: "none", background: "#fff", color: "#111", fontSize: 19, fontWeight: 600, fontFamily: FONT, cursor: "pointer" }}
        >
          Add a component
        </motion.button>
      </motion.div>
    </div>
  );
}
