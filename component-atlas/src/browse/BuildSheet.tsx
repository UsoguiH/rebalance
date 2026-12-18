import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast, useStore } from "../lib/store";
import { setUi, useUi } from "../lib/ui";
import { claudePrompt, writeClipboard } from "../lib/actions";
import { getSource } from "../lib/source";
import { cropOf, getMedia, imageIdOf, isImageItem, isMediaItem, videoIdOf } from "../lib/media";
import { fileKey, useClip } from "../lib/clips";
import { stillFile, videoFile, type VideoRef } from "../lib/frames";
import { clonePrompt, type CloneTarget } from "../lib/clonePrompt";
import { BottomSheet } from "../ui/Sheets";
import { FONT, W_UI } from "../ui/kit";
import { RI } from "../ui/reicon";

// "Build this with Claude": the words, and what to show Claude, ready in one place.
// Code: the code itself with how to rebuild it. A picture: the picture and a prompt to clone it exactly.
// A video: the file itself, and a prompt that has Claude Code or Codex take it apart frame by frame with ffmpeg.

export function BuildHost() {
  const b = useUi((u) => u.build);
  return <AnimatePresence>{b && <BuildSheet key={(b.item ?? "") + (b.clip ?? "")} item={b.item} clip={b.clip} onClose={() => setUi({ build: null })} />}</AnimatePresence>;
}

const TKEY = "atlas.cloneTarget";
const savedTarget = (): CloneTarget => {
  try {
    return localStorage.getItem(TKEY) === "react" ? "react" : "html";
  } catch {
    return "html";
  }
};

function saveFile(file: File) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 8000);
}

type Ready = { file: File; url: string; what: "picture" | "video"; w: number; h: number; video?: VideoRef };

