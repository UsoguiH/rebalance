import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { Card } from "./state";
import { matchesFilter } from "./state";
import { POSTER_DIMS, usePoster } from "../lib/posters";
import { buildSrcDoc, type PreviewBg } from "../lib/preview";
import { tailwindFor } from "../lib/tailwind";
import { FONT, useWide } from "../ui/kit";

/**
 * The bubble cloud: every component is a round picture, packed in rings around the middle.
 * Whatever sits in the middle swells into the big bubble and its neighbours make room
 * (like a watch's app cloud). Drag or scroll to travel; let go and the nearest bubble
 * glides into the middle. Tap a bubble to bring it forward as a clear card that plays live.
 */

type Props = {
  items: Card[];
  filter: string;
  bg: PreviewBg;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Tap on the card that's already forward. */
  onOpen: (c: Card) => void;
  /** 1 = normal, >1 = closer. */
  zoom: number;
  /** Changes when a new shelf arrives: the bubbles pop in again. */
  entry: string;
  onInteract?: () => void;
};

type Slot = { x: number; y: number; ring: number };
type Live = { x: number; y: number; w: number; h: number; r: number; o: number; lo: number };

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const backOut = (t: number) => {
  const c = 1.5;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

/** Hexagonal rings around the middle, each ring walked from the top, clockwise. Spacing 1. */
function hexSlots(n: number): Slot[] {
  const out: Slot[] = [{ x: 0, y: 0, ring: 0 }];
  const dirs = [
    [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1],
  ];
  for (let r = 1; out.length < n; r++) {
    const ring: Slot[] = [];
    let q = -r, s = r; // start corner
    for (let side = 0; side < 6; side++)
      for (let k = 0; k < r; k++) {
        ring.push({ x: q + s / 2, y: (Math.sqrt(3) / 2) * s, ring: r });
        q += dirs[side][0];
        s += dirs[side][1];
      }
    const ang = (p: Slot) => (Math.atan2(p.y, p.x) + Math.PI / 2 + Math.PI * 4) % (Math.PI * 2);
    ring.sort((a, b) => ang(a) - ang(b));
    const need = n - out.length;
    if (need >= ring.length) out.push(...ring);
    else for (let i = 0; i < need; i++) out.push(ring[Math.floor((i * ring.length) / need)]); // spread a partial ring evenly
  }
  return out;
}

export function Bubbles({ items, filter, bg, selectedId, onSelect, onOpen, zoom, entry, onInteract }: Props) {
  const wide = useWide();
  const stage = useRef<HTMLDivElement>(null);
  const els = useRef(new Map<string, HTMLDivElement>());
  const aspects = useRef(new Map<string, number>());
  const live = useRef(new Map<string, Live>());

  // the shelf, filtered: matching cards get a slot; the rest shrink away where they stand
  const shown = useMemo(() => items.filter((c) => matchesFilter(c, filter)), [items, filter]);
  const slots = useMemo(() => hexSlots(shown.length), [shown.length]);
  const slotOf = useMemo(() => new Map(shown.map((c, i) => [c.id, slots[i]])), [shown, slots]);

  // everything the frame loop reads, kept current without re-subscribing
  const st = useRef({
    pan: { x: 0, y: 0 },
    target: { x: 0, y: 0 },
    vel: { x: 0, y: 0 },
    dragging: false,
    coasting: false,
    w: 0,
    h: 0,
    zoom,
    entryAt: performance.now(),
    last: performance.now(),
    sel: selectedId,
    items,
    slotOf,
    wide,
    labelled: false,
  });
  const s = st.current;
  s.items = items;
  s.slotOf = slotOf;
  s.wide = wide;
  s.labelled = items.filter((c) => c.label).length > items.length / 2;

  const [settledSel, setSettledSel] = useState<string | null>(null);

  // size of the stage
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      s.w = el.clientWidth;
      s.h = el.clientHeight;
    });
    ro.observe(el);
    s.w = el.clientWidth;
    s.h = el.clientHeight;
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const metrics = () => {
    const D = Math.min(Math.max(s.w / 5.2, 66), 100) * s.zoom;
    const gap = 12 * s.zoom;
    const big = Math.min(Math.max(Math.min(s.w, s.h) * 0.42, 150), 300) * Math.min(s.zoom, 1.25);
    const top = s.wide ? 24 : 92; // phone bar floats over the top
    const bottom = s.wide ? 110 : 100; // the island at the bottom
    const cx = s.w / 2;
    const cy = top + (s.h - top - bottom) / 2;
    const sp = D + gap;
    // names under every bubble need taller rows
    const ky = s.labelled ? 1 + 40 / (sp * 0.866) : 1;
    return { D, gap, sp, ky, big, top, bottom, cx, cy, availH: s.h - top - bottom };
  };
  const at = (slot: Slot, m: { sp: number; ky: number }) => ({ x: slot.x * m.sp, y: slot.y * m.sp * m.ky });

  // a new shelf: pop in from the middle
  useEffect(() => {
    s.entryAt = performance.now();
    s.target = { x: 0, y: 0 };
    s.pan = { x: 0, y: 0 };
    s.vel = { x: 0, y: 0 };
  }, [entry]); // eslint-disable-line react-hooks/exhaustive-deps

  // zooming keeps the same bubble in the middle
  useEffect(() => {
    const k = zoom / s.zoom;
    s.zoom = zoom;
    s.target = { x: s.target.x * k, y: s.target.y * k };
    s.pan = { x: s.pan.x * k, y: s.pan.y * k };
  }, [zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  // a selection glides to the middle, and plays live once it has landed
  useEffect(() => {
    s.sel = selectedId;
    setSettledSel(null);
    if (!selectedId) return;
    const slot = slotOf.get(selectedId);
    if (slot) {
      const p = at(slot, metrics());
      s.target = { x: -p.x, y: -p.y };
      s.vel = { x: 0, y: 0 };
      s.coasting = false;
    }
    const t = setTimeout(() => setSettledSel(selectedId), 650);
    return () => clearTimeout(t);
  }, [selectedId, slotOf]); // eslint-disable-line react-hooks/exhaustive-deps

  /** The bubble nearest the middle glides in (only cards that are shown). */
  const snap = () => {
    const m = metrics();
    let best: { x: number; y: number } | null = null;
    let bd = Infinity;
    for (const slot of s.slotOf.values()) {
      const p = at(slot, m);
      const d = Math.hypot(p.x + s.target.x, p.y + s.target.y);
      if (d < bd) (bd = d), (best = p);
    }
    if (best) s.target = { x: -best.x, y: -best.y };
  };

  // the frame loop: positions, sizes and fades all ease toward where they belong
  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - s.last) / 1000);
      s.last = now;
      if (!s.w) return;
      const m = metrics();
      const { D, sp, big, cx, cy } = m;

      // coasting after a flick, then settle on the nearest bubble
      if (s.coasting) {
        s.target.x += s.vel.x;
        s.target.y += s.vel.y;
        const f = Math.pow(0.9, dt * 60);
        s.vel.x *= f;
        s.vel.y *= f;
        if (Math.hypot(s.vel.x, s.vel.y) < 0.4) {
          s.coasting = false;
          snap();
        }
      }
      // keep the cloud on screen (soft edge)
      let maxR = 0;
      for (const slot of s.slotOf.values()) {
        const p = at(slot, m);
        maxR = Math.max(maxR, Math.hypot(p.x, p.y));
      }
      const lim = maxR;
      const pr = Math.hypot(s.target.x, s.target.y);
      if (pr > lim && !s.dragging) {
        const k = lim / pr;
        s.target.x *= k;
        s.target.y *= k;
      }
      const ease = s.dragging ? 1 : 1 - Math.exp(-dt * 10);
      s.pan.x += (s.target.x - s.pan.x) * ease;
      s.pan.y += (s.target.y - s.pan.y) * ease;

      // the card in front: its shape decides how far the others step back
      const sel = s.sel ? s.items.find((c) => c.id === s.sel) : undefined;
      let cw = big, ch = big;
      if (sel) {
        const a = aspects.current.get(sel.id) ?? POSTER_DIMS[sel.viewport].w / POSTER_DIMS[sel.viewport].h;
        const maxW = s.wide ? Math.min(s.w * 0.62, 760) : s.w * 0.84;
        const maxH = m.availH - 64; // room for the name under it
        cw = Math.min(maxW, maxH * a);
        ch = cw / a;
      }
      const hole = (ux: number, uy: number) =>
        sel
          ? Math.min(cw / 2 / Math.max(Math.abs(ux), 1e-3), (ch + 56) / 2 / Math.max(Math.abs(uy), 1e-3))
          : big / 2 + Math.max(0, uy) * 50 + (s.labelled ? Math.max(0, -uy) * 30 : 0); // room for names

      const ek = 1 - Math.exp(-dt * 14);
      const age = now - s.entryAt;
      s.items.forEach((card) => {
        const el = els.current.get(card.id);
        if (!el) return;
        const slot = s.slotOf.get(card.id);
        let cur = live.current.get(card.id);
        let tx: number, ty: number, tw: number, tr: number, to: number, tl: number;
        let th: number;
        if (!slot) {
          // filtered out: shrink away where it is
          if (!cur) return;
          tx = cur.x;
          ty = cur.y;
          tw = th = 0;
          tr = 0;
          to = 0;
          tl = 0;
        } else {
          const sp0 = at(slot, m);
          const qx = sp0.x + s.pan.x;
          const qy = sp0.y + s.pan.y;
          const d = Math.hypot(qx, qy);
          const ux = d > 0.001 ? qx / d : 0;
          const uy = d > 0.001 ? qy / d : 1;
          const isSel = !!sel && sel.id === card.id;
          const grow = sel ? 0 : 1 - smooth(0, sp, d);
          const push = (hole(ux, uy) - D / 2) * smooth(0, sp * 1.15, d);
          let x = qx + ux * push;
          let y = qy + uy * push;
          // shrink and gather toward the stage's edge
          const e = Math.hypot(x / (s.w / 2), y / (m.availH / 2 + m.bottom * 0.35));
          const edge = 1 - 0.6 * smooth(0.68, 1.15, e);
          x *= 1 - 0.1 * smooth(0.7, 1.2, e);
          y *= 1 - 0.1 * smooth(0.7, 1.2, e);
          // pop in by rings on a new shelf
          const pop = backOut(Math.min(1, Math.max(0, (age - slot.ring * 55) / 480)));
          if (isSel) {
            tx = cx + x;
            ty = cy + y;
            tw = cw;
            th = ch;
            tr = s.wide ? 26 : 24;
            to = 1;
            tl = 1;
          } else {
            const size = (D + (big - D) * grow) * edge * Math.max(0, pop) * (sel ? 0.75 : 1);
            tx = cx + x * (0.4 + 0.6 * Math.min(1, pop));
            ty = cy + y * (0.4 + 0.6 * Math.min(1, pop));
            tw = th = size;
            tr = size / 2;
            to = Math.min(1, pop * 1.4) * (sel ? 0.3 : 1);
            // warehouses keep their names while the bubble is big enough to read; components name only the middle one
            tl = sel ? 0 : card.label ? Math.max(grow, smooth(34, 52, size)) : grow > 0.6 ? 1 : 0;
          }
        }
        if (!cur) {
          cur = { x: tx, y: ty, w: 0, h: 0, r: 0, o: 0, lo: 0 };
          live.current.set(card.id, cur);
        }
        const k = s.dragging && !(sel && sel.id === card.id) ? Math.max(ek, 0.55) : ek;
        cur.x += (tx - cur.x) * k;
        cur.y += (ty - cur.y) * k;
        cur.w += (tw - cur.w) * ek;
        cur.h += (th - cur.h) * ek;
        cur.r += (tr - cur.r) * ek;
        cur.o += (to - cur.o) * ek;
        cur.lo += (tl - cur.lo) * ek;

        // skip what's off stage
        const off = cur.x + cur.w / 2 < -40 || cur.x - cur.w / 2 > s.w + 40 || cur.y + cur.h / 2 < -60 || cur.y - cur.h / 2 > s.h + 40 || cur.o < 0.01 || cur.w < 1;
        if (off) {
          if (el.style.display !== "none") el.style.display = "none";
          return;
        }
        if (el.style.display === "none") el.style.display = "";
        el.style.transform = `translate3d(${(cur.x - cur.w / 2).toFixed(1)}px, ${(cur.y - cur.h / 2).toFixed(1)}px, 0)`;
        el.style.width = cur.w.toFixed(1) + "px";
        el.style.height = cur.h.toFixed(1) + "px";
        el.style.opacity = cur.o.toFixed(3);
        el.style.zIndex = String(sel && sel.id === card.id ? 5000 : Math.round(cur.w));
        const clip = el.firstElementChild as HTMLElement | null;
        if (clip) clip.style.borderRadius = Math.min(cur.r, cur.w / 2, cur.h / 2).toFixed(1) + "px";
        const label = el.lastElementChild as HTMLElement | null;
        if (label && label !== clip) {
          label.style.opacity = cur.lo.toFixed(3);
          label.style.fontSize = (sel && sel.id === card.id ? 17 : cur.w > big * 0.7 ? 15 : 11) + "px";
        }
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- touch, mouse and wheel ----
  const drag = useRef<{ x: number; y: number; px: number; py: number; t: number; moved: boolean; id: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, t: performance.now(), moved: false, id: e.pointerId };
    s.vel = { x: 0, y: 0 };
    s.coasting = false;
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) {
      d.moved = true;
      s.dragging = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      if (s.sel) onSelect(null);
      onInteract?.();
    }
    if (!d.moved) return;
    const now = performance.now();
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    s.target.x += dx;
    s.target.y += dy;
    s.pan.x = s.target.x;
    s.pan.y = s.target.y;
    const dtf = Math.max(1, (now - d.t) / 16.7);
    s.vel = { x: (dx / dtf) * 0.6 + s.vel.x * 0.4, y: (dy / dtf) * 0.6 + s.vel.y * 0.4 };
    d.px = e.clientX;
    d.py = e.clientY;
    d.t = now;
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== e.pointerId) return;
    s.dragging = false;
    if (d.moved) {
      if (performance.now() - d.t > 80) s.vel = { x: 0, y: 0 };
      s.coasting = true;
      return;
    }
    // a tap
    onInteract?.();
    const hit = (e.target as HTMLElement).closest("[data-bid]") as HTMLElement | null;
    const id = hit?.dataset.bid;
    const card = id ? s.items.find((c) => c.id === id) : undefined;
    if (!card || !s.slotOf.has(card.id)) {
      if (s.sel) onSelect(null);
      return;
    }
    if (s.sel === card.id) onOpen(card);
    else onSelect(card.id);
  };
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let idle = 0;
    const on = (e: WheelEvent) => {
      e.preventDefault();
      if (s.sel) onSelectRef.current(null);
      s.coasting = false;
      s.target.x -= e.deltaX;
      s.target.y -= e.deltaY;
      clearTimeout(idle);
      idle = window.setTimeout(snap, 140);
    };
    el.addEventListener("wheel", on, { passive: false });
    return () => {
      el.removeEventListener("wheel", on);
      clearTimeout(idle);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const register = useMemo(
    () => ({
      el: (id: string, el: HTMLDivElement | null) => {
        if (el) els.current.set(id, el);
        else {
          els.current.delete(id);
          live.current.delete(id);
        }
      },
      aspect: (id: string, a: number) => aspects.current.set(id, a),
    }),
    [],
  );

  return (
    <div
      ref={stage}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      style={{ position: "absolute", inset: 0, overflow: "hidden", touchAction: "none", cursor: "grab", userSelect: "none", WebkitUserSelect: "none" }}
    >
      <style>{`@container (max-width: 60px) { .bubble-name { display: none !important; } }`}</style>
      {items.map((c, i) => (
        <Bubble key={c.id} card={c} bg={bg} priority={Math.max(0, 12 - Math.floor(Math.sqrt(i)))} live={settledSel === c.id && !c.label && !c.always} register={register} />
      ))}
    </div>
  );
}

