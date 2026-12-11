import { useEffect, useRef, useState } from "react";
import { CONFIG } from "./config";
import { rigState } from "./state";
import { stageSize } from "../ui/kit";

/** Dots for every tile and a frame for what you can see; shows while you drag or focus. */
export function MiniMap({ gridDims, totalItems, isZoomedIn, cols: colsProp }: { gridDims: { width: number; height: number }; totalItems: number; isZoomedIn: boolean; cols: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const zoomRef = useRef(1);
  const centerRef = useRef({ x: 0.5, y: 0.5 });
  const opacityRef = useRef(0);
  const [mapWidthPercent, setMapWidthPercent] = useState(8);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const aspectRatio = gridDims.width / Math.max(0.001, gridDims.height);
  const dpr = window.devicePixelRatio || 1;

  useEffect(() => {
    const update = () => {
      const widthPercent = window.innerWidth < 480 ? 20 : window.innerWidth < 768 ? 15 : 8;
      setMapWidthPercent(widthPercent);
      const width = (window.innerWidth * widthPercent) / 100;
      setDimensions({ width, height: width / aspectRatio });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [aspectRatio]);

  const cols = colsProp;
  const rows = Math.max(1, Math.ceil(totalItems / cols));

  useEffect(() => {
    let rafId = 0;
    const draw = () => {
      rafId = requestAnimationFrame(draw);
      const box = containerRef.current;
      const canvas = canvasRef.current;
      if (!box || !canvas) return;
      const isMobile = window.innerWidth < 768;
      const isActive = rigState.isDragging || rigState.activeId !== null;
      const shouldShow = isMobile ? isActive && isZoomedIn : isActive;
      opacityRef.current += ((shouldShow ? 1 : 0) - opacityRef.current) * 0.1;
      box.style.opacity = String(opacityRef.current);
      if (opacityRef.current < 0.02) return;

      const isFocused = rigState.activeId !== null;
      let tx = 0.5,
        ty = 0.5;
      if (isFocused) {
        const id = rigState.activeId!;
        tx = ((id % cols) + 0.5) / cols;
        ty = (Math.floor(id / cols) + 0.5) / rows;
      }
      zoomRef.current += ((isFocused ? 2.5 : 1) - zoomRef.current) * 0.08;
      centerRef.current.x += (tx - centerRef.current.x) * 0.08;
      centerRef.current.y += (ty - centerRef.current.y) * 0.08;

      const ctx = canvas.getContext("2d")!;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      const zoom = zoomRef.current;
      ctx.translate(w / 2, h / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-centerRef.current.x * w, -centerRef.current.y * h);
      const baseDot = Math.max(w, h) * 0.015;
      for (let i = 0; i < totalItems; i++) {
        const nX = ((i % cols) + 0.5) / cols;
        const nY = (Math.floor(i / cols) + 0.5) / rows;
        const sel = rigState.activeId === i;
        ctx.beginPath();
        ctx.arc(nX * w, nY * h, sel ? baseDot * 2 : baseDot, 0, Math.PI * 2);
        ctx.fillStyle = sel ? "#FFB000" : "rgba(255, 255, 255, 0.4)";
        ctx.fill();
      }
      if (!isFocused) {
        const offX = -rigState.current.x / gridDims.width;
        const offY = rigState.current.y / gridDims.height;
        const viewH = 2 * Math.tan((45 * Math.PI) / 360) * 10;
        const st = stageSize();
        const viewW = viewH * (st.w / st.h);
        const rw = Math.min(viewW / gridDims.width, 1) * w;
        const rh = Math.min(viewH / gridDims.height, 1) * h;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
        ctx.lineWidth = 1.5 / zoom;
        ctx.strokeRect((0.5 + offX) * w - rw / 2, (0.5 + offY) * h - rh / 2, rw, rh);
      }
      ctx.restore();
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [gridDims, cols, rows, totalItems, isZoomedIn]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        bottom: "2vh",
        right: "2vw",
        width: `${mapWidthPercent}vw`,
        aspectRatio: String(aspectRatio),
        background: "rgba(0,0,0,0.4)",
        backdropFilter: "blur(10px)",
        opacity: 0,
        border: "1px solid rgba(255,255,255,0.2)",
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 100,
      }}
    >
      <canvas ref={canvasRef} width={dimensions.width * dpr} height={dimensions.height * dpr} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
