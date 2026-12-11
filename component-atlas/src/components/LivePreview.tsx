import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { buildSrcDoc, type PreviewBg } from "../lib/preview";
import { tailwindFor } from "../lib/tailwind";
import type { Item, Viewport } from "../types";
import { setBroken } from "../lib/store";

// ---- one message listener for every preview frame ----
type Status = "loading" | "ready" | "error";
type Handler = (type: string, message: string) => void;
const handlers = new Map<string, Handler>();
if (typeof window !== "undefined") {
  window.addEventListener("message", (e) => {
    const d = e.data;
    if (!d || d.__atlas !== 1) return;
    handlers.get(d.token)?.(d.type, d.message);
  });
}
let tokenSeq = 0;

// ---- thumbnail loading queue: only a few frames boot at the same time ----
const MAX_BOOTING = 10;
let booting = 0;
const waiting: (() => void)[] = [];
function acquire(cb: () => void) {
  if (booting < MAX_BOOTING) {
    booting++;
    cb();
  } else waiting.push(cb);
}
function release() {
  booting = Math.max(0, booting - 1);
  const next = waiting.shift();
  if (next) {
    booting++;
    next();
  }
}
function cancel(cb: () => void) {
  const i = waiting.indexOf(cb);
  if (i >= 0) waiting.splice(i, 1);
}

export const VIEWPORTS: Record<Viewport, { w: number; h: number; label: string }> = {
  mobile: { w: 390, h: 844, label: "Mobile" },
  tablet: { w: 820, h: 1100, label: "Tablet" },
  desktop: { w: 1280, h: 800, label: "Desktop" },
};

interface Props {
  item: Pick<Item, "id" | "code" | "kind" | "layout">;
  viewport: Viewport;
  bg?: PreviewBg;
  /** Scaled-down, non-interactive card preview. */
  thumb?: boolean;
  /** Changing it reloads the frame (replay animations). */
  replay?: number;
  className?: string;
  onStatus?: (s: Status, message?: string) => void;
  /** When false the frame is not mounted (thumb queue / off-screen). */
  active?: boolean;
  reportBroken?: boolean;
}

export function LivePreview({ item, viewport, bg = "dark", thumb, replay = 0, className = "", onStatus, active = true, reportBroken = true }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [status, setStatus] = useState<Status>("loading");
  const [slot, setSlot] = useState(!thumb);
  const token = useMemo(() => `t${++tokenSeq}`, []);
  const vp = VIEWPORTS[viewport];

  const [css, setCss] = useState<{ code: string; css: string } | null>(null);
  useEffect(() => {
    let live = true;
    tailwindFor(item.code).then((c) => live && setCss({ code: item.code, css: c }));
    return () => {
      live = false;
    };
  }, [item.code]);
  const cssReady = css?.code === item.code ? css.css : css?.css ?? null;

  const srcDoc = useMemo(
    () => (cssReady === null ? "" : buildSrcDoc(item, { bg, token, thumb, css: cssReady })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item.code, item.kind, item.layout, bg, token, thumb, replay, cssReady],
  );

  // Measure the box so the virtual viewport can be scaled into it.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Thumbnails wait in a queue for a boot slot; the slot frees as soon as the frame reports in.
  const held = useRef<null | (() => void)>(null);
  const free = () => {
    if (held.current) {
      held.current = null;
      release();
    }
  };
  useEffect(() => {
    if (!thumb) return;
    if (!active) {
      setSlot(false);
      return;
    }
    const grant = () => {
      held.current = grant;
      setSlot(true);
    };
    acquire(grant);
    const timeout = setTimeout(free, 4000);
    return () => {
      clearTimeout(timeout);
      cancel(grant);
      free();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thumb, active]);

  useEffect(() => {
    setStatus("loading");
    onStatus?.("loading");
    // Safety net: never leave a frame invisible if its ready signal goes missing.
    const fallback = setTimeout(() => setStatus((s) => (s === "loading" ? "ready" : s)), 6000);
    handlers.set(token, (type, message) => {
      if (type === "ready" || type === "error") free();
      if (type === "ready") {
        setStatus((s) => (s === "error" ? s : "ready"));
        onStatus?.("ready");
        if (reportBroken) setBroken(item.id, false);
      } else if (type === "error") {
        setStatus("error");
        onStatus?.("error", message);
        if (reportBroken) setBroken(item.id, true);
      }
    });
    return () => {
      clearTimeout(fallback);
      handlers.delete(token);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [srcDoc, token]);

  // Fit the virtual viewport inside the box.
  let scale = 1;
  let w = size.w;
  let h = size.h;
  if (thumb || viewport !== "desktop") {
    w = vp.w;
    h = thumb ? vp.h : Math.max(size.h, 200);
    if (thumb) {
      scale = Math.min(size.w / vp.w, size.h / vp.h) * (viewport === "desktop" ? 1 : 0.88);
      if (viewport === "desktop") {
        scale = size.w / vp.w; // fill the width; crop the bottom
        h = size.h / scale;
      }
    } else {
      scale = Math.min(1, size.w / vp.w);
      h = size.h / scale;
    }
  }

  const framed = !thumb && viewport !== "desktop";

  return (
    <div ref={box} className={"relative overflow-hidden " + className}>
      {size.w > 0 && srcDoc && (thumb ? slot : true) && (
        <motion.div
          initial={false}
          animate={{ opacity: status === "loading" && thumb ? 0 : 1 }}
          transition={{ duration: 0.35 }}
          className="absolute left-1/2 top-0 origin-top"
          style={{
            width: w,
            height: h,
            transform: `translateX(-50%) scale(${scale})`,
            top: thumb && viewport !== "desktop" ? (size.h - vp.h * scale) / 2 : 0,
            borderRadius: thumb && viewport !== "desktop" ? 46 : undefined,
            overflow: thumb && viewport !== "desktop" ? "hidden" : undefined,
            boxShadow: thumb && viewport !== "desktop" ? "0 0 0 6px #1e2335, 0 30px 80px -20px #000" : undefined,
          }}
        >
          <iframe
            key={srcDoc.length + ":" + replay}
            title={"preview " + item.id}
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            srcDoc={srcDoc}
            loading={thumb ? "lazy" : undefined}
            tabIndex={thumb ? -1 : 0}
            className={
              "block h-full w-full border-0 bg-transparent " +
              (thumb ? "pointer-events-none " : "") +
              (framed ? "rounded-[28px] ring-1 ring-fg/10 shadow-2xl " : "")
            }
          />
        </motion.div>
      )}
      {status === "loading" && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-fg/15 border-t-white/60" />
        </div>
      )}
    </div>
  );
}
