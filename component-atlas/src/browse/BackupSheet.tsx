import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast, useStore } from "../lib/store";
import { setUi, useUi } from "../lib/ui";
import { useKits } from "../lib/kits";
import { usePrompts } from "../lib/prompts";
import { useAllClips } from "../lib/clips";
import { isMediaItem } from "../lib/media";
import type { Counts } from "../lib/backup";
import { BottomSheet } from "../ui/Sheets";
import { FONT, W_UI } from "../ui/kit";
import { Ico } from "./icons";

// Menu → Backup and restore. One file holds everything; restoring adds only what isn't here yet.

export function BackupHost() {
  const open = useUi((u) => u.backup);
  return <AnimatePresence>{open && <BackupSheet key="backup" onClose={() => setUi({ backup: false })} />}</AnimatePresence>;
}

const size = (b: number) => (b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const plural = (n: number, one: string, many = one + "s") => `${n.toLocaleString()} ${n === 1 ? one : many}`;

function summary(c: Counts) {
  const parts = [
    c.components && plural(c.components, "component"),
    c.warehouses && plural(c.warehouses, "warehouse"),
    c.kits && plural(c.kits, "kit"),
    c.prompts && plural(c.prompts, "prompt"),
    c.clips && plural(c.clips, "clip"),
  ].filter(Boolean);
  return parts.join(" · ");
}

function save(file: File) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}

function BackupSheet({ onClose }: { onClose: () => void }) {
  const items = useStore((s) => s.items);
  const rooms = useStore((s) => s.customRooms.length);
  const kits = useKits().length;
  const prompts = usePrompts().length;
  const clips = useAllClips();
  const files = items.filter(isMediaItem).length + clips.filter((c) => c.file).length;
  const [busy, setBusy] = useState<null | "make" | "restore">(null);
  const [progress, setProgress] = useState(0);
  const [made, setMade] = useState<{ file: File; bytes: number } | null>(null);
  const pickRef = useRef<HTMLInputElement>(null);

  const make = async () => {
    if (busy) return;
    setBusy("make");
    setProgress(0);
    try {
      const { makeBackup } = await import("../lib/backup");
      const out = await makeBackup(setProgress);
      setMade({ file: out.file, bytes: out.bytes });
      save(out.file);
    } catch (e) {
      console.error(e);
      toast("Couldn't make the backup", "Your browser ran out of room for it. Try again after closing other tabs.", "warn");
    } finally {
      setBusy(null);
    }
  };

  const restore = async (file: File | undefined) => {
    if (!file || busy) return;
    setBusy("restore");
    try {
      const { restoreBackup } = await import("../lib/backup");
      const got = await restoreBackup(file);
      const line = summary(got);
      toast(line ? "Backup restored" : "Nothing new in it", line ? `Added ${line}.` : "You already have everything in that backup.", "ok");
      onClose();
    } catch (e) {
      toast("Couldn't restore it", e instanceof Error ? e.message : "That file couldn't be read.", "warn");
    } finally {
      setBusy(null);
      if (pickRef.current) pickRef.current.value = "";
    }
  };

  const canShare = !!made && typeof navigator.canShare === "function" && navigator.canShare({ files: [made.file] });
  const share = async () => {
    try {
      await navigator.share({ files: [made!.file], title: made!.file.name });
    } catch {
      /* closed the share sheet */
    }
  };

  const what = [plural(items.length, "component"), files && plural(files, "video or picture", "videos and pictures"), prompts && plural(prompts, "prompt"), clips.length && plural(clips.length, "clip"), kits && plural(kits, "kit"), rooms && plural(rooms, "warehouse")].filter(Boolean).join(", ");

  const secondary = (label: string, icon: string, run: () => void, disabled?: boolean) => (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={run}
      disabled={disabled}
      style={{ flex: 1, height: 50, borderRadius: 15, border: "none", background: "var(--raised)", color: "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, fontFamily: FONT, fontSize: 16, fontWeight: W_UI, cursor: "pointer", opacity: disabled ? 0.5 : 1 }}
    >
      <Ico name={icon} size={18} color="currentColor" stroke={1.9} />
      {label}
    </motion.button>
  );

  return (
    <BottomSheet
      title="Backup and restore"
      text={`One file with everything: ${what}. Keep it somewhere safe, like Google Drive.`}
      primary={{
        label: busy === "make" ? `Packing… ${Math.round(progress * 100)}%` : made ? "Save it again" : "Make a backup",
        type: "button",
        tone: "dark",
        run: () => (made && !busy ? save(made.file) : void make()),
      }}
      onClose={onClose}
      z={470}
    >
      {made && (
        <div style={{ marginTop: 16, padding: "12px 14px", borderRadius: 15, background: "var(--raised)", display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 34, height: 34, flex: "none", borderRadius: 999, background: "#4cc95e", display: "grid", placeItems: "center" }}>
            <Ico name="check" size={18} color="#fff" stroke={2.6} />
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: W_UI, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{made.file.name}</div>
            <div style={{ fontSize: 13, color: "var(--sub)", marginTop: 1 }}>{size(made.bytes)} · saved to your downloads</div>
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        {canShare && secondary("Share", "external", share)}
        {secondary(busy === "restore" ? "Restoring…" : "Restore", "upload", () => pickRef.current?.click(), !!busy)}
      </div>
      <div style={{ marginTop: 10, textAlign: "center", fontSize: 13, color: "var(--sub)", lineHeight: 1.45 }}>Restore adds what you don't have yet. Nothing you have is changed or removed.</div>
      <input ref={pickRef} type="file" accept=".zip,.json,application/zip,application/json" hidden onChange={(e) => void restore(e.target.files?.[0])} />
    </BottomSheet>
  );
}
