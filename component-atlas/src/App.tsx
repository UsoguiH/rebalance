import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { addItems, toast } from "./lib/store";
import { getUi, openAdd, openClipSheet, openSearch, overlayOpen, setUi } from "./lib/ui";
import { Browse } from "./browse/Browse";
import { Detail } from "./browse/Detail";
import { InsightsSheet, MenuSheet } from "./browse/Menu";
import { RoomMoveHost } from "./browse/MoveRoom";
import { BuildHost } from "./browse/BuildSheet";
import { BackupHost } from "./browse/BackupSheet";
import { Search } from "./ui/Search";
import { Sheets } from "./ui/Sheets";
import { KitSheets } from "./browse/Kits";
import { PromptSheets } from "./browse/Prompts";
import { ClipSheets } from "./browse/Clips";
import { Toasts } from "./ui/Toasts";
import { FONT } from "./ui/kit";
import { useLite } from "./lib/perf";
import { isImage, isLogoRoom, logoRoomId, readLogos } from "./lib/logos";
import { isVideoFile, readVideo } from "./lib/media";
import { addVideos } from "./lib/actions";

/** Videos dropped or pasted on the page: kept as screens, in the warehouse you're in (or Onboarding). */
async function dropVideos(files: File[]) {
  const here = getUi();
  const room = here.screen === "room" && here.roomId && !isLogoRoom(here.roomId) ? here.roomId : "onboarding";
  const picked = (await Promise.all(files.map(readVideo))).filter((v) => !!v);
  if (!picked.length) return toast("Can't play that video", "Try an .mp4, .mov or .webm under 300 MB.", "warn");
  const { added } = await addVideos(picked, room);
  toast(added.length === 1 ? `${added[0].name} added` : `${added.length} videos added`, undefined, "ok");
}

/** Pictures dropped or pasted on the page become logos, in the logo warehouse you're in (or the first one). */
async function addLogos(files: File[]) {
  const here = getUi();
  const room = here.screen === "room" && isLogoRoom(here.roomId) ? here.roomId! : logoRoomId();
  if (!room) return toast("No logo warehouse", "Make one first, then add your logos.", "warn");
  const { logos, skipped } = await readLogos(files);
  if (!logos.length) return toast("Nothing to add", skipped ? "Only pictures can be logos: PNG, JPG, SVG or WebP." : undefined, "warn");
  const { added, duplicates } = addItems(logos.map((l) => ({ files: l.files, kind: "html" as const, name: l.name, room, viewport: "square" as const, layout: "center" as const, tags: [l.format] })));
  toast(added.length ? (added.length === 1 ? `${added[0].name} added to logos` : `${added.length} logos added`) : "Already saved", duplicates && added.length ? `${duplicates} were already saved` : undefined, added.length ? "ok" : "warn");
}


/** The event comes from a text field, including one inside a Material field's shadow root. */
const typing = (e: Event) =>
  e.composedPath().some((n) => n instanceof HTMLElement && (n.matches("input,textarea,select,[contenteditable]") || n.tagName === "MD-OUTLINED-TEXT-FIELD"));

export default function App() {
  const lite = useLite();
  // main.tsx draws the app only once the library is read, so there is no loading state here

  // ⌘K or / searches, N adds
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setUi((u) => ({ search: !u.search }));
        return;
      }
      if (overlayOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
      if (typing(e)) return;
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
      if (overlayOpen() || typing(e)) return;
      const vids = [...(e.clipboardData?.files ?? [])].filter(isVideoFile);
      if (vids.length) {
        e.preventDefault();
        dropVideos(vids);
        return;
      }
      // a picture is a logo
      const pics = [...(e.clipboardData?.files ?? [])].filter(isImage);
      if (pics.length) {
        e.preventDefault();
        addLogos(pics);
        return;
      }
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
      const all = [...(e.dataTransfer?.files ?? [])];
      // a sheet that took the drop itself, or one that is open: nothing more to do here
      if (!all.length || e.defaultPrevented || overlayOpen()) return;
      e.preventDefault();
      // on Sounds or Motion, a dropped file is a new sound or motion clip
      if (getUi().screen === "clips") return openClipSheet({ kind: getUi().clipKind, file: all[0] });
      const vids = all.filter(isVideoFile);
      if (vids.length) {
        dropVideos(vids);
        return;
      }
      const here = getUi();
      if (all.some((f) => isImage(f) && !/\.svg$/i.test(f.name)) || (here.screen === "room" && isLogoRoom(here.roomId))) {
        addLogos(all.filter(isImage));
        return;
      }
      const files = all;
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
      <div className="atlas-app" style={{ position: "fixed", inset: 0, overflow: "hidden", background: "var(--bg)", fontFamily: FONT }}>
        <Browse />
        <Search />
        <Detail />
        <MenuSheet />
        <InsightsSheet />
        <RoomMoveHost />
        <BuildHost />
        <BackupHost />
        <Sheets />
        <KitSheets />
        <PromptSheets />
        <ClipSheets />
        <Toasts />
      </div>
    </MotionConfig>
  );
}
