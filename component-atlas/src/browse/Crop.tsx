import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { isCropped, type Crop } from "../lib/clips";
import { FONT, W_UI } from "../ui/kit";
import { Ico } from "./icons";

// Cropping a motion video. The file is never re-made: the clip keeps the part you chose (as
// fractions of the frame) and every place that shows it shows only that part. So it's instant,
// loses nothing, and can be changed or undone any time.

/** Show media cropped, filling its parent: "cover" fills it, "contain" fits inside it. */
export function Framed({ crop, w, h, fit, children }: { crop?: Crop | null; w?: number; h?: number; fit: "cover" | "contain"; children: (style: CSSProperties) => ReactNode }) {
  if (!isCropped(crop) || !w || !h) return <>{children({ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit })}</>;
  const r = (crop.w * w) / (crop.h * h);
  const size: CSSProperties =
    fit === "contain"
      ? { width: `min(100cqw, calc(100cqh * ${r}))`, height: `min(100cqh, calc(100cqw / ${r}))` }
      : { width: `max(100cqw, calc(100cqh * ${r}))`, height: `max(100cqh, calc(100cqw / ${r}))` };
  return (
    <div style={{ position: "absolute", inset: 0, containerType: "size", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", overflow: "hidden", ...size }}>
        {children({
          position: "absolute",
          left: `${(-crop.x / crop.w) * 100}%`,
          top: `${(-crop.y / crop.h) * 100}%`,
          width: `${100 / crop.w}%`,
          height: `${100 / crop.h}%`,
          maxWidth: "none",
          objectFit: "fill",
        })}
      </div>
    </div>
  );
}

const FULL: Crop = { x: 0, y: 0, w: 1, h: 1 };
const MIN = 0.08;
const RATIOS: { label: string; a: number | null }[] = [
  { label: "Free", a: null },
  { label: "9:16", a: 9 / 16 },
  { label: "4:5", a: 4 / 5 },
  { label: "1:1", a: 1 },
  { label: "16:9", a: 16 / 9 },
];
type Grip = "move" | "draw" | "nw" | "ne" | "sw" | "se" | "n" | "s" | "e" | "w";
const PAD = 22; // room around the picture, so a corner at its edge can still be grabbed
const REACH = 34; // how near (px) a finger must land to a corner or a side to grab it
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Full screen, black: drag the frame, its corners or its sides; pick a shape; Done keeps it. */
export function CropEditor({ src, initial, onDone, onCancel, picture }: { src: string | null; initial?: Crop | null; onDone: (crop: Crop | null, w: number, h: number) => void; onCancel: () => void; picture?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [crop, setCrop] = useState<Crop>(initial ?? FULL);
  const [ratio, setRatio] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ grip: Grip; px: number; py: number; c: Crop; fx: number; fy: number } | null>(null);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // a phone app around the page (a sheet that pulls down, a swipe back) must not take the finger
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const stop = (e: TouchEvent) => e.cancelable && e.preventDefault();
    el.addEventListener("touchstart", stop, { passive: false });
    el.addEventListener("touchmove", stop, { passive: false });
    return () => {
      el.removeEventListener("touchstart", stop);
      el.removeEventListener("touchmove", stop);
    };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && (e.stopImmediatePropagation(), onCancel());
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onCancel]);

  // where the video sits on screen
  const s = dims.w && box.w ? Math.min((box.w - PAD * 2) / dims.w, (box.h - PAD * 2) / dims.h) : 0;
  const dw = dims.w * s;
  const dh = dims.h * s;
  const ox = (box.w - dw) / 2;
  const oy = (box.h - dh) / 2;
  // h = w * k keeps the chosen shape (in pixels of the video)
  const k = ratio && dims.w ? dims.w / (dims.h * ratio) : 0;

  const pickRatio = (a: number | null) => {
    setRatio(a);
    if (!a || !dims.w) return;
    const kk = dims.w / (dims.h * a);
    // the biggest frame of that shape that still fits, around the middle of the current one
    let w = Math.min(1, 1 / kk, Math.max(crop.w, crop.h / kk));
    let h = w * kk;
    if (h > 1) (h = 1), (w = 1 / kk);
    const cx = crop.x + crop.w / 2;
    const cy = crop.y + crop.h / 2;
    setCrop({ x: clamp(cx - w / 2, 0, 1 - w), y: clamp(cy - h / 2, 0, 1 - h), w, h });
  };

  // One surface takes every touch: near a corner it resizes from there, near a side it stretches that
  // side, inside it moves the frame; on a whole (uncropped) picture a drag draws a new frame.
  const gripAt = (x: number, y: number): Grip | null => {
    const L = ox + crop.x * dw, T = oy + crop.y * dh, R = L + crop.w * dw, B = T + crop.h * dh;
    const corners: [Grip, number, number][] = [["nw", L, T], ["ne", R, T], ["sw", L, B], ["se", R, B]];
    let best: Grip | null = null;
    let bestD = REACH;
    for (const [g, cx, cy] of corners) {
      const d = Math.hypot(x - cx, y - cy);
      if (d < bestD) (bestD = d), (best = g);
    }
    if (best) return best;
    const inX = x > L - REACH && x < R + REACH;
    const inY = y > T - REACH && y < B + REACH;
    if (!ratio) {
      if (inY && Math.abs(x - L) < REACH * 0.8) return "w";
      if (inY && Math.abs(x - R) < REACH * 0.8) return "e";
      if (inX && Math.abs(y - T) < REACH * 0.8) return "n";
      if (inX && Math.abs(y - B) < REACH * 0.8) return "s";
    }
    if (x > L && x < R && y > T && y < B) return isCropped(crop) ? "move" : "draw";
    if (x > ox && x < ox + dw && y > oy && y < oy + dh) return "draw";
    return null;
  };
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dw || (e.pointerType === "mouse" && e.button !== 0)) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const grip = gripAt(x, y);
    if (!grip) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { grip, px: e.clientX, py: e.clientY, c: crop, fx: clamp((x - ox) / dw, 0, 1), fy: clamp((y - oy) / dh, 0, 1) };
    setDragging(true);
  };
  const move = (e: React.PointerEvent) => {
    const st = start.current;
    if (!st || !dw) return;
    const dx = (e.clientX - st.px) / dw;
    const dy = (e.clientY - st.py) / dh;
    const c = st.c;
    const g = st.grip;
    if (g === "move") return setCrop({ ...c, x: clamp(c.x + dx, 0, 1 - c.w), y: clamp(c.y + dy, 0, 1 - c.h) });
    if (g === "draw") {
      // from where the finger landed to where it is now
      const px = clamp(st.fx + dx, 0, 1);
      const py = clamp(st.fy + dy, 0, 1);
      if (Math.abs(px - st.fx) < 0.02 && Math.abs(py - st.fy) < 0.02) return;
      const left = px < st.fx;
      const top = py < st.fy;
      let w = Math.max(MIN, Math.abs(px - st.fx));
      let h = Math.max(MIN, Math.abs(py - st.fy));
      const roomW = left ? st.fx : 1 - st.fx;
      const roomH = top ? st.fy : 1 - st.fy;
      if (k) {
        w = clamp(Math.max(w, h / k), MIN, Math.min(roomW, roomH / k));
        h = w * k;
      } else {
        w = Math.min(w, roomW);
        h = Math.min(h, roomH);
      }
      return setCrop({ x: clamp(left ? st.fx - w : st.fx, 0, 1 - w), y: clamp(top ? st.fy - h : st.fy, 0, 1 - h), w, h });
    }
    if (g.length === 2) {
      // a corner: the opposite one stays put
      const left = g.includes("w");
      const top = g.includes("n");
      const ax = left ? c.x + c.w : c.x;
      const ay = top ? c.y + c.h : c.y;
      const px = (left ? c.x : c.x + c.w) + dx;
      const py = (top ? c.y : c.y + c.h) + dy;
      const roomW = left ? ax : 1 - ax;
      const roomH = top ? ay : 1 - ay;
      let w = left ? ax - px : px - ax;
      let h = top ? ay - py : py - ay;
      if (k) {
        w = clamp(Math.max(w, h / k), MIN, Math.min(roomW, roomH / k));
        h = w * k;
      } else {
        w = clamp(w, MIN, roomW);
        h = clamp(h, MIN, roomH);
      }
      return setCrop({ x: left ? ax - w : ax, y: top ? ay - h : ay, w, h });
    }
    // a side (free shape only)
    if (g === "w") {
      const x = clamp(c.x + dx, 0, c.x + c.w - MIN);
      return setCrop({ ...c, x, w: c.x + c.w - x });
    }
    if (g === "e") return setCrop({ ...c, w: clamp(c.w + dx, MIN, 1 - c.x) });
    if (g === "n") {
      const y = clamp(c.y + dy, 0, c.y + c.h - MIN);
      return setCrop({ ...c, y, h: c.y + c.h - y });
    }
    return setCrop({ ...c, h: clamp(c.h + dy, MIN, 1 - c.y) });
  };
  const up = () => {
    start.current = null;
    setDragging(false);
  };

  const rect = { left: ox + crop.x * dw, top: oy + crop.y * dh, width: crop.w * dw, height: crop.h * dh };
  const corner = (g: Grip, at: CSSProperties, bars: CSSProperties[]) => (
    <div key={g} aria-hidden style={{ position: "absolute", width: 44, height: 44, ...at, pointerEvents: "none" }}>
      {bars.map((b, i) => (
        <span key={i} style={{ position: "absolute", background: "#fff", borderRadius: 2, ...b }} />
      ))}
    </div>
  );
  const side = (g: Grip, at: CSSProperties, bar: CSSProperties) => (
    <div key={g} aria-hidden style={{ position: "absolute", ...at, pointerEvents: "none", display: "grid", placeItems: "center" }}>
      <span style={{ background: "#fff", borderRadius: 3, ...bar }} />
    </div>
  );
  const T = 4; // corner bar thickness
  const L = 22; // corner bar length
  const pill = (on: boolean) => ({ height: 34, padding: "0 13px", borderRadius: 999, border: "none", background: on ? "#fff" : "rgba(255,255,255,0.12)", color: on ? "#000" : "#fff", fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer", flex: "none" }) as const;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      role="dialog"
      aria-label={picture ? "Crop picture" : "Crop video"}
      // it lives in a portal: touches here must not reach the page it was opened from
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      style={{ position: "fixed", inset: 0, zIndex: 560, background: "#000", color: "#fff", display: "flex", flexDirection: "column", fontFamily: FONT, userSelect: "none", WebkitUserSelect: "none" }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "max(12px, env(safe-area-inset-top)) 14px 8px" }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onCancel} aria-label="Cancel" style={{ width: 44, height: 44, borderRadius: 999, border: "none", background: "rgba(255,255,255,0.12)", display: "grid", placeItems: "center", cursor: "pointer" }}>
          <Ico name="x" size={20} color="#fff" stroke={2.2} />
        </motion.button>
        <div style={{ flex: 1, fontSize: 18, fontWeight: 650 }}>Crop</div>
        <motion.button whileTap={{ scale: 0.94 }} onClick={() => (setCrop(FULL), setRatio(null))} disabled={!isCropped(crop)} style={{ ...pill(false), opacity: isCropped(crop) ? 1 : 0.4 }}>
          Reset
        </motion.button>
      </div>

      <div
        ref={stage}
        aria-label="Crop area"
        onPointerDown={down}
        onPointerMove={(e) => {
          move(e);
          if (!start.current && e.pointerType === "mouse" && dw) {
            const r = e.currentTarget.getBoundingClientRect();
            const g = gripAt(e.clientX - r.left, e.clientY - r.top);
            e.currentTarget.style.cursor = !g ? "default" : g === "move" ? "move" : g === "draw" ? "crosshair" : g === "n" || g === "s" ? "ns-resize" : g === "e" || g === "w" ? "ew-resize" : `${g}-resize`;
          }
        }}
        onPointerUp={up}
        onPointerCancel={up}
        style={{ flex: 1, minHeight: 0, position: "relative", margin: "8px 0", overflow: "hidden", touchAction: "none", overscrollBehavior: "contain" }}
      >
        {src && picture && (
          <img
            src={src}
            alt=""
            draggable={false}
            onLoad={(e) => setDims({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            style={{ position: "absolute", left: ox, top: oy, width: dw || "100%", height: dh || "100%", objectFit: "fill", pointerEvents: "none" }}
          />
        )}
        {src && !picture && (
          <video
            src={src}
            muted
            loop
            autoPlay
            playsInline
            onLoadedMetadata={(e) => setDims({ w: e.currentTarget.videoWidth, h: e.currentTarget.videoHeight })}
            style={{ position: "absolute", left: ox, top: oy, width: dw || "100%", height: dh || "100%", objectFit: "fill", pointerEvents: "none" }}
          />
        )}
        {dw > 0 && (
          <div
            aria-label="Crop frame"
            style={{ position: "absolute", ...rect, boxShadow: "0 0 0 9999px rgba(0,0,0,0.62)", outline: "1.5px solid rgba(255,255,255,0.9)", pointerEvents: "none" }}
          >
            {/* thirds, while you move it */}
            {dragging &&
              [1, 2].map((i) => (
                <span key={i}>
                  <span style={{ position: "absolute", left: `${(i * 100) / 3}%`, top: 0, bottom: 0, width: 1, background: "rgba(255,255,255,0.4)" }} />
                  <span style={{ position: "absolute", top: `${(i * 100) / 3}%`, left: 0, right: 0, height: 1, background: "rgba(255,255,255,0.4)" }} />
                </span>
              ))}
            {corner("nw", { left: -T, top: -T }, [{ left: 0, top: 0, width: L, height: T }, { left: 0, top: 0, width: T, height: L }])}
            {corner("ne", { right: -T, top: -T }, [{ right: 0, top: 0, width: L, height: T }, { right: 0, top: 0, width: T, height: L }])}
            {corner("sw", { left: -T, bottom: -T }, [{ left: 0, bottom: 0, width: L, height: T }, { left: 0, bottom: 0, width: T, height: L }])}
            {corner("se", { right: -T, bottom: -T }, [{ right: 0, bottom: 0, width: L, height: T }, { right: 0, bottom: 0, width: T, height: L }])}
            {!ratio && rect.width > 120 && side("n", { left: "50%", top: -18, width: 56, height: 36, marginLeft: -28 }, { width: 26, height: T })}
            {!ratio && rect.width > 120 && side("s", { left: "50%", bottom: -18, width: 56, height: 36, marginLeft: -28 }, { width: 26, height: T })}
            {!ratio && rect.height > 120 && side("w", { top: "50%", left: -18, height: 56, width: 36, marginTop: -28 }, { height: 26, width: T })}
            {!ratio && rect.height > 120 && side("e", { top: "50%", right: -18, height: 56, width: 36, marginTop: -28 }, { height: 26, width: T })}
          </div>
        )}
      </div>

      <div style={{ padding: "10px 16px max(16px, env(safe-area-inset-bottom))", display: "grid", gap: 14, maxWidth: 720, width: "100%", margin: "0 auto" }}>
        <div style={{ display: "flex", gap: 6, overflowX: "auto", justifyContent: "center" }}>
          {RATIOS.map((r) => (
            <motion.button key={r.label} whileTap={{ scale: 0.94 }} onClick={() => pickRatio(r.a)} aria-pressed={ratio === r.a} style={pill(ratio === r.a)}>
              {r.label}
            </motion.button>
          ))}
        </div>
        <div style={{ textAlign: "center", fontSize: 13, opacity: 0.6 }}>{dims.w ? `${Math.round(crop.w * dims.w)} × ${Math.round(crop.h * dims.h)}` : picture ? "Loading the picture…" : "Loading the video…"}</div>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => onDone(isCropped(crop) ? crop : null, dims.w, dims.h)}
          disabled={!dims.w}
          style={{ height: 52, borderRadius: 16, border: "none", background: "#fff", color: "#000", fontFamily: FONT, fontSize: 16, fontWeight: W_UI, cursor: "pointer", opacity: dims.w ? 1 : 0.5 }}
        >
          Done
        </motion.button>
      </div>
    </motion.div>,
    document.body,
  );
}
