import { useEffect } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { addItems, boot, toast, useStore } from "./lib/store";
import { getUi, openAdd, openSearch, overlayOpen, setUi } from "./lib/ui";
import { starterPack, stressPack } from "./seed";
import { Browse } from "./browse/Browse";
import { Detail } from "./browse/Detail";
import { InsightsSheet, MenuSheet } from "./browse/Menu";
import { Search } from "./ui/Search";
import { Sheets } from "./ui/Sheets";
import { Toasts } from "./ui/Toasts";
import { FONT, W_UI } from "./ui/kit";
import { useLite } from "./lib/perf";

// First launch: the hand-made starter pack plus ~1,200 generated variants,
// so the shelves and search have real weight from minute one.
const firstLaunch = async () => [...(await starterPack()), ...stressPack(1200)];

export default function App() {
  const lite = useLite();
  // the shelves wait for the first-launch starter pack, so they build once, full
  const ready = useStore((s) => s.ready && (s.seeded || s.items.length > 0));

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
      if (overlayOpen() || (e.target as HTMLElement)?.closest?.("input,textarea,[contenteditable]")) return;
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
    <MotionConfig reducedMotion={lite ? "always" : "user"}>
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", background: "var(--bg)", fontFamily: FONT }}>
        <AnimatePresence>{!ready && <Boot key="boot" />}</AnimatePresence>
        {ready && (
          <>
            <Browse />
            <Search />
            <Detail />
            <MenuSheet />
            <InsightsSheet />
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
    <motion.div exit={{ opacity: 0, transition: { duration: 0.3 } }} style={{ position: "absolute", inset: 0, zIndex: 500, display: "grid", placeItems: "center", background: "var(--bg)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 54, padding: "0 24px 0 20px", borderRadius: 999, background: "var(--raised)", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
        <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }} style={{ width: 20, height: 20, borderRadius: 999, border: "2.5px solid var(--border)", borderTopColor: "var(--ink)" }} />
        <span style={{ fontSize: 16, fontWeight: W_UI, color: "var(--ink)" }}>Opening your warehouses</span>
      </div>
    </motion.div>
  );
}
