import { memo, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "../lib/store";
import { goHome, openClipSheet, setUi, useUi, viewClip } from "../lib/ui";
import { writeClipboard } from "../lib/actions";
import {
  cleanLink,
  deleteClip,
  downloadClip,
  fileKey,
  hostOf,
  isAudioFile,
  isVideoFile,
  posterKey,
  prettyName,
  readSound,
  restoreClip,
  saveClip,
  seekSound,
  setClipCrop,
  stopSound,
  timeOf,
  toggleSound,
  useAllClips,
  useClip,
  useMediaUrl,
  usePlayer,
  type Clip,
  type ClipKind,
  type Crop,
  type PickedSound,
} from "../lib/clips";
import { CropEditor, Framed } from "./Crop";
import { BottomSheet } from "../ui/Sheets";
import { MdField } from "../ui/MdField";
import { DarkMenu, FONT, Glyph, menuSpot, useHold, W_UI, type MenuItem } from "../ui/kit";
import { Ico } from "./icons";
import { RI } from "../ui/reicon";
import { BackRow } from "./Prompts";
import { gridCols, useDense } from "../lib/layout";
import { PerRow } from "../ui/PerRow";

// Sounds and Motion: what your apps need that isn't a screen.
// Motion is a wall of videos that play by themselves as they come into view (only those, so a slow
// phone stays smooth); open one to watch it slowed down, frame by frame, and jump to the post you
// saw it in. Sounds are a list you play with one tap, each drawn as its own waveform.
// All in the app's greys; the video player is black, like a video player.

const C = { ink: "var(--ink)", sub: "var(--sub)", faint: "var(--faint)", tile: "var(--raised)", green: "#4cc95e" };
const ON_CARD = "var(--surface)";
const LABEL: Record<ClipKind, { title: string; one: string; blurb: string; empty: string }> = {
  motion: { title: "Motion", one: "motion", blurb: "Animations worth stealing: the video, and the post you saw it in.", empty: "Add a screen recording of an animation you liked, or just the link to it." },
  sound: { title: "Sounds", one: "sound", blurb: "Taps, swooshes and chimes for your apps. Tap one to hear it.", empty: "Add the little sounds that make an app feel alive: a tap, a success, a swoosh." },
};

function openLink(link: string) {
  window.open(link, "_blank", "noopener,noreferrer");
}

/** Shows only while it's on screen (or near it): what plays, and what's loaded at all. */
function useSeen<T extends HTMLElement>(margin: string, threshold = 0) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting && e.intersectionRatio >= threshold), { rootMargin: margin, threshold: [0, threshold] });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, threshold]);
  return [ref, seen] as const;
}

// ---------- the page ----------

export function ClipsPage({ wide }: { wide: boolean }) {
  const dense = useDense();
  const kind = useUi((u) => u.clipKind);
  const every = useAllClips();
  const all = useMemo(() => every.filter((c) => c.kind === kind).sort((a, b) => b.createdAt - a.createdAt), [every, kind]);
  const [held, setHeld] = useState<{ c: Clip; x: number; y: number } | null>(null);
  const L = LABEL[kind];
  const onHold = (c: Clip, x: number, y: number) => setHeld({ c, x, y });
  return (
    <div>
      <div style={{ padding: "24px 0 22px" }}>
        <BackRow label="Your library" onBack={() => goHome()} />
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 16 }}>
          <h1 className="type-hero" style={{ margin: 0, flex: 1 }}>{L.title}</h1>
          {kind === "motion" && <PerRow />}
        </div>
        <div style={{ marginTop: 8, fontSize: 15, color: C.sub, maxWidth: 540 }}>
          {all.length ? `${all.length} ${L.one}${all.length === 1 ? "" : "s"} · ${L.blurb}` : L.empty}
        </div>
      </div>
      {kind === "motion" ? (
        <div style={{ display: "grid", gridTemplateColumns: gridCols(wide ? 230 : 148, wide, dense), gap: dense && !wide ? 8 : wide ? 20 : 12 }}>
          <AnimatePresence initial={false}>
            {all.map((c) => (
              <MotionCard key={c.id} c={c} onHold={onHold} />
            ))}
          </AnimatePresence>
          <AddTile kind="motion" />
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: wide ? "repeat(auto-fill, minmax(380px, 1fr))" : "1fr", gap: wide ? 12 : 10 }}>
          <AnimatePresence initial={false}>
            {all.map((c) => (
              <SoundRow key={c.id} c={c} onHold={onHold} />
            ))}
          </AnimatePresence>
          <AddTile kind="sound" />
        </div>
      )}
      <ClipMenu held={held} onClose={() => setHeld(null)} />
    </div>
  );
}

