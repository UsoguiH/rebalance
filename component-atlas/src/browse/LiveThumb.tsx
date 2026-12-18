import { useEffect, useRef, useState } from "react";
import { buildSrcDoc, compilerReady, type PreviewBg } from "../lib/preview";
import { tailwindFor } from "../lib/tailwind";
import { allCode, getSource } from "../lib/source";
import { POSTER_DIMS } from "../lib/posters";
import { isLite } from "../lib/perf";
import type { Item } from "../types";

// The real component, running inside its card. Only a few may run at once (one in Fast mode):
// starting another stops the oldest, so a 1000-card library never has more than 3 live at a time.

const live: { id: string; stop: () => void }[] = [];
const maxLive = () => (isLite() ? 1 : 3);

function claim(id: string, stop: () => void) {
  release(id);
  live.push({ id, stop });
  while (live.length > maxLive()) live.shift()!.stop();
}
function release(id: string) {
  const i = live.findIndex((l) => l.id === id);
  if (i >= 0) live.splice(i, 1);
}

let seq = 0;

export function LiveThumb({ item, bg, onStop }: { item: Item; bg: PreviewBg; onStop: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [doc, setDoc] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const dims = POSTER_DIMS[item.viewport];
  const stopRef = useRef(onStop);
  stopRef.current = onStop;

  useEffect(() => {
    const id = `${item.id}:${++seq}`;
    claim(id, () => stopRef.current());
    return () => release(id);
  }, [item.id]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let off = false;
    const token = `live${++seq}`;
    const on = (e: MessageEvent) => {
      const d = e.data;
      if (d && d.__atlas === 1 && d.token === token && d.type === "ready") setReady(true);
    };
    window.addEventListener("message", on);
    const fallback = setTimeout(() => setReady(true), 2500);
    (async () => {
      const src = await getSource(item.id);
      const css = await tailwindFor(allCode(src));
      await compilerReady;
      if (!off) setDoc(buildSrcDoc(item, src.files, { bg, token, thumb: true, css }));
    })();
    return () => {
      off = true;
      clearTimeout(fallback);
      window.removeEventListener("message", on);
    };
  }, [item, bg]);

  return (
    <div ref={box} style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: ready ? 1 : 0, transition: "opacity .18s", pointerEvents: "none" }}>
      {doc && w > 0 && (
        <iframe
          title={`${item.name}, playing`}
          srcDoc={doc}
          sandbox="allow-scripts allow-same-origin"
          tabIndex={-1}
          style={{ position: "absolute", left: 0, top: 0, width: dims.w, height: dims.h, border: 0, transformOrigin: "0 0", transform: `scale(${w / dims.w})` }}
        />
      )}
    </div>
  );
}
