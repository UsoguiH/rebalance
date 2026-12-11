import { useEffect, useMemo, useRef, useState } from "react";
import { CONFIG } from "./config";
import { rigState } from "./state";
import { buildSrcDoc, type PreviewBg } from "../lib/preview";
import { tailwindFor } from "../lib/tailwind";
import { POSTER_DIMS, usePoster } from "../lib/posters";
import type { Item } from "../types";
import { STAGE_TOP } from "../ui/kit";

/**
 * When a tile is focused and the camera has settled, the real component takes the
 * picture's place: same spot, same crop, now running and clickable.
 */
export function FocusLive({ item, bg }: { item: Item | null; bg: PreviewBg }) {
  const box = useRef<HTMLDivElement>(null);
  const [settled, setSettled] = useState(false);
  const [ready, setReady] = useState(false);
  const poster = usePoster(item ?? undefined, bg, 20);
  const [css, setCss] = useState<string | null>(null);
  const token = useMemo(() => "focus" + Math.random().toString(36).slice(2), [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setReady(false);
    setCss(null);
    if (!item) return;
    let live = true;
    tailwindFor(item.code).then((c) => live && setCss(c));
    return () => {
      live = false;
    };
  }, [item]);

  useEffect(() => {
    const on = (e: MessageEvent) => {
      const d = e.data;
      if (d && d.__atlas === 1 && d.token === token && (d.type === "ready" || d.type === "error")) setTimeout(() => setReady(true), 120);
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [token]);

  // follow the camera every frame; show only once the zoom has landed
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = box.current;
      const ok = !!item && rigState.activeId !== null && Math.abs(rigState.camZ - CONFIG.zoomIn) < 0.35 && rigState.current.distanceTo(rigState.target) < 0.03 && !rigState.isDragging;
      setSettled((s) => (s === ok ? s : ok));
      if (!el || !item) return;
      const dist = rigState.camZ - 2; // the focused tile floats 2 units forward
      const pxPerUnit = (window.innerHeight - STAGE_TOP) / (2 * Math.tan((45 * Math.PI) / 360) * dist);
      const k = CONFIG.focusScale * pxPerUnit * 1.012;
      el.style.width = rigState.activeDims.w * k + "px";
      el.style.height = rigState.activeDims.h * k + "px";
      el.style.borderRadius = (item.viewport === "mobile" ? 0.12 : 0.07) * k + "px";
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [item]);

  if (!item) return null;
  const vp = POSTER_DIMS[item.viewport];
  const crop = poster.crop ?? { x: 0, y: 0, w: vp.w, h: vp.h };
  const show = settled && ready;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[5] grid place-items-center" style={{ top: STAGE_TOP }}>
      <div
        ref={box}
        className="relative overflow-hidden"
        style={{ opacity: show ? 1 : 0, transition: show ? "opacity .35s ease" : "opacity .08s", pointerEvents: show ? "auto" : "none" }}
      >
        {css !== null && (
          <FrameFit key={token} crop={crop} vp={vp} srcDoc={buildSrcDoc(item, { bg, token, css })} />
        )}
      </div>
    </div>
  );
}

/** The full-size frame, scaled and shifted so the poster's crop fills the box. */
function FrameFit({ crop, vp, srcDoc }: { crop: { x: number; y: number; w: number; h: number }; vp: { w: number; h: number }; srcDoc: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => setS(el.clientWidth / crop.w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [crop.w]);
  return (
    <div ref={ref} className="absolute left-0 top-0 origin-top-left" style={{ width: vp.w, height: vp.h, transform: `scale(${s}) translate(${-crop.x}px, ${-crop.y}px)` }}>
      <iframe title="live" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" srcDoc={srcDoc} className="block h-full w-full border-0" />
    </div>
  );
}
