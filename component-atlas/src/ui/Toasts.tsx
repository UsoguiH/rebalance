import { AnimatePresence, motion } from "framer-motion";
import { dismissToast, useStore } from "../lib/store";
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
        zIndex: 300,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        pointerEvents: "none",
      }}
    >
      <AnimatePresence>
        {toasts.slice(-3).map((t) => {
          const tone = TONE[t.tone ?? "ok"];
          return (
            <motion.div
              key={t.id}
              layout
              {...pop}
              style={{ pointerEvents: "auto" }}
            >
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
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