function AddTile({ kind }: { kind: ClipKind }) {
  const motionKind = kind === "motion";
  return (
    <motion.button
      layout="position"
      whileTap={{ scale: 0.975 }}
      onClick={() => openClipSheet({ kind })}
      aria-label={motionKind ? "Add motion" : "Add sound"}
      style={{
        ...(motionKind ? { aspectRatio: "4 / 5", display: "grid", placeItems: "center", alignContent: "center", gap: 10 } : { height: 76, display: "flex", alignItems: "center", gap: 14, padding: "0 14px" }),
        borderRadius: motionKind ? 24 : 22,
        border: "1.5px dashed var(--line)",
        background: "none",
        fontFamily: FONT,
        color: C.ink,
        cursor: "pointer",
        minWidth: 0,
      }}
    >
      <span style={{ width: 48, height: 48, flex: "none", borderRadius: 999, background: "var(--inv)", color: "var(--on-inv)", display: "grid", placeItems: "center" }}>
        <Ico name="plus" size={22} color="var(--on-inv)" stroke={2.2} />
      </span>
      <span style={{ fontSize: 16, fontWeight: W_UI }}>{motionKind ? "Add motion" : "Add sound"}</span>
    </motion.button>
  );
}

const enter = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, scale: 0.96 }, transition: { type: "spring" as const, stiffness: 500, damping: 38 } };

// ---------- motion ----------

