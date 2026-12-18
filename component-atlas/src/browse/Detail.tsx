import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { allRooms, deleteItems, markOpened, movePatch, replaceCode, restoreItems, toast, toggleFavorite, updateItem, useStore } from "../lib/store";
import { getUi, setUi, useUi } from "../lib/ui";
import { buildSrcDoc, compilerReady, kindLabel, openInNewTab, type PreviewBg } from "../lib/preview";
import { tailwindFor } from "../lib/tailwind";
import { POSTER_DIMS, usePoster } from "../lib/posters";
import { copyCode, copyForClaude, downloadLogoItem, downloadVideoItem } from "../lib/actions";
import { cropOf, getMedia, imageIdOf, imagePage, isImageItem, isMediaItem, videoIdOf, videoPage } from "../lib/media";
import { CropEditor } from "./Crop";
import { RI } from "../ui/reicon";
import { ClaudeMark } from "../ui/ClaudeMark";
import { cleanLink, hostOf } from "../lib/clips";
import { BottomSheet } from "../ui/Sheets";
import { MdField } from "../ui/MdField";
import { LOBBY_ID } from "../rooms";
import { DarkMenu, FONT, Glyph, menuSpot, useAway, useWide, W_UI, type MenuItem } from "../ui/kit";
import type { Item, SourceFile, Viewport } from "../types";
import { allCode, useSource } from "../lib/source";
import { Ico } from "./icons";
import { J, type JName } from "../ui/icons";
import { PlayPause } from "../ui/pika";
import { expecting, flyBack, land } from "../lib/flight";

// One component's page:
//   a big grey stage with Preview / Code on top and replay · save · open below,
//   a white control panel on the right (background, device, size, warehouse, saved),
//   one black Copy code button, and the details underneath.

const MONO = "var(--font-mono)";
const C = { ink: "var(--ink)", sub: "var(--sub)", faint: "var(--faint)", stage: "var(--stage)", row: "var(--raised)", line: "var(--line)" };
type Tab = "preview" | "code";

