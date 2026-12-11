import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { allRooms, boot, useStore } from "./lib/store";
import { backToMap, getUi, overlayOpen, setUi, useUi } from "./lib/ui";
import { starterPack, stressPack } from "./seed";
import { World } from "./world/World";
import { WorldHud } from "./world/WorldHud";
import { RoomView } from "./components/RoomView";
import { Finder } from "./finder/Finder";
import { LOBBY_ID } from "./rooms";
import { Inspector } from "./components/Inspector";
import { CommandPalette } from "./components/CommandPalette";
import { AddDialog } from "./components/AddDialog";
import { HelpDialog, RoomDialog, SettingsDialog } from "./components/Dialogs";
import { Hud, Toasts } from "./components/Hud";
import { Icon } from "./components/Icon";

// First launch: the hand-made starter pack plus ~1,200 generated variants,
// so the map, the rooms and search all have real weight from minute one.
const firstLaunch = async () => [...(await starterPack()), ...stressPack(1200)];

export default function App() {
  const ready = useStore((s) => s.ready);
  const screen = useUi((u) => u.screen);
  const roomId = useUi((u) => u.roomId);

  useEffect(() => {
    boot(firstLaunch);
  }, []);

  // Global shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setUi((u) => ({ palette: !u.palette, paletteQuery: "" }));
        return;
      }
      if (overlayOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "?") setUi({ help: true });
      else if ((e.key === "n" || e.key === "N") && getUi().screen === "map") {
        e.preventDefault(); // don't let the keystroke land in the editor that opens
        setUi({ add: {} });
      }
      else if (e.key === "m" && getUi().screen === "room") backToMap();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Paste code anywhere → straight into the add dialog.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (overlayOpen()) return;
      if ((e.target as HTMLElement)?.closest("input,textarea,[contenteditable]")) return;
      const text = e.clipboardData?.getData("text") ?? "";
      if (text.length > 40 && /[<>{}]/.test(text)) setUi({ add: { code: text, room: getUi().screen === "room" ? getUi().roomId ?? undefined : undefined } });
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-full w-full overflow-hidden">
        <AnimatePresence mode="wait">{!ready && <Boot key="boot" />}</AnimatePresence>
        {ready && (
          <>
            {/* The 3D world stays mounted (paused) while you're inside a room, so you come back out at the same door. */}
            <World active={screen === "map"} />
            {screen === "map" && <WorldHud />}
            <AnimatePresence>
              {screen === "room" && (
                <motion.div key="room-shell" className="absolute inset-0 z-20 bg-ink-950" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <RoomShell key={"room-" + roomId} />
                </motion.div>
              )}
            </AnimatePresence>
            <Hud />
          </>
        )}
        <Inspector />
        <CommandPalette />
        <AddDialog />
        <RoomDialog />
        <SettingsDialog />
        <HelpDialog />
        <DropZone />
        <Toasts />
      </div>
    </MotionConfig>
  );
}

function Boot() {
  return (
    <motion.div className="absolute inset-0 z-50 grid place-items-center bg-ink-950" exit={{ opacity: 0, transition: { duration: 0.4 } }}>
      <div className="flex flex-col items-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2.4, ease: "linear" }}
          className="grid h-16 w-16 place-items-center rounded-2xl bg-fg shadow-[0_0_60px_-5px] shadow-hot"
        >
          <svg viewBox="0 0 24 24" className="h-8 w-8 fill-hot">
            <path d="M12 2 4 20l8-4 8 4z" />
          </svg>
        </motion.div>
        <p className="mt-6 font-display text-sm uppercase tracking-[0.3em] text-ink-300">Loading the world</p>
      </div>
    </motion.div>
  );
}

function DropZone() {
  const [over, setOver] = useState(false);
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes("Files");
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth++;
      setOver(true);
    };
    const leave = () => {
      depth = Math.max(0, depth - 1);
      if (!depth) setOver(false);
    };
    const overFn = (e: DragEvent) => hasFiles(e) && e.preventDefault();
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setOver(false);
      const files = [...(e.dataTransfer?.files ?? [])];
      if (files.length) setUi({ add: { files } });
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", overFn);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", overFn);
      window.removeEventListener("drop", drop);
    };
  }, []);
  return (
    <AnimatePresence>
      {over && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pointer-events-none fixed inset-0 z-[70] grid place-items-center bg-paper/70 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="flex flex-col items-center rounded-[32px] border-2 border-dashed border-hot/60 px-16 py-12 text-center">
            <motion.span animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.2 }} className="text-hot">
              <Icon name="upload" size={44} />
            </motion.span>
            <p className="mt-4 font-display text-2xl font-semibold">Drop to store</p>
            <p className="mt-1 text-sm text-hot">.jsx · .tsx · .html · or a backup .json. Each file is sorted into a room automatically.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Inside a warehouse: the monitor hall by default, the plain grid one key away (G). */
// localStorage can throw inside sandboxed frames; a remembered view is only a nicety
const ls = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore */
    }
  },
};

function RoomShell() {
  const roomId = useUi((u) => u.roomId) ?? LOBBY_ID;
  const items = useStore((s) => s.items);
  const customRooms = useStore((s) => s.customRooms);
  const room = useMemo(() => allRooms().map.get(roomId), [roomId, customRooms]); // eslint-disable-line react-hooks/exhaustive-deps
  const inRoom = useMemo(() => items.filter((i) => i.room === roomId), [items, roomId]);
  const [list, setList] = useState(() => ls.get("atlas.view") === "list");
  const set = (v: boolean) => {
    ls.set("atlas.view", v ? "list" : "shelves");
    setList(v);
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== "l" || overlayOpen() || e.metaKey || e.ctrlKey || (e.target as HTMLElement)?.closest("input,textarea")) return;
      setList((v) => {
        ls.set("atlas.view", v ? "shelves" : "list");
        return !v;
      });
    };
    const flip = () => set(!list);
    window.addEventListener("keydown", on);
    window.addEventListener("atlas:view", flip);
    return () => {
      window.removeEventListener("keydown", on);
      window.removeEventListener("atlas:view", flip);
    };
  }); // eslint-disable-line react-hooks/exhaustive-deps
  // the lobby holds everything: too many for shelves, so it stays a searchable list
  if (roomId === LOBBY_ID || !room || !inRoom.length || list) {
    return (
      <>
        <RoomView />
        {roomId !== LOBBY_ID && inRoom.length > 0 && (
          <button onClick={() => set(false)} className="fixed bottom-6 left-1/2 z-30 h-11 -translate-x-1/2 rounded-full bg-black px-6 text-sm font-semibold text-white" title="L">
            Shelves
          </button>
        )}
      </>
    );
  }
  return <Finder key={roomId} items={inRoom} roomName={room.name} />;
}