const MotionCard = memo(function MotionCard({ c, onHold }: { c: Clip; onHold: (c: Clip, x: number, y: number) => void }) {
  const [near, isNear] = useSeen<HTMLDivElement>("400px 0px");
  const [play, inView] = useSeen<HTMLDivElement>("0px", 0.55);
  const poster = useMediaUrl(c.poster ? posterKey(c.id) : null, isNear);
  const video = useMediaUrl(c.file ? fileKey(c.id) : null, inView);
  const hold = useHold((x, y) => onHold(c, x, y));
  const host = c.link ? hostOf(c.link) : null;
  return (
    <motion.div layout="position" {...enter} style={{ minWidth: 0 }} ref={near}>
      <motion.div
        ref={play}
        role="button"
        tabIndex={0}
        aria-label={`Open ${c.title}`}
        {...hold.props}
        onClick={() => !hold.fired() && viewClip(c.id)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), viewClip(c.id))}
        whileTap={{ scale: 0.975 }}
        style={{ position: "relative", aspectRatio: "4 / 5", borderRadius: 24, overflow: "hidden", background: c.file ? "#000" : "var(--raised)", color: c.file ? "#fff" : "var(--ink)", cursor: "pointer", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none", fontFamily: FONT }}
      >
        {c.file ? (
          <>
            {poster && <Framed crop={c.crop} w={c.file.w} h={c.file.h} fit="cover">{(st) => <img src={poster} alt="" draggable={false} style={st} />}</Framed>}
            {video && <Framed crop={c.crop} w={c.file.w} h={c.file.h} fit="cover">{(st) => <video src={video} muted loop autoPlay playsInline preload="auto" style={st} />}</Framed>}
            <div style={{ position: "absolute", inset: "45% 0 0", background: "linear-gradient(transparent, rgba(0,0,0,0.72))", pointerEvents: "none" }} />
          </>
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", alignContent: "center", gap: 10, paddingBottom: 40 }}>
            <span style={{ width: 56, height: 56, borderRadius: 999, background: ON_CARD, display: "grid", placeItems: "center" }}>
              <RI name="link" size={26} />
            </span>
            <span style={{ fontSize: 13, fontWeight: W_UI, color: C.sub }}>{host}</span>
          </div>
        )}
        {c.file && host && (
          <span style={{ position: "absolute", top: 10, right: 10, width: 32, height: 32, borderRadius: 999, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", display: "grid", placeItems: "center", color: "#fff" }}>
            <RI name="link" size={16} />
          </span>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 12 }}>
          <div style={{ fontSize: "clamp(15px, 4.2vw, 18px)", lineHeight: 1.12, fontWeight: 650, letterSpacing: "-0.015em", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{c.title}</div>
          <div style={{ marginTop: 4, fontSize: 12, fontWeight: W_UI, opacity: c.file ? 0.75 : 1, color: c.file ? undefined : C.sub }}>
            {c.file ? timeOf(c.file.seconds) : "Link"}
            {c.file && host ? ` · ${host}` : ""}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
});

/** A motion clip, full screen: slow it down, step through it frame by frame, open where you saw it. */
function MotionViewer({ id, onClose }: { id: string; onClose: () => void }) {
  const c = useClip(id);
  const url = useMediaUrl(c?.file ? fileKey(id) : null);
  const poster = useMediaUrl(c?.poster ? posterKey(id) : null);
  const v = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [rate, setRate] = useState(1);
  const [paused, setPaused] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [cropping, setCropping] = useState(false);
  const fullUrl = useMediaUrl(c?.file && cropping ? fileKey(id) : null, cropping);
  const toggle = () => {
    const el = v.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (cropping) return; // the crop screen answers its own keys
      if (e.key === "Escape") e.stopPropagation(), onClose();
      if (e.key === " " && v.current) e.preventDefault(), toggle();
    };
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  });
  useEffect(() => {
    if (v.current) v.current.playbackRate = rate;
  }, [rate, url]);
  // the progress line follows the video every frame, without re-rendering the page
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const el = v.current;
      if (el && bar.current && el.duration) bar.current.style.transform = `scaleX(${el.currentTime / el.duration})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  if (!c) return null;
  const step = (d: number) => {
    const el = v.current;
    if (!el) return;
    el.pause();
    el.currentTime = Math.max(0, Math.min(el.duration || 0, el.currentTime + d / 30));
  };
  const seek = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = v.current;
    if (!el || !el.duration) return;
    const r = e.currentTarget.getBoundingClientRect();
    el.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * el.duration;
  };
  const host = c.link ? hostOf(c.link) : null;
  const pill = (on: boolean) => ({ height: 34, padding: "0 12px", borderRadius: 999, border: "none", background: on ? "#fff" : "rgba(255,255,255,0.12)", color: on ? "#000" : "#fff", fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer" }) as const;
  const round = { width: 44, height: 44, flex: "none", borderRadius: 999, border: "none", background: "rgba(255,255,255,0.12)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" } as const;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-label={c.title}
      style={{ position: "fixed", inset: 0, zIndex: 450, background: "#000", color: "#fff", display: "flex", flexDirection: "column", fontFamily: FONT }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "max(12px, env(safe-area-inset-top)) 14px 8px" }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onClose} aria-label="Close" style={round}>
          <Ico name="x" size={20} color="#fff" stroke={2.2} />
        </motion.button>
        <span style={{ flex: 1 }} />
        {c.file && (
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setCropping(true)} aria-label="Crop" style={{ ...round, marginRight: 8, background: c.crop ? "#fff" : round.background, color: c.crop ? "#000" : "#fff" }}>
            <RI name="crop" size={20} />
          </motion.button>
        )}
        <motion.button
          whileTap={{ scale: 0.9 }}
          aria-label="More"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setMenu({ x: r.left + r.width / 2, y: r.bottom });
          }}
          style={round}
        >
          <Glyph name="more" size={22} />
        </motion.button>
      </div>

      <div style={{ flex: 1, minHeight: 0, position: "relative", display: "grid", placeItems: "center", overflow: "hidden" }} onClick={c.file ? toggle : undefined}>
        {c.file ? (
          <>
            {url ? (
              <Framed crop={c.crop} w={c.file.w} h={c.file.h} fit="contain">
                {(st) => (
                  <video
                    ref={v}
                    src={url}
                    poster={poster ?? undefined}
                    autoPlay
                    loop
                    muted
                    playsInline
                    onPlay={() => setPaused(false)}
                    onPause={() => setPaused(true)}
                    onLoadedMetadata={(e) => (e.currentTarget.playbackRate = rate)}
                    style={st}
                  />
                )}
              </Framed>
            ) : (
              poster && <Framed crop={c.crop} w={c.file.w} h={c.file.h} fit="contain">{(st) => <img src={poster} alt="" style={st} />}</Framed>
            )}
            <AnimatePresence>
              {paused && (
                <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} style={{ position: "absolute", width: 68, height: 68, borderRadius: 999, background: "rgba(0,0,0,0.5)", display: "grid", placeItems: "center", pointerEvents: "none" }}>
                  <RI name="play" size={30} />
                </motion.span>
              )}
            </AnimatePresence>
          </>
        ) : (
          <div style={{ display: "grid", placeItems: "center", gap: 14, padding: 24, textAlign: "center" }}>
            <span style={{ width: 72, height: 72, borderRadius: 999, background: "rgba(255,255,255,0.12)", display: "grid", placeItems: "center" }}>
              <RI name="link" size={32} />
            </span>
            <div style={{ fontSize: 15, opacity: 0.7 }}>No video, just the link: it opens where you saw it.</div>
          </div>
        )}
      </div>

      <div style={{ padding: "12px 16px max(16px, env(safe-area-inset-bottom))", display: "grid", gap: 14, maxWidth: 720, width: "100%", margin: "0 auto" }}>
        {c.file && (
          <>
            <div onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), seek(e))} onPointerMove={(e) => e.buttons && seek(e)} style={{ padding: "10px 0", cursor: "pointer", touchAction: "none" }} aria-label="Seek">
              <div style={{ height: 4, borderRadius: 99, background: "rgba(255,255,255,0.18)", overflow: "hidden" }}>
                <div ref={bar} style={{ height: "100%", background: "#fff", transformOrigin: "0 50%", transform: "scaleX(0)" }} />
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {[0.25, 0.5, 1].map((r) => (
                <motion.button key={r} whileTap={{ scale: 0.94 }} onClick={() => setRate(r)} aria-pressed={rate === r} style={pill(rate === r)}>
                  {r === 1 ? "1×" : `${r}×`}
                </motion.button>
              ))}
              <span style={{ flex: 1 }} />
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => step(-1)} aria-label="Back one frame" style={round}>
                <span style={{ display: "grid", transform: "scaleX(-1)" }}>
                  <Ico name="chevronRight" size={20} color="#fff" stroke={2.2} />
                </span>
              </motion.button>
              <motion.button whileTap={{ scale: 0.9 }} onClick={toggle} aria-label={paused ? "Play" : "Pause"} style={{ ...round, background: "#fff", color: "#000" }}>
                <RI name={paused ? "play" : "pause"} size={22} />
              </motion.button>
              <motion.button whileTap={{ scale: 0.9 }} onClick={() => step(1)} aria-label="Forward one frame" style={round}>
                <Ico name="chevronRight" size={20} color="#fff" stroke={2.2} />
              </motion.button>
            </div>
          </>
        )}
        <div>
          <div style={{ fontSize: 22, lineHeight: 1.15, fontWeight: 650, letterSpacing: "-0.02em", overflowWrap: "anywhere" }}>{c.title}</div>
          <div style={{ marginTop: 4, fontSize: 14, opacity: 0.6 }}>{[c.file ? timeOf(c.file.seconds) : null, c.file?.w ? (c.crop ? `${Math.round(c.crop.w * c.file.w)}×${Math.round(c.crop.h * c.file.h!)} · cropped` : `${c.file.w}×${c.file.h}`) : null, host].filter(Boolean).join(" · ")}</div>
        </div>
        {c.link && (
          <motion.a
            whileTap={{ scale: 0.97 }}
            href={c.link}
            target="_blank"
            rel="noopener noreferrer"
            style={{ height: 52, borderRadius: 16, background: "#fff", color: "#000", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, fontSize: 16, fontWeight: W_UI, textDecoration: "none" }}
          >
            <RI name="link" size={19} />
            Open on {host}
          </motion.a>
        )}
        {c.kind === "motion" && c.file && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setUi({ build: { clip: c.id } })}
            style={{ height: 52, borderRadius: 16, border: "none", background: "rgba(255,255,255,0.12)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, fontSize: 16, fontWeight: W_UI, fontFamily: "inherit", cursor: "pointer" }}
          >
            <RI name="sparkles" size={19} />
            Build with Claude
          </motion.button>
        )}
      </div>
      <ClipMenu held={menu ? { c, ...menu } : null} onClose={() => setMenu(null)} inViewer onDeleted={onClose} />
      <AnimatePresence>
        {cropping && (
          <CropEditor
            key="crop"
            src={fullUrl}
            initial={c.crop}
            onCancel={() => setCropping(false)}
            onDone={(crop) => {
              setClipCrop(c.id, crop);
              setCropping(false);
              toast(crop ? "Cropped" : "Crop removed", undefined, "ok");
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ---------- sounds ----------

/** A sound's waveform, filled in as far as it has played. With onSeek, tap or slide along it to go
 *  forward or back; a slide up or down still scrolls the page. */
function Wave({ peaks, at, h = 22, onSeek }: { peaks?: number[]; at: number; h?: number; onSeek?: (at: number) => void }) {
  const bars = peaks?.length ? peaks : Array.from({ length: 48 }, (_, i) => 0.25 + 0.2 * Math.abs(Math.sin(i * 0.7)));
  const drag = useRef<{ x: number; y: number; on: boolean } | null>(null);
  const frac = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (e.clientX - r.left) / r.width;
  };
  const seekable = onSeek
    ? {
        role: "slider",
        "aria-label": "Go forward or back",
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": Math.round(at * 100),
        tabIndex: 0,
        onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
          e.stopPropagation();
          drag.current = { x: e.clientX, y: e.clientY, on: e.pointerType === "mouse" };
          if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId), onSeek(frac(e));
        },
        onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
          const d = drag.current;
          if (!d) return;
          if (!d.on && Math.abs(e.clientX - d.x) > 6 && Math.abs(e.clientX - d.x) > Math.abs(e.clientY - d.y)) {
            d.on = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          if (d.on) onSeek(frac(e));
        },
        onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
          const d = drag.current;
          drag.current = null;
          if (d && !d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) onSeek(frac(e)); // a tap
        },
        onPointerCancel: () => void (drag.current = null),
        onClick: (e: React.MouseEvent) => e.stopPropagation(),
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") e.preventDefault(), e.stopPropagation(), onSeek(at + (e.key === "ArrowRight" ? 0.05 : -0.05));
        },
      }
    : { "aria-hidden": true };
  return (
    <div {...seekable} style={{ position: "relative", display: "flex", alignItems: "center", gap: 2, height: h, minWidth: 0, ...(onSeek ? { padding: "9px 0", margin: "-9px 0", boxSizing: "content-box", touchAction: "pan-y", cursor: "pointer", outline: "none" } : {}) }}>
      {bars.map((p, i) => (
        <span key={i} style={{ flex: 1, minWidth: 1, height: Math.max(3, p * h), borderRadius: 2, background: (i + 0.5) / bars.length <= at ? "var(--ink)" : "var(--faint)", transition: "background 0.08s", pointerEvents: "none" }} />
      ))}
      {onSeek && at > 0 && at < 1 && <span style={{ position: "absolute", left: `${at * 100}%`, top: 4, bottom: 4, width: 3, marginLeft: -1.5, borderRadius: 3, background: "var(--ink)", pointerEvents: "none" }} />}
    </div>
  );
}

const SoundRow = memo(function SoundRow({ c, onHold }: { c: Clip; onHold: (c: Clip, x: number, y: number) => void }) {
  const pl = usePlayer();
  const on = pl.id === c.id;
  const playing = on && pl.playing;
  const hold = useHold((x, y) => onHold(c, x, y));
  const host = c.link ? hostOf(c.link) : null;
  const run = () => {
    if (c.file) toggleSound(c).then((ok) => !ok && toast("Couldn't play it", "This sound isn't on this device any more.", "warn"));
    else if (c.link) openLink(c.link);
  };
  const secs = c.file?.seconds ?? 0;
  return (
    <motion.div layout="position" {...enter} style={{ minWidth: 0 }}>
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={`${playing ? "Pause" : "Play"} ${c.title}`}
        {...hold.props}
        onClick={() => !hold.fired() && run()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), run())}
        whileTap={{ scale: 0.985 }}
        style={{ minHeight: 76, borderRadius: 22, background: "var(--raised)", padding: "12px 12px 12px 14px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none", fontFamily: FONT, color: C.ink }}
      >
        <span style={{ width: 48, height: 48, flex: "none", borderRadius: 999, background: c.file ? "var(--inv)" : ON_CARD, color: c.file ? "var(--on-inv)" : "var(--ink)", display: "grid", placeItems: "center" }}>
          <RI name={!c.file ? "link" : playing ? "pause" : "play"} size={21} />
        </span>
        <span style={{ flex: 1, minWidth: 0, display: "grid", gap: 7 }}>
          <span style={{ display: "flex", alignItems: "baseline", gap: 8, minWidth: 0 }}>
            <span style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.title}</span>
            <span style={{ flex: "none", fontSize: 12.5, fontWeight: W_UI, color: C.sub, fontVariantNumeric: "tabular-nums" }}>{c.file ? (on && pl.at > 0 && pl.at < 1 ? timeOf(secs * (1 - pl.at)) : timeOf(secs)) : host}</span>
          </span>
          {c.file ? <Wave peaks={c.peaks} at={on ? pl.at : 0} onSeek={(at) => seekSound(c, at)} /> : <span style={{ fontSize: 13, color: C.sub }}>Just a link · tap to open it</span>}
        </span>
        {c.file && c.link && (
          <a
            href={c.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open on ${host}`}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ width: 38, height: 38, flex: "none", borderRadius: 999, background: ON_CARD, color: "var(--ink)", display: "grid", placeItems: "center" }}
          >
            <RI name="link" size={17} />
          </a>
        )}
      </motion.div>
    </motion.div>
  );
});