const Bubble = memo(function Bubble({
  card,
  bg,
  priority,
  live,
  register,
}: {
  card: Card;
  bg: PreviewBg;
  priority: number;
  live: boolean;
  register: { el: (id: string, el: HTMLDivElement | null) => void; aspect: (id: string, a: number) => void };
}) {
  const poster = usePoster(card, bg, priority);
  useEffect(() => {
    if (poster.crop) register.aspect(card.id, poster.crop.w / poster.crop.h);
  }, [poster.crop, card.id, register]);
  const caption = card.caption ?? card.tags.filter((t) => t !== "framer-motion").slice(0, 2).join(" · ");
  return (
    <div
      data-bid={card.id}
      ref={(el) => register.el(card.id, el)}
      style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, display: "none", willChange: "transform, width, height" }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          background: poster.url ? "#fff" : "linear-gradient(160deg,#ececef,#d9d9de)", // a soft skeleton until the picture is ready
          boxShadow: "0 0 0 1px rgba(0,0,0,0.06), 0 8px 22px rgba(0,0,0,0.12)",
        }}
      >
        {poster.url ? (
          <img src={poster.url} alt="" draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%", pointerEvents: "none" }} />
        ) : (
          !card.label && (
            <div style={{ position: "absolute", inset: 0, containerType: "size", display: "grid", placeItems: "center", padding: "0 16%" }}>
              <div
                style={{
                  color: "#6c6c70",
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: "clamp(8px, 15cqw, 22px)",
                  textAlign: "center",
                  lineHeight: 1.15,
                  overflow: "hidden",
                  display: "-webkit-box",
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: "vertical",
                }}
                className="bubble-name"
              >
                {card.name}
              </div>
            </div>
          )
        )}
        {live && <LiveFrame card={card} bg={bg} crop={poster.crop} />}
      </div>
      <div
        style={{
          position: "absolute",
          top: "100%",
          left: "50%",
          transform: "translateX(-50%)",
          marginTop: 8,
          textAlign: "center",
          whiteSpace: "nowrap",
          pointerEvents: "none",
          fontFamily: FONT,
          color: "#111",
          opacity: 0,
          lineHeight: 1.2,
        }}
      >
        <div style={{ fontWeight: 700, maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis" }}>{card.name}</div>
        {caption && <div style={{ fontSize: "0.82em", color: "#8e8e93", fontWeight: 500, marginTop: 2 }}>{caption}</div>}
      </div>
    </div>
  );
});