function BuildSheet({ item: itemId, clip: clipId, onClose }: { item?: string; clip?: string; onClose: () => void }) {
  const item = useStore((s) => s.items.find((i) => i.id === itemId));
  const clip = useClip(clipId ?? null);
  const name = item?.name ?? clip?.title ?? "Screen";
  const media = clip ? !!clip.file : item ? isMediaItem(item) : false;
  const [target, setTarget] = useState<CloneTarget>(savedTarget);
  const [ready, setReady] = useState<Ready | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [codePrompt, setCodePrompt] = useState<string | null>(null);
  const [show, setShow] = useState(false);

  // get what Claude will look at (or, for code, the prompt with the code)
  useEffect(() => {
    let live = true;
    let url = "";
    (async () => {
      try {
        if (item && !isMediaItem(item)) {
          const p = await claudePrompt(item);
          if (live) setCodePrompt(p);
          return;
        }
        let blob: Blob | null = null;
        let crop: { x: number; y: number; w: number; h: number } | null = null;
        let picture = false;
        if (clip) {
          if (!clip.file) throw new Error("This motion is only a link. Add its video to clone it.");
          blob = await getMedia(fileKey(clip.id));
          crop = clip.crop ?? null;
        } else if (item) {
          const code = (await getSource(item.id)).files[0]?.code ?? "";
          picture = isImageItem(item);
          const id = picture ? imageIdOf(code) : videoIdOf(code);
          blob = id ? await getMedia(id) : null;
          crop = cropOf(code);
        }
        if (!blob) throw new Error(`This ${picture ? "picture" : "video"} isn't on this device any more.`);
        if (picture) {
          const s = await stillFile(blob, name, crop);
          url = URL.createObjectURL(s.file);
          if (live) setReady({ file: s.file, url, what: "picture", w: s.w, h: s.h });
        } else {
          const v = await videoFile(blob, name, crop);
          url = URL.createObjectURL(v.file);
          if (live) setReady({ file: v.file, url, what: "video", w: v.w, h: v.h, video: v });
        }
      } catch (e) {
        if (live) setErr(e instanceof Error ? e.message : "Couldn't get it ready.");
      }
    })();
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [item?.id, clip?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const prompt = useMemo(() => {
    if (codePrompt) return codePrompt;
    if (!ready) return "";
    return clonePrompt({
      what: ready.what,
      name,
      file: ready.file.name,
      w: ready.w,
      h: ready.h,
      target,
      seconds: ready.video?.seconds,
      full: ready.video?.full,
      crop: ready.video?.crop,
      notes: item?.notes || undefined,
      link: item?.link ?? clip?.link,
    });
  }, [codePrompt, ready, target, name, item?.notes, item?.link, clip?.link]);

  const pick = (t: CloneTarget) => {
    setTarget(t);
    try {
      localStorage.setItem(TKEY, t);
    } catch {
      /* this visit only */
    }
  };
  const copy = async () => {
    if (!prompt) return;
    if (await writeClipboard(prompt)) toast("Prompt copied", media ? `Now attach the ${ready?.what ?? "file"} in Claude and paste it` : "Paste it into Claude", "ok");
    else toast("Copy failed", "Your browser blocked the clipboard.", "warn");
  };
  const canShare = !!ready && typeof navigator.canShare === "function" && navigator.canShare({ files: [ready.file] });
  const share = async () => {
    if (!ready) return;
    try {
      await navigator.share({ files: [ready.file], text: prompt, title: name });
    } catch {
      /* closed the share sheet */
    }
  };

  const btn = (label: string, icon: string, run: () => void, dark?: boolean) => (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      onClick={run}
      style={{ flex: 1, height: 48, borderRadius: 14, border: "none", background: dark ? "var(--inv)" : "var(--raised)", color: dark ? "var(--on-inv)" : "var(--ink)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontFamily: FONT, fontSize: 15, fontWeight: W_UI, cursor: "pointer" }}
    >
      <RI name={icon} size={18} />
      {label}
    </motion.button>
  );
  const chip = (t: CloneTarget, label: string) => (
    <button
      type="button"
      key={t}
      onClick={() => pick(t)}
      aria-pressed={target === t}
      style={{ flex: 1, height: 38, borderRadius: 12, border: "none", background: target === t ? "var(--thumb)" : "none", boxShadow: target === t ? "0 1px 3px rgba(0,0,0,0.12)" : "none", color: target === t ? "var(--ink)" : "var(--sub)", fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer" }}
    >
      {label}
    </button>
  );
  const thing = ready?.what ?? "picture";

  return (
    <BottomSheet
      title="Build with Claude"
      text={media ? `Give Claude the ${ready?.what ?? "file"} and this prompt: it studies it ${ready?.what === "video" ? "frame by frame" : "pixel by pixel"} and clones it exactly.` : "The code and how to rebuild it exactly, ready to paste into Claude."}
      primary={{ label: prompt ? "Copy prompt" : err ? "Close" : "Getting it ready…", type: "button", tone: "dark", run: err ? onClose : copy }}
      onClose={onClose}
      z={520}
    >
      {err && <div style={{ marginTop: 16, textAlign: "center", color: "#d93025", fontSize: 15 }}>{err}</div>}
      {media && !err && (
        <>
          <div style={{ marginTop: 18, display: "flex", justifyContent: "center", minHeight: 150 }}>
            {ready?.what === "video" ? (
              <video src={ready.url} muted loop autoPlay playsInline aria-label="The video Claude will study" style={{ display: "block", maxWidth: "100%", maxHeight: 220, borderRadius: 14, background: "#000", objectFit: "contain" }} />
            ) : ready ? (
              <img src={ready.url} alt="The picture Claude will study" style={{ display: "block", maxWidth: "100%", maxHeight: 220, borderRadius: 14, background: "#000", objectFit: "contain" }} />
            ) : (
              <div className="atlas-shimmer" style={{ width: 150, height: 150, borderRadius: 14, background: "var(--placeholder)", display: "grid", placeItems: "center", color: "var(--sub)", fontSize: 13 }}>
                Getting it…
              </div>
            )}
          </div>
          {ready?.video && (
            <div style={{ marginTop: 8, textAlign: "center", fontSize: 13, color: "var(--sub)" }}>
              {ready.video.seconds.toFixed(1)} s · {ready.w}×{ready.h}
              {ready.video.crop ? " · cropped part only" : ""}
            </div>
          )}
          <div style={{ margin: "18px 4px 8px", fontSize: 14, fontWeight: W_UI, color: "var(--sub)" }}>Build it as</div>
          <div style={{ display: "flex", padding: 3, borderRadius: 15, background: "var(--raised)" }}>
            {chip("html", "One HTML file")}
            {chip("react", "React + Tailwind")}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            {ready && btn(`Save ${thing}`, "download", () => saveFile(ready.file))}
            {canShare && btn("Share", "link", share)}
          </div>
          <ol style={{ margin: "14px 0 0", padding: "0 4px 0 22px", fontSize: 14, lineHeight: 1.6, color: "var(--sub)" }}>
            <li>Save the {thing}{canShare ? " (or Share it straight to Claude)" : ""}.</li>
            <li>Copy the prompt.</li>
            <li>{thing === "video" ? "In Claude Code or Codex (they can run ffmpeg), attach the video and paste." : "In a new Claude chat (or Claude Code, Codex), attach the picture and paste."}</li>
          </ol>
        </>
      )}
      {prompt && (
        <>
          <button type="button" onClick={() => setShow(!show)} style={{ display: "block", margin: "12px auto 0", border: "none", background: "none", color: "var(--sub)", fontFamily: FONT, fontSize: 14, textDecoration: "underline", cursor: "pointer" }}>
            {show ? "Hide the prompt" : "See the prompt"}
          </button>
          {show && <pre style={{ margin: "10px 0 0", maxHeight: 220, overflow: "auto", padding: "12px 14px", borderRadius: 14, background: "var(--raised)", fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "ui-monospace, Menlo, monospace" }}>{prompt}</pre>}
        </>
      )}
    </BottomSheet>
  );
}