// ---------- hold menu ----------

function ClipMenu({ held, onClose, inViewer, onDeleted }: { held: { c: Clip; x: number; y: number } | null; onClose: () => void; inViewer?: boolean; onDeleted?: () => void }) {
  const c = held?.c;
  const items: MenuItem[] = c
    ? [
        ...(!inViewer && c.kind === "motion" ? [{ label: "Open", icon: "expand", run: () => viewClip(c.id) }] : []),
        ...(c.kind === "sound" && c.file ? [{ label: "Play", icon: "enter", run: () => toggleSound(c) }] : []),
        ...(c.link
          ? [
              { label: `Open on ${hostOf(c.link)}`, icon: "enter", run: () => openLink(c.link!) },
              { label: "Copy link", icon: "copy", run: async () => toast((await writeClipboard(c.link!)) ? "Link copied" : "Couldn't copy", undefined, "ok") },
            ]
          : []),
        ...(c.kind === "motion" && c.file ? [{ label: "Build with Claude", icon: "claude", run: () => setUi({ build: { clip: c.id } }) }] : []),
        { label: "Edit", icon: "edit", run: () => openClipSheet({ kind: c.kind, edit: c.id }) },
        ...(c.file ? [{ label: "Download", icon: "download", run: () => downloadClip(c).then((ok) => !ok && toast("Couldn't save it", "The file isn't on this device any more.", "warn")) }] : []),
        {
          label: "Delete",
          icon: "trash",
          danger: true,
          run: () => {
            const gone = deleteClip(c.id);
            onDeleted?.();
            if (gone) toast(`${gone.title} deleted`, undefined, "warn", { label: "Undo", run: () => restoreClip(gone) });
          },
        },
      ]
    : [];
  const spot = held ? menuSpot(held.x, held.y, items.length) : { left: 0, top: 0, above: false };
  return <DarkMenu open={!!held} items={items} onClose={onClose} origin={spot.above ? "bottom center" : "top center"} style={{ position: "fixed", left: spot.left, top: spot.top, zIndex: 500 }} />;
}