/** The real component, running inside the card once it has landed in front. */
function LiveFrame({ card, bg, crop }: { card: Card; bg: PreviewBg; crop?: { x: number; y: number; w: number; h: number } }) {
  const [css, setCss] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  const token = useMemo(() => "bubble" + Math.random().toString(36).slice(2), [card.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const vp = POSTER_DIMS[card.viewport];
  const c = crop ?? { x: 0, y: 0, w: vp.w, h: vp.h };

  useEffect(() => {
    let on = true;
    tailwindFor(card.code).then((x) => on && setCss(x));
    return () => {
      on = false;
    };
  }, [card.code]);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      const d = e.data;
      if (d && d.__atlas === 1 && d.token === token && (d.type === "ready" || d.type === "error")) setTimeout(() => setReady(true), 120);
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [token]);
  useEffect(() => {
    const el = box.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(el.clientWidth / c.w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [c.w]);

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, opacity: ready ? 1 : 0, transition: "opacity .35s ease" }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
      {css !== null && (
        <div style={{ position: "absolute", left: 0, top: 0, width: vp.w, height: vp.h, transformOrigin: "0 0", transform: `scale(${k}) translate(${-c.x}px, ${-c.y}px)` }}>
          <iframe title={card.name} sandbox="allow-scripts allow-same-origin allow-popups allow-forms" srcDoc={buildSrcDoc(card, { bg, token, css })} style={{ display: "block", width: "100%", height: "100%", border: 0 }} />
        </div>
      )}
    </div>
  );
}