export function Detail() {
  const id = useUi((u) => u.fullId);
  const item = useStore((s) => s.items.find((i) => i.id === id));
  const now = useRef(id);
  now.current = id;
  useEffect(() => {
    if (!id) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && !getUi().kitSheet && (e.stopImmediatePropagation(), setUi({ fullId: null }));
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [id]);
  // closing: the picture flies back into its card; "recently opened" is noted once it has landed,
  // so the grid isn't redrawn mid-flight
  useLayoutEffect(() => {
    if (!id) return;
    return () => {
      const screen = document.querySelector<HTMLElement>("[data-stage-screen]");
      if (!now.current && screen) flyBack(id, screen, parseFloat(getComputedStyle(screen).borderTopLeftRadius) || 0);
      setTimeout(() => markOpened(id), 480);
    };
  }, [id]);
  return <AnimatePresence>{item && <Page key="detail" item={item} />}</AnimatePresence>;
}

function Page({ item }: { item: Item }) {
  const leaving = !useIsPresent(); // going away: taps go straight to the page
  const wide = useWide();
  const globalBg = useStore((s) => s.settings.bg);
  const [tab, setTab] = useState<Tab>("preview");
  const [bg, setBg] = useState<PreviewBg>(globalBg);
  const [device, setDevice] = useState<Viewport>(item.viewport);
  const [size, setSize] = useState(100);
  const [frame, setFrame] = useState(true);
  const [panel, setPanel] = useState(true);
  const [run, setRun] = useState(0); // bump to replay
  const [paused, setPaused] = useState(false);
  useEffect(() => setPaused(false), [item.id, run]);
  const src = useSource(item);
  const files = src?.files ?? null;
  // a video or picture screen can be cropped: its page is re-made to show only that part
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropping, setCropping] = useState(false);
  // the ••• on the stage: the less-used actions, out of sight until asked for
  const [more, setMore] = useState<{ left: number; top: number; above: boolean } | null>(null);
  const mediaCode = isMediaItem(item) ? (files?.[0]?.code ?? "") : "";
  const mediaId = videoIdOf(mediaCode) ?? imageIdOf(mediaCode);
  useEffect(() => () => void (cropSrc && URL.revokeObjectURL(cropSrc)), [cropSrc]);
  const startCrop = async () => {
    if (!mediaId) return;
    setCropping(true);
    const blob = await getMedia(mediaId);
    if (blob) setCropSrc(URL.createObjectURL(blob));
    else (setCropping(false), toast("Couldn't open it", "This file isn't on this device any more.", "warn"));
  };
  const finishCrop = async (c: { x: number; y: number; w: number; h: number } | null, W: number, H: number) => {
    setCropping(false);
    if (!mediaId || !files) return;
    const pc = c && W && H ? { ...c, W, H } : null;
    const code = isImageItem(item) ? imagePage(mediaId, item.name, pc) : videoPage(mediaId, item.name, pc);
    await replaceCode(item.id, [{ path: files[0].path, code }, ...files.slice(1)]);
    toast(pc ? "Cropped" : "Crop removed", undefined, "ok");
  };
  useEffect(() => {
    setDevice(item.viewport);
    setTab("preview");
  }, [item.id, item.viewport]);
  const close = () => setUi({ fullId: null });
  const showPanel = panel || !wide;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.16 } }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      style={{ pointerEvents: leaving ? "none" : undefined, position: "fixed", inset: 0, zIndex: 380, background: "var(--bg)", overflowY: "auto", fontFamily: FONT, color: C.ink }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: wide ? "28px 32px 60px" : "10px 10px 40px" }}>
        {/* the stage + panel */}
        <div
          style={{
            display: "flex",
            flexDirection: wide ? "row" : "column",
            // one rounded box: the stage is its own colour (no ring inside it), the panel sits in it
            gap: 6,
            padding: 6,
            borderRadius: wide ? 40 : 30,
            background: C.stage,
            height: wide ? "min(780px, calc(100vh - 56px))" : undefined,
          }}
        >
          <div style={{ position: "relative", flex: wide ? 1 : "none", minWidth: 0, height: wide ? "100%" : "min(80vh, 760px)", borderRadius: wide ? 34 : 24, overflow: "hidden" }}>
            <AnimatePresence mode="wait" initial={false}>
              {tab === "preview" ? (
                <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }} style={{ position: "absolute", inset: 0 }}>
                  <Stage item={item} files={files} bg={bg} device={device} size={size} frame={frame} run={run} paused={paused} wide={wide} />
                </motion.div>
              ) : (
                <motion.div key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }} style={{ position: "absolute", inset: 0 }}>
                  <CodeView item={item} files={files} wide={wide} />
                </motion.div>
              )}
            </AnimatePresence>

            <div style={{ position: "absolute", top: 12, left: 12 }}>
              <Round label="Back" onClick={close} name="back" />
            </div>
            <div style={{ position: "absolute", top: 12, left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
              {/* a logo is a picture: there is no code to read */}
              {item.viewport !== "square" && <Segmented value={tab} onChange={setTab} options={[{ id: "preview", label: "Preview" }, { id: "code", label: "Code" }]} />}
            </div>
            {wide && !panel && (
              <div style={{ position: "absolute", top: 12, right: 12 }}>
                <Round label="Show controls" onClick={() => setPanel(true)} name="panel" />
              </div>
            )}
            {tab === "preview" && (
              <div
                style={{
                  position: "absolute",
                  right: 12,
                  bottom: 12,
                  display: "flex",
                  gap: 8,
                }}
              >
                {item.viewport !== "square" && !isImageItem(item) && (
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  aria-label={paused ? "Play" : "Pause"}
                  title={paused ? "Play" : "Pause"}
                  onClick={() => setPaused((p) => !p)}
                  style={{ width: 46, height: 46, borderRadius: 999, border: "none", background: "var(--stage-btn)", boxShadow: "0 4px 14px rgba(0,0,0,0.08)", color: "var(--ink)", display: "grid", placeItems: "center", cursor: "pointer" }}
                >
                  <PlayPause playing={!paused} size={24} />
                </motion.button>
                )}
                <AnimatePresence>
                  {cropping && (
                    <CropEditor key="crop" picture={isImageItem(item)} src={cropSrc} initial={cropOf(mediaCode)} onCancel={() => setCropping(false)} onDone={finishCrop} />
                  )}
                </AnimatePresence>
                <StageBtn label="Build with Claude" onClick={() => setUi({ build: { item: item.id } })} claude />
                <StageBtn
                  label="More"
                  glyph="more"
                  on={!!more}
                  onClick={(e) => {
                    if (more) return setMore(null);
                    const r = e.currentTarget.getBoundingClientRect();
                    const rows = (mediaId ? 1 : 0) + 2;
                    setMore(menuSpot(r.right - 105, r.top, rows));
                  }}
                />
                <DarkMenu
                  open={!!more}
                  onClose={() => setMore(null)}
                  origin={more?.above ? "bottom right" : "top right"}
                  style={{ position: "fixed", left: more?.left, top: more?.top, zIndex: 500 }}
                  items={
                    [
                      mediaId && { label: cropOf(mediaCode) ? "Change crop" : "Crop", icon: "crop", run: startCrop },
                      { label: item.favorite ? "Unsave" : "Save", icon: "star", run: () => toggleFavorite(item.id) },
                      item.viewport === "square" || isMediaItem(item)
                        ? { label: isImageItem(item) ? "Download picture" : isMediaItem(item) ? "Download video" : "Download", icon: "download", run: () => (isMediaItem(item) ? downloadVideoItem(item) : downloadLogoItem(item)) }
                        : { label: "Open on its own", icon: "expand", run: () => files && openInNewTab(item, files, bg) },
                    ].filter(Boolean) as MenuItem[]
                  }
                />
              </div>
            )}
          </div>

          <AnimatePresence initial={false}>
            {showPanel && (
              <motion.div
                key="panel"
                initial={wide ? { width: 0, opacity: 0 } : false}
                animate={{ width: wide ? 300 : "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 520, damping: 44 }}
                style={{ flex: "none", overflow: wide ? "hidden" : "visible" }}
              >
                <Panel item={item} wide={wide} bg={bg} setBg={setBg} device={device} setDevice={setDevice} size={size} setSize={setSize} frame={frame} setFrame={setFrame} onHide={() => setPanel(false)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="atlas-rise-in">
          <Details item={item} wide={wide} />
        </div>
      </div>
    </motion.div>
  );
}

// ---------- preview stage ----------
function Stage({
  item,
  files,
  bg,
  device,
  size,
  frame,
  run,
  paused,
  wide,
}: {
  item: Item;
  files: SourceFile[] | null;
  bg: PreviewBg;
  device: Viewport;
  size: number;
  frame: boolean;
  run: number;
  paused: boolean;
  wide: boolean;
}) {
  const frameEl = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const deviceEl = useRef<HTMLDivElement>(null);
  const screenEl = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<{ w: number; h: number } | null>(null);
  // the live preview is heavy (its own React, Tailwind, the component itself): it starts only
  // once the page has finished coming in, and the picture holds the place until then
  const [go, setGo] = useState(false);
  const [flew, setFlew] = useState(() => expecting(item.id));
  const [css, setCss] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [settled, setSettled] = useState(false);
  const token = useMemo(() => "detail" + Math.random().toString(36).slice(2), [item.id, run]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setRoom({ w: el.clientWidth, h: el.clientHeight }); // measured before the first paint: no jump
    const ro = new ResizeObserver(() => setRoom({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const measured = room !== null;
  useLayoutEffect(() => {
    if (!measured || !screenEl.current) return;
    const ms = land(item.id, screenEl.current, deviceEl.current, parseFloat(getComputedStyle(screenEl.current).borderTopLeftRadius) || 0);
    if (ms) setFlew(true);
    // wait for the flight (or the fade) to finish, then one more frame, before the heavy work
    const t = setTimeout(() => requestAnimationFrame(() => setGo(true)), ms ? ms + 20 : 200);
    return () => clearTimeout(t);
  }, [measured]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let on = true;
    setCss(null);
    if (files && go) Promise.all([tailwindFor(allCode({ id: item.id, files })), compilerReady]).then(([c]) => on && setCss(c));
    return () => {
      on = false;
    };
  }, [files, go]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    setReady(false);
    setSettled(false);
    const on = (e: MessageEvent) => {
      const d = e.data;
      if (!d || d.__atlas !== 1 || d.token !== token) return;
      if (d.type === "ready" || d.type === "error") setReady(true);
      if (d.type === "settled" || d.type === "error") setSettled(true);
    };
    window.addEventListener("message", on);
    // never leave the stage blank
    const t = setTimeout(() => (setReady(true), setSettled(true)), 3000);
    return () => {
      window.removeEventListener("message", on);
      clearTimeout(t);
    };
  }, [token]);

  const vp = POSTER_DIMS[device];
  const bezel = frame && (device === "mobile" || device === "tablet") ? (device === "mobile" ? 10 : 12) : 0;
  const top = wide ? 70 : 60;
    // on a phone the preview gets the most room: just clear of the buttons under it
  const below = wide ? 96 : 70;
  const fit = room ? Math.min((room.w - (wide ? 48 : 28)) / (vp.w + bezel * 2), (room.h - top - below) / (vp.h + bezel * 2), 1) : 0;
  const s = Math.max(0.1, fit * (size / 100));
  const radius = device === "mobile" ? 46 : device === "tablet" ? 26 : device === "square" ? 28 : 12;
  const srcDoc = useMemo(() => (css === null || !files ? "" : buildSrcDoc(item, files, { bg, css, token })), [item, files, bg, css, token]);
  // tell the frame to hold or go on; sent again once it has loaded
  useEffect(() => {
    frameEl.current?.contentWindow?.postMessage({ __atlasCtl: 1, paused }, "*");
  }, [paused, ready, srcDoc]);
  const poster = usePoster(device === item.viewport ? item : undefined, bg, 3);
  // with a picture: it stays on top while the live component plays its entrance underneath, and
  // fades off once that is still (they match then). Without one: the live component shows at once.
  // (only the first time: Replay shows the entrance from its start)
  const [hold, setHold] = useState(() => !!poster.url);
  useEffect(() => {
    if (settled) setHold(false);
  }, [settled]);
  const covered = hold ? !settled : !ready;

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", paddingTop: top - 36, paddingBottom: below - 32 }}>
      {room && (
      <div
        key={device}
        ref={deviceEl}
        className={flew ? undefined : "atlas-pop-in"}
        style={{
          width: (vp.w + bezel * 2) * s,
          height: (vp.h + bezel * 2) * s,
          padding: bezel * s,
          borderRadius: (radius + bezel) * s,
          background: bezel ? "#111" : "transparent",
          boxShadow: frame ? "0 30px 70px rgba(0,0,0,0.16), 0 0 0 1px rgba(0,0,0,0.06)" : "0 0 0 1px rgba(0,0,0,0.06)",
          transition: "width .35s cubic-bezier(.2,0,0,1), height .35s cubic-bezier(.2,0,0,1)",
        }}
      >
        <div ref={screenEl} data-stage-screen style={{ position: "relative", width: vp.w * s, height: vp.h * s, borderRadius: (bezel ? radius : device === "desktop" ? 10 : device === "square" ? 28 : 18) * s, overflow: "hidden", background: bg === "light" ? "#fff" : "#0b0d14" }}>
          {srcDoc && (
            <iframe
              ref={frameEl}
              key={token}
              title={item.name}
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              srcDoc={srcDoc}
              style={{ width: vp.w, height: vp.h, border: 0, display: "block", transform: `scale(${s})`, transformOrigin: "0 0", position: "relative", zIndex: 1, opacity: ready || poster.url ? 1 : 0, transition: poster.url ? undefined : "opacity .18s ease" }}
            />
          )}
          {poster.url && (
            <img src={poster.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, zIndex: 2, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%", pointerEvents: covered ? "auto" : "none", opacity: covered ? 1 : 0, transition: "opacity .22s ease" }} />
          )}
          {!ready && !poster.url && (
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
              <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }} style={{ width: 22, height: 22, borderRadius: 999, border: "2.5px solid rgba(128,128,128,0.35)", borderTopColor: bg === "light" ? "#111" : "#fff" }} />
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}

// ---------- code ----------
function CodeView({ item, files, wide }: { item: Item; files: SourceFile[] | null; wide: boolean }) {
  const [pick, setPick] = useState(0);
  useEffect(() => setPick(0), [item.id]);
  const list = files ?? [];
  const cur = list[Math.min(pick, list.length - 1)];
  const lines = useMemo(() => highlight(cur?.code ?? ""), [cur]);
  const file = list.length > 1 ? `${list.length} files` : (cur?.path.split("/").pop() ?? "");
  return (
    <div style={{ position: "absolute", inset: 0, padding: wide ? "68px 18px 18px" : "60px 8px 8px" }}>
      <div style={{ height: "100%", borderRadius: wide ? 24 : 18, background: "var(--surface)", boxShadow: "var(--ring)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, height: 50, padding: "0 10px 0 18px", borderBottom: `1px solid ${C.line}`, flex: "none" }}>
          <span style={{ fontFamily: MONO, fontSize: 13, color: C.sub, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file}</span>
          <span style={{ fontSize: 12, color: C.faint }}>{lines.length} lines</span>
          <button
            onClick={() => copyCode(item)}
            style={{ height: 34, padding: "0 12px", borderRadius: 999, border: "none", background: C.row, display: "flex", alignItems: "center", gap: 6, fontFamily: FONT, fontSize: 13, fontWeight: W_UI, color: C.ink, cursor: "pointer" }}
          >
            <Ico name="copy" size={15} /> Copy
          </button>
        </div>
        {list.length > 1 && (
          <div role="tablist" aria-label="Files" style={{ display: "flex", gap: 4, padding: "8px 10px", overflowX: "auto", borderBottom: `1px solid ${C.line}`, flex: "none", scrollbarWidth: "none" }}>
            {list.map((f, i) => {
              const on = f === cur;
              return (
                <button
                  key={f.path}
                  role="tab"
                  aria-selected={on}
                  title={f.path}
                  onClick={() => setPick(i)}
                  style={{
                    flex: "none",
                    height: 32,
                    padding: "0 12px",
                    borderRadius: 10,
                    border: "none",
                    background: on ? C.row : "transparent",
                    color: on ? C.ink : C.sub,
                    fontFamily: MONO,
                    fontSize: 12.5,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {i === 0 && <span style={{ width: 6, height: 6, borderRadius: 9, background: "#4cc95e" }} aria-label="entry" />}
                  {f.path.split("/").pop()}
                </button>
              );
            })}
          </div>
        )}
        <div key={cur?.path} style={{ flex: 1, overflow: "auto", padding: "14px 0" }}>
          <pre style={{ margin: 0, fontFamily: MONO, fontSize: wide ? 13 : 12, lineHeight: 1.65, color: "var(--code-ink)", tabSize: 2 }}>
            {lines.map((l, i) => (
              <div key={i} style={{ display: "flex", paddingRight: 18 }}>
                <span style={{ flex: "none", width: 48, paddingRight: 16, textAlign: "right", color: "var(--code-num)", userSelect: "none" }}>{i + 1}</span>
                <span style={{ whiteSpace: "pre" }}>{l.length ? l : " "}</span>
              </div>
            ))}
          </pre>
        </div>
      </div>
    </div>
  );
}

// A small, forgiving highlighter: comments, strings, JSX tags, keywords, numbers.
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w.-]*|\/?>)|\b(import|from|export|default|const|let|var|function|return|if|else|for|while|new|async|await|type|interface|extends|true|false|null|undefined|class|this)\b|(\b\d+(?:\.\d+)?\b)/g;
const COL = ["#8b8b93", "#0a7d3a", "#b42e8a", "#5a3fd1", "#b35a00"];
function highlight(code: string): ReactNode[][] {
  const out: ReactNode[][] = [[]];
  let last = 0;
  let k = 0;
  const push = (text: string, color?: string) => {
    const parts = text.split("\n");
    parts.forEach((p, i) => {
      if (i > 0) out.push([]);
      if (p) out[out.length - 1].push(color ? <span key={k++} style={{ color }}>{p}</span> : p);
    });
  };
  for (const m of code.matchAll(TOKEN)) {
    push(code.slice(last, m.index));
    const g = [1, 2, 3, 4, 5].find((n) => m[n] !== undefined)!;
    push(m[0], COL[g - 1]);
    last = m.index! + m[0].length;
  }
  push(code.slice(last));
  return out;
}

// ---------- the control panel ----------
function Panel({
  item,
  wide,
  bg,
  setBg,
  device,
  setDevice,
  size,
  setSize,
  frame,
  setFrame,
  onHide,
}: {
  item: Item;
  wide: boolean;
  bg: PreviewBg;
  setBg: (b: PreviewBg) => void;
  device: Viewport;
  setDevice: (v: Viewport) => void;
  size: number;
  setSize: (n: number) => void;
  frame: boolean;
  setFrame: (b: boolean) => void;
  onHide: () => void;
}) {
  const custom = useStore((s) => s.customRooms);
  const rooms = useMemo(() => allRooms().all, [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const roomOptions = [...rooms.map((r) => ({ id: r.id, label: r.name })), { id: LOBBY_ID, label: "Unsorted" }];
  return (
    <div style={{ width: wide ? 300 : "auto", height: "100%", borderRadius: wide ? 34 : 24, background: "var(--bg)", padding: wide ? "20px 18px 18px" : "18px 14px 14px", display: "flex", flexDirection: "column", boxSizing: "border-box" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <div style={{ flex: 1, minWidth: 0, fontSize: 18, fontWeight: W_UI, letterSpacing: -0.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</div>
        {wide && (
          <button aria-label="Hide controls" title="Hide controls" onClick={onHide} style={{ width: 32, height: 32, borderRadius: 999, border: "none", background: "none", display: "grid", placeItems: "center", cursor: "pointer" }}>
            <Ico name="panel" size={19} color="var(--ink)" />
          </button>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {item.viewport !== "square" && <SelectRow label="Background" value={bg} onChange={(v) => setBg(v as PreviewBg)} options={[{ id: "light", label: "Light" }, { id: "dark", label: "Dark" }, { id: "grid", label: "Grid" }]} />}
        {item.viewport !== "square" && (
          <>
            <SelectRow label="Device" value={device} onChange={(v) => setDevice(v as Viewport)} options={[{ id: "mobile", label: "Phone" }, { id: "tablet", label: "Tablet" }, { id: "desktop", label: "Desktop" }]} />
            <ToggleRow label="Frame" on={frame} onChange={setFrame} />
          </>
        )}
        <SliderRow label="Size" value={size} min={30} max={100} unit="%" onChange={setSize} />
        <SelectRow label="Warehouse" value={item.room} onChange={(v) => updateItem(item.id, movePatch(item, v))} options={roomOptions} />
        <ToggleRow label="Saved" on={item.favorite} onChange={() => toggleFavorite(item.id)} />
      </div>
      <div style={{ flex: 1, minHeight: 18 }} />
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => copyCode(item)}
        style={{ height: 48, borderRadius: 14, border: "none", background: "var(--inv)", color: "var(--on-inv)", fontFamily: FONT, fontSize: 15, fontWeight: W_UI, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer" }}
      >
        {item.viewport === "square" ? "Copy logo" : isMediaItem(item) ? (isImageItem(item) ? "Download picture" : "Download video") : "Copy code"}
        {item.uses > 0 && <span style={{ fontSize: 12, fontWeight: W_UI, color: "#8e8e93" }}>{item.uses}</span>}
      </motion.button>
      {!isMediaItem(item) && <button
        onClick={() => (item.viewport === "square" ? downloadLogoItem(item) : copyForClaude(item))}
        style={{ marginTop: 6, height: 40, borderRadius: 999, border: "none", background: "none", color: C.sub, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer" }}
      >
        {item.viewport === "square" ? "Download" : "Copy as a prompt for Claude"}
      </button>}
    </div>
  );
}

const rowBox: CSSProperties = { position: "relative", height: 40, borderRadius: 12, background: C.row, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 14, overflow: "hidden" };

/** A row that opens a small white list under itself; the current choice has a tick. */
function SelectRow({ label, value, options, onChange }: { label: string; value: string; options: { id: string; label: string }[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const cur = options.find((o) => o.id === value)?.label ?? value;
  useAway(box, open, () => setOpen(false));
  return (
    <div ref={box} style={{ position: "relative", zIndex: open ? 5 : undefined }}>
      <button
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        style={{ ...rowBox, width: "100%", border: "none", fontFamily: FONT, color: C.ink, cursor: "pointer", textAlign: "left", background: open ? "#ececee" : C.row }}
      >
        <span style={{ color: C.sub, flex: 1 }}>{label}</span>
        <span style={{ fontWeight: W_UI, display: "flex", alignItems: "center", gap: 4, maxWidth: "60%", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
          {cur}
          <span style={{ display: "grid", transform: open ? "rotate(180deg)" : "none", transition: "transform .18s cubic-bezier(.2,0,0,1)" }}>
            <Ico name="chevronDown" size={15} color="var(--sub)" />
          </span>
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.1 } }}
            transition={{ duration: 0.14, ease: [0.2, 0, 0, 1] }}
            style={{
              position: "absolute",
              top: 46,
              left: 0,
              right: 0,
              maxHeight: 264,
              overflowY: "auto",
              padding: 4,
              borderRadius: 14,
              background: "var(--surface)",
              boxShadow: "0 0 0 1px rgba(0,0,0,0.06), 0 12px 32px rgba(0,0,0,0.12)",
              transformOrigin: "top center",
            }}
          >
            {options.map((o) => (
              <button
                key={o.id}
                role="option"
                aria-selected={o.id === value}
                onClick={() => {
                  onChange(o.id);
                  setOpen(false);
                }}
                className="atlas-opt"
                style={{ width: "100%", height: 40, padding: "0 12px", border: "none", borderRadius: 10, background: "none", display: "flex", alignItems: "center", fontFamily: FONT, fontSize: 15, color: C.ink, cursor: "pointer", textAlign: "left" }}
              >
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.label}</span>
                {o.id === value && <Ico name="check" size={17} color="var(--ink)" stroke={2.2} />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ToggleRow({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} style={{ ...rowBox, border: "none", width: "100%", fontFamily: FONT, color: C.ink, cursor: "pointer", textAlign: "left" }}>
      <span style={{ color: C.sub, flex: 1 }}>{label}</span>
      <span style={{ width: 34, height: 20, borderRadius: 999, background: on ? "var(--inv)" : "var(--raised-3)", position: "relative", transition: "background .2s" }}>
        <motion.span animate={{ x: on ? 14 : 0 }} transition={{ type: "spring", stiffness: 600, damping: 35 }} style={{ position: "absolute", top: 2, left: 2, width: 16, height: 16, borderRadius: 999, background: "var(--knob)", boxShadow: "0 1px 2px rgba(0,0,0,0.2)" }} />
      </span>
    </button>
  );
}

/** The whole row is the slider: drag anywhere on it, the darker fill shows the value. */
function SliderRow({ label, value, min, max, unit, onChange }: { label: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const t = (value - min) / (max - min);
  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    onChange(Math.round(min + Math.min(1, Math.max(0, (x - r.left) / r.width)) * (max - min)));
  };
  return (
    <div
      ref={ref}
      role="slider"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        at(e.clientX);
      }}
      onPointerMove={(e) => e.buttons && at(e.clientX)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") onChange(Math.max(min, value - 5));
        if (e.key === "ArrowRight") onChange(Math.min(max, value + 5));
      }}
      style={{ ...rowBox, cursor: "ew-resize", touchAction: "none", userSelect: "none" }}
    >
      <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${t * 100}%`, background: "var(--raised-2)", transition: "width .05s" }} />
      <span style={{ position: "absolute", top: 12, bottom: 12, left: `calc(${t * 100}% - 7px)`, width: 1.5, borderRadius: 1, background: "var(--faint)" }} />
      <span style={{ position: "relative", color: C.sub, flex: 1 }}>{label}</span>
      <span style={{ position: "relative", fontWeight: W_UI, fontVariantNumeric: "tabular-nums" }}>
        {value}
        {unit}
      </span>
    </div>
  );
}

// ---------- details under the stage ----------
// written by hand: the first Intl date format of a session costs a noticeable moment on a phone
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = (t: number) => {
  const d = new Date(t);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
function Details({ item, wide }: { item: Item; wide: boolean }) {
  const room = allRooms().map.get(item.room)?.name ?? "Unsorted";
  const [linkEdit, setLinkEdit] = useState(false);
  const remove = () => {
    setUi({ fullId: null });
    const gone = deleteItems([item.id]);
    toast(`${item.name} deleted`, undefined, "warn", { label: "Undo", run: () => restoreItems(gone) });
  };
  const fact = (k: string, v: ReactNode) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "12px 0", borderTop: `1px solid ${C.line}`, fontSize: 14 }}>
      <span style={{ color: C.sub }}>{k}</span>
      <span style={{ fontWeight: W_UI, textAlign: "right" }}>{v}</span>
    </div>
  );
  return (
    <div style={{ marginTop: 14, padding: 6, borderRadius: wide ? 40 : 30, background: C.stage }}>
      <div style={{ borderRadius: wide ? 34 : 24, background: "var(--surface)", padding: wide ? "30px 32px" : "22px 18px", display: "grid", gridTemplateColumns: wide ? "1.4fr 1fr" : "1fr", gap: wide ? 48 : 20 }}>
        <div>
          <h1 className="type-section" style={{ margin: 0, overflowWrap: "anywhere" }}>{item.name}</h1>
          <p style={{ margin: "10px 0 0", fontSize: 15, lineHeight: 1.6, color: C.sub, whiteSpace: "pre-wrap" }}>{item.notes || `A ${kindLabel(item.kind)} component in ${room}.`}</p>
          {item.tags.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 16 }}>
              {item.tags.map((t) => (
                <span key={t} style={{ height: 28, padding: "0 11px", borderRadius: 999, background: C.row, fontSize: 13, display: "inline-flex", alignItems: "center", color: "var(--chip-ink)" }}>
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
        <div>
          <button
            onClick={() => setUi({ roomMove: [item.id] })}
            aria-label={`Warehouse: ${room}. Move to another warehouse`}
            style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "12px 0", border: "none", borderTop: `1px solid ${C.line}`, background: "none", fontFamily: FONT, fontSize: 14, color: "var(--ink)", cursor: "pointer", textAlign: "left" }}
          >
            <span style={{ color: C.sub }}>Warehouse</span>
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: W_UI }}>
              {room}
              <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: C.row, fontSize: 12.5, display: "inline-flex", alignItems: "center", color: "var(--chip-ink)" }}>Move</span>
            </span>
          </button>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "8px 0", borderTop: `1px solid ${C.line}`, fontSize: 14 }}>
            <span style={{ color: C.sub }}>Link</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
              {item.link && (
                <a href={item.link} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0, fontWeight: W_UI, color: "var(--ink)", textDecoration: "none" }}>
                  <RI name="link" size={16} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{linkLabel(item.link)}</span>
                </a>
              )}
              <button onClick={() => setLinkEdit(true)} style={{ height: 30, padding: "0 11px", flex: "none", borderRadius: 999, border: "none", background: C.row, color: "var(--chip-ink)", fontFamily: FONT, fontSize: 12.5, cursor: "pointer" }}>
                {item.link ? "Edit" : "Add"}
              </button>
            </span>
          </div>
          {fact("Type", kindLabel(item.kind))}
          {fact("Made for", item.viewport === "mobile" ? "Phone" : item.viewport === "tablet" ? "Tablet" : item.viewport === "square" ? "Logo" : "Desktop")}
          {fact("Added", day(item.createdAt))}
          {fact("Copied", `${item.uses} time${item.uses === 1 ? "" : "s"}`)}
          <button onClick={remove} style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, border: "none", background: "none", padding: "6px 0", color: "#d4342c", fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer" }}>
            <Ico name="trash" size={16} color="#d4342c" /> Delete component
          </button>
        </div>
      </div>
      <AnimatePresence>{linkEdit && <LinkSheet key="link" item={item} onClose={() => setLinkEdit(false)} />}</AnimatePresence>
    </div>
  );
}

/** "x.com/@name": the site and, where it's one, the account. */
export function linkLabel(link: string) {
  const host = hostOf(link);
  try {
    const first = new URL(link).pathname.split("/").filter(Boolean)[0];
    if (first && /^(x\.com|twitter\.com|instagram\.com|dribbble\.com|behance\.net|threads\.net|tiktok\.com|youtube\.com|github\.com|codepen\.io|linkedin\.com)$/.test(host) && !/^(i|p|in|status|watch|shots|reel)$/.test(first))
      return `${host} · ${first.startsWith("@") ? first : "@" + first}`;
  } catch {
    /* plain host */
  }
  return host;
}

function LinkSheet({ item, onClose }: { item: Item; onClose: () => void }) {
  const [v, setV] = useState(item.link ?? "");
  const [err, setErr] = useState<string | null>(null);
  const save = () => {
    if (!v.trim()) {
      if (item.link) updateItem(item.id, { link: undefined });
      return onClose();
    }
    const c = cleanLink(v);
    if (!c) return setErr("That doesn't look like a link.");
    updateItem(item.id, { link: c });
    toast("Link saved", linkLabel(c), "ok");
    onClose();
  };
  return (
    <BottomSheet title={item.link ? "Edit link" : "Add a link"} text="Where you saw it. Optional." primary={{ label: "Save", tone: "dark", run: save }} onClose={onClose} z={470}>
      <div style={{ marginTop: 18 }}>
        <MdField label="Link" value={v} onChange={(x) => (setV(x), setErr(null))} error={err} hint={item.link ? "Empty it to remove the link" : "Like a post on X"} autoFocus />
      </div>
    </BottomSheet>
  );
}

// ---------- small pieces ----------
/** One button of the stage's floating bar: an animated Jiggicon that moves when pressed. */
function StageBtn({ name, glyph, ri, claude, label, onClick, on, outline }: { name?: JName; glyph?: string; ri?: string; claude?: boolean; label: string; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; on?: boolean; outline?: boolean }) {
  return (
    <motion.button
      whileTap={{ scale: 0.88 }}
      aria-label={label}
      aria-pressed={on}
      title={label}
      onClick={onClick}
      style={{ width: 46, height: 46, borderRadius: 999, border: "none", background: "var(--stage-btn)", boxShadow: "0 4px 14px rgba(0,0,0,0.08)", color: on ? "#3fb653" : "var(--ink)", display: "grid", placeItems: "center", cursor: "pointer" }}
    >
      {claude ? <ClaudeMark size={22} /> : ri ? <RI name={ri} size={22} /> : glyph ? <Glyph name={glyph} size={glyph === "more" ? 24 : 21} stroke={glyph === "more" ? 3.6 : 2.1} /> : name ? <J name={name} size={22} outline={outline} /> : null}
    </motion.button>
  );
}

function Round({ name, label, onClick }: { name: string; label: string; onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{ width: 36, height: 36, borderRadius: 999, border: "none", background: "var(--stage-btn)", display: "grid", placeItems: "center", cursor: "pointer" }}
    >
      <Ico name={name} size={name === "play" ? 14 : 17} color="var(--ink)" stroke={2} />
    </motion.button>
  );
}

function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[] }) {
  return (
    <div style={{ display: "flex", padding: 3, borderRadius: 999, background: "var(--raised-2)", pointerEvents: "auto" }}>
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          style={{ position: "relative", height: 32, padding: "0 15px", borderRadius: 999, border: "none", background: "none", fontFamily: FONT, fontSize: 14, fontWeight: W_UI, color: value === o.id ? C.ink : C.sub, cursor: "pointer" }}
        >
          {value === o.id && <motion.span layoutId="seg" transition={{ type: "spring", stiffness: 500, damping: 38 }} style={{ position: "absolute", inset: 0, borderRadius: 999, background: "var(--thumb)", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }} />}
          <span style={{ position: "relative" }}>{o.label}</span>
        </button>
      ))}
    </div>
  );
}