// ---------- add and edit ----------

export function ClipSheets() {
  const sheet = useUi((u) => u.clipSheet);
  const view = useUi((u) => u.clipView);
  return (
    <>
      <AnimatePresence>{view && <MotionViewer key={view} id={view} onClose={() => viewClip(null)} />}</AnimatePresence>
      <AnimatePresence>{sheet && <ClipEditor key={sheet.kind + (sheet.edit ?? "")} kind={sheet.kind} editId={sheet.edit} dropped={sheet.file} onClose={() => setUi({ clipSheet: null })} />}</AnimatePresence>
    </>
  );
}

function ClipEditor({ kind, editId, dropped, onClose }: { kind: ClipKind; editId?: string; dropped?: File; onClose: () => void }) {
  const editing = useClip(editId ?? null);
  const isMotion = kind === "motion";
  const [file, setFile] = useState<File | null>(null);
  const [sound, setSound] = useState<PickedSound | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState(editing?.title ?? "");
  const [link, setLink] = useState(editing?.link ?? "");
  const [err, setErr] = useState<string | null>(null);
  const [linkErr, setLinkErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [crop, setCrop] = useState<Crop | null>(editing?.crop ?? null);
  const [dims, setDims] = useState({ w: editing?.file?.w ?? 0, h: editing?.file?.h ?? 0 });
  const [cropping, setCropping] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);
  const pick = async (f: File | undefined) => {
    if (!f) return;
    setErr(null);
    if (isMotion ? !isVideoFile(f) : !isAudioFile(f)) return setErr(isMotion ? "That isn't a video. Choose an MP4, MOV or WebM." : "That isn't a sound. Choose an MP3, WAV or M4A.");
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setCrop(null); // a new video starts whole
    setDims({ w: 0, h: 0 });
    if (!title.trim()) setTitle(prettyName(f.name));
    if (!isMotion) {
      const s = await readSound(f);
      if (!s) {
        setFile(null);
        setPreview(null);
        return setErr("This sound can't be played here. Try an MP3 or WAV.");
      }
      setSound(s);
    }
  };
  // a file dropped on the page arrives with the sheet
  const took = useRef(false);
  useEffect(() => {
    if (dropped && !took.current) (took.current = true), pick(dropped);
  });
  const submit = async () => {
    if (busy) return;
    const clean = link.trim() ? cleanLink(link) : null;
    if (link.trim() && !clean) return setLinkErr("That doesn't look like a link.");
    if (!file && !editing?.file && !clean) return setErr(isMotion ? "Add a video, a link, or both." : "Add a sound file, a link, or both.");
    setBusy(true);
    const res = await saveClip({ kind, title, link: clean, file, sound, crop: isMotion ? crop : undefined }, editing?.id);
    setBusy(false);
    if (typeof res === "string") return setErr(res);
    onClose();
    toast(editing ? "Saved" : `Added to ${LABEL[kind].title}`, undefined, "ok");
  };
  const kept = useMediaUrl(!isMotion && !file && editing?.file ? fileKey(editing.id) : null);
  const keptVideo = useMediaUrl(isMotion && cropping && !file && editing?.file ? fileKey(editing.id) : null, cropping);
  const pv = usePreview(isMotion ? null : (preview ?? kept));
  const current = editing?.file;
  const shownName = file?.name ?? current?.name;
  const shownSecs = sound?.seconds ?? (file ? undefined : current?.seconds);
  return (
    <BottomSheet
      title={editing ? `Edit ${LABEL[kind].one}` : isMotion ? "Add motion" : "Add sound"}
      primary={{ label: busy ? (isMotion ? "Reading the video…" : "Adding…") : editing ? "Save" : isMotion ? "Add motion" : "Add sound", run: submit }}
      onClose={onClose}
      z={510} /* above the full-screen player, where Edit is also offered */
    >
      <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
        <input
          ref={input}
          type="file"
          accept={isMotion ? "video/*,.mp4,.mov,.m4v,.webm" : "audio/*,.mp3,.wav,.m4a,.aac,.ogg,.flac"}
          hidden
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {shownName ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 10, borderRadius: 20, background: "var(--raised)" }}>
            {isMotion ? (
              <FileThumb url={preview} clipId={file ? null : (editing?.id ?? null)} crop={crop} w={dims.w} h={dims.h} />
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={pv.toggle}
                aria-label={pv.playing ? "Pause" : "Play"}
                style={{ width: 52, height: 52, flex: "none", borderRadius: 999, border: "none", background: "var(--inv)", color: "var(--on-inv)", display: "grid", placeItems: "center", cursor: "pointer" }}
              >
                <RI name={pv.playing ? "pause" : "play"} size={22} />
              </motion.button>
            )}
            <span style={{ flex: 1, minWidth: 0, display: "grid", gap: 5 }}>
              <span style={{ fontSize: 15, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{shownName}</span>
              {isMotion && crop && <span style={{ fontSize: 13, color: C.sub }}>Cropped{dims.w ? ` · ${Math.round(crop.w * dims.w)}×${Math.round(crop.h * dims.h)}` : ""}</span>}
              {!isMotion && (sound?.peaks || (!file && editing?.peaks)) ? (
                <Wave peaks={sound?.peaks ?? editing?.peaks} at={pv.at} h={16} onSeek={pv.seek} />
              ) : (
                <span style={{ fontSize: 13, color: C.sub }}>{shownSecs ? timeOf(shownSecs) : file ? "Ready" : ""}</span>
              )}
            </span>
            {isMotion && (
              <motion.button type="button" whileTap={{ scale: 0.94 }} onClick={() => setCropping(true)} aria-label="Crop" style={{ width: 34, height: 34, flex: "none", borderRadius: 999, border: "none", background: "var(--stage-btn)", color: C.ink, display: "grid", placeItems: "center", cursor: "pointer" }}>
                <RI name="crop" size={18} />
              </motion.button>
            )}
            <motion.button type="button" whileTap={{ scale: 0.94 }} onClick={() => input.current?.click()} style={{ height: 34, padding: "0 13px", flex: "none", borderRadius: 999, border: "none", background: "var(--stage-btn)", color: C.ink, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer" }}>
              Change
            </motion.button>
          </div>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => input.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              pick(e.dataTransfer.files?.[0]);
            }}
            style={{ height: 104, borderRadius: 20, border: "1.5px dashed var(--line)", background: "none", color: C.ink, display: "grid", placeItems: "center", alignContent: "center", gap: 6, fontFamily: FONT, cursor: "pointer" }}
          >
            <RI name={isMotion ? "video-add" : "music-square-add"} size={28} />
            <span style={{ fontSize: 16, fontWeight: W_UI }}>{isMotion ? "Choose a video" : "Choose a sound"}</span>
            <span style={{ fontSize: 13, color: C.sub }}>{isMotion ? "MP4, MOV or WebM · optional with a link" : "MP3, WAV or M4A"}</span>
          </motion.button>
        )}
        <MdField label="Title" value={title} onChange={setTitle} />
        <MdField
          label="Link (optional)"
          value={link}
          onChange={(v) => (setLink(v), setLinkErr(null))}
          error={linkErr}
          hint={isMotion ? "The post or video where you saw it" : "Where it came from"}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), submit())}
        />
        <AnimatePresence>
          {cropping && (
            <CropEditor
              key="crop"
              src={preview ?? keptVideo}
              initial={crop}
              onCancel={() => setCropping(false)}
              onDone={(next, w, h) => {
                setCrop(next);
                if (w) setDims({ w, h });
                setCropping(false);
              }}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {err && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ fontSize: 14, color: "#d93025", fontWeight: W_UI }}>
              {err}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </BottomSheet>
  );
}

