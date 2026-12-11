import { useEffect } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { addItems, boot, toast, useStore } from "./lib/store";
import { getUi, openAdd, openSearch, overlayOpen, setUi, useUi } from "./lib/ui";
import { starterPack, stressPack } from "./seed";
import { Home } from "./screens/Home";
import { Room } from "./screens/Room";
import { Nav } from "./ui/Nav";
import { Search } from "./ui/Search";
import { Sheets } from "./ui/Sheets";
import { FullView } from "./ui/FullView";
import { Toasts } from "./ui/Toasts";
import { stageUp, SwitchFx, UP } from "./ui/Switcher";
import { FONT, stageInset, useWide } from "./ui/kit";

// First launch: the hand-made starter pack plus ~1,200 generated variants,
// so the shelves and search have real weight from minute one.
const firstLaunch = async () => [...(await starterPack()), ...stressPack(1200)];

export default function App() {
  // the shelves wait for the first-launch starter pack, so they build once, full
  const ready = useStore((s) => s.ready && (s.seeded || s.items.length > 0));
  const screen = useUi((u) => u.screen);
  const view = useUi((u) => u.view);
  const roomId = useUi((u) => u.roomId);
  const focusId = useUi((u) => u.focusId);
  const switching = useUi((u) => u.switching);
  const inset = stageInset(useWide());

  useEffect(() => {
    boot(firstLaunch);
  }, []);

  // ⌘K or / searches, N adds
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setUi((u) => ({ search: !u.search }));
        return;
      }
      if (overlayOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest("input,textarea,select,[contenteditable]")) return;
      if (e.key === "/") {
        e.preventDefault();
        openSearch();
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        const u = getUi();
        openAdd(u.screen === "room" ? (u.roomId ?? undefined) : undefined);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // paste code anywhere: straight into the add form
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (overlayOpen() || (e.target as HTMLElement)?.closest("input,textarea,[contenteditable]")) return;
      const text = e.clipboardData?.getData("text") ?? "";
      if (text.length > 40 && /[<>{}]/.test(text)) {
        const u = getUi();
        openAdd(u.screen === "room" ? (u.roomId ?? undefined) : undefined, text);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  // drop files: each one becomes a component
  useEffect(() => {
    const over = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes("Files") && e.preventDefault();
    const drop = async (e: DragEvent) => {
      const files = [...(e.dataTransfer?.files ?? [])];
      if (!files.length) return;
      e.preventDefault();
      const u = getUi();
      const room = u.screen === "room" ? (u.roomId ?? undefined) : undefined;
      const parts = await Promise.all(files.map(async (f) => ({ code: await f.text(), name: f.name.replace(/\.\w+$/, ""), room })));
      const { added, duplicates } = addItems(parts);
      toast(added.length ? `${added.length} component${added.length > 1 ? "s" : ""} added` : duplicates ? "Already stored" : "Nothing to add", undefined, added.length ? "ok" : "warn");
    };
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", background: view === "slider" ? "#ffffff" : "#f0f0f0", transition: "background .4s ease", fontFamily: FONT }}>
        <AnimatePresence>{!ready && <Boot key="boot" />}</AnimatePresence>
        {ready && (
          <>
            <motion.div
              style={{ position: "absolute", left: inset.left, right: 0, bottom: 0, top: inset.top, transformOrigin: "50% 55%" }}
              animate={switching ? stageUp : { scale: 1, y: 0, filter: "grayscale(0) blur(0px)" }}
              transition={switching ? { duration: UP.duration, times: UP.times, ease: "circOut" } : { duration: 0 }}
            >
              <AnimatePresence mode="wait">
                {screen === "home" ? (
                  <motion.div key="home" style={{ position: "absolute", inset: 0 }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.08, filter: "blur(6px)" }} transition={{ duration: 0.32, ease: [0.3, 0, 0.2, 1] }}>
                    <Home />
                  </motion.div>
                ) : (
                  <motion.div key={"room-" + roomId} style={{ position: "absolute", inset: 0 }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }} transition={{ duration: 0.32, ease: [0.3, 0, 0.2, 1] }}>
                    <Room roomId={roomId!} focusId={focusId} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
            <Nav />
            <SwitchFx />
            <Search />
            <FullView />
            <Sheets />
            <Toasts />
          </>
        )}
      </div>
    </MotionConfig>
  );
}

function Boot() {
  return (
    <motion.div exit={{ opacity: 0, transition: { duration: 0.3 } }} style={{ position: "absolute", inset: 0, zIndex: 500, display: "grid", placeItems: "center", background: "#f0f0f0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 54, padding: "0 24px 0 20px", borderRadius: 999, background: "#f2f2f3", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
        <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }} style={{ width: 20, height: 20, borderRadius: 999, border: "2.5px solid #d1d1d6", borderTopColor: "#111" }} />
        <span style={{ fontSize: 16, fontWeight: 600, color: "#111" }}>Opening your warehouses</span>
      </div>
    </motion.div>
  );
}
