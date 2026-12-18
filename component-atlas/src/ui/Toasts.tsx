import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { dismissToast, useStore, type Toast } from "../lib/store";
import { pop, stageInset, StatusPill, useWide } from "./kit";

const TONE = {
  ok: { color: "#4cc95e", icon: "check" },
  info: { color: "#5aa9f8", icon: "arrowUpRight" },
  warn: { color: "#ff9f0a", icon: "close" },
  xp: { color: "#a78bfa", icon: "star" },
} as const;

/** Status lands as a soft grey pill under the address bar. */
export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  const inset = stageInset(useWide());
  return (
    <div
      style={{
        position: "fixed",
        top: inset.top + 16,
        left: inset.left,
        right: 0,
        zIndex: 600,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        pointerEvents: "none",
      }}
    >
      <AnimatePresence>
        {toasts.slice(-3).map((t) => (
          <SwipeToast key={t.id} t={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/** One toast: swipe it sideways or up and it's gone; a short pull springs back. */
function SwipeToast({ t }: { t: Toast }) {
  const [fling, setFling] = useState<{ x: number; y: number } | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // it fades as it's pulled away, so the swipe reads as "throw it off"
  const fade = useTransform([x, y], ([a, b]: number[]) => 1 - Math.min(0.7, Math.max(Math.abs(a) / 240, -b / 90)));
  useEffect(() => {
    if (fling) dismissToast(t.id);
  }, [fling, t.id]);
  return (
    <motion.div
      layout
      {...pop}
      exit={fling ? { x: fling.x, y: fling.y, opacity: 0, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } } : pop.exit}
      drag
      dragDirectionLock
      dragSnapToOrigin
      dragElastic={{ left: 0.9, right: 0.9, top: 0.9, bottom: 0.15 }}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={(_, i) => {
        const side = Math.abs(i.offset.x) > 70 || Math.abs(i.velocity.x) > 450;
        const up = i.offset.y < -28 || i.velocity.y < -380;
        if (side) setFling({ x: Math.sign(i.offset.x || i.velocity.x) * 440, y: 0 });
        else if (up) setFling({ x: 0, y: -120 });
      }}
      style={{ x, y, opacity: fling ? undefined : fade, pointerEvents: "auto", touchAction: "none", cursor: "grab" }}
    >
      <Pill t={t} />
    </motion.div>
  );
}

function Pill({ t }: { t: Toast }) {
  const tone = TONE[t.tone ?? "ok"];
  return (
    <StatusPill
      icon={tone.icon}
      tone={tone.color}
      action={
        t.action && {
          label: t.action.label,
          run: () => {
            t.action!.run();
            dismissToast(t.id);
          },
        }
      }
    >
      {t.title}
    </StatusPill>
  );
}