/** Hear the sound in the sheet before you keep it: play, pause, and go forward or back. */
function usePreview(src: string | null) {
  const a = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!src) return;
    const el = new Audio(src);
    a.current = el;
    let raf = 0;
    const tick = () => {
      setAt(el.duration ? el.currentTime / el.duration : 0);
      if (!el.paused) raf = requestAnimationFrame(tick);
    };
    el.onplay = () => (setPlaying(true), tick());
    el.onpause = () => (setPlaying(false), tick());
    el.onended = () => (setPlaying(false), setAt(1));
    el.onseeked = tick;
    return () => {
      cancelAnimationFrame(raf);
      el.pause();
      a.current = null;
      setPlaying(false);
      setAt(0);
    };
  }, [src]);
  const toggle = () => {
    const el = a.current;
    if (!el) return;
    if (el.paused) {
      stopSound(); // one sound at a time
      if (el.ended) el.currentTime = 0;
      el.play().catch(() => {});
    } else el.pause();
  };
  const seek = (to: number) => {
    const el = a.current;
    if (!el) return;
    const go = () => (el.currentTime = Math.max(0, Math.min(1, to)) * el.duration * 0.999);
    if (el.duration) go();
    else el.addEventListener("loadedmetadata", go, { once: true });
    if (el.paused) toggle();
  };
  return { playing, at, toggle, seek };
}

/** The video you picked (or the one already kept), small and playing. */
function FileThumb({ url, clipId, crop, w, h }: { url: string | null; clipId: string | null; crop?: Crop | null; w?: number; h?: number }) {
  const kept = useMediaUrl(clipId ? posterKey(clipId) : null);
  const box: React.CSSProperties = { position: "relative", display: "block", width: 52, height: 64, flex: "none", borderRadius: 12, overflow: "hidden", background: "#000" };
  return (
    <span style={box}>
      {url ? (
        <Framed crop={crop} w={w} h={h} fit="cover">{(st) => <video src={url} muted loop autoPlay playsInline style={st} />}</Framed>
      ) : (
        kept && <Framed crop={crop} w={w} h={h} fit="cover">{(st) => <img src={kept} alt="" style={st} />}</Framed>
      )}
    </span>
  );
}

