import { AnimatePresence, motion } from "framer-motion";
import { getUi, setUi, useUi } from "../lib/ui";
import { whoosh } from "../lib/sfx";

// The character-switch move: the camera jumps up out of the scene in three hard cuts,
// hangs in the sky for a beat, then drops three times into the new place (the form).

export const UP = {
  duration: 1.05,
  times: [0, 0.14, 0.32, 0.46, 0.64, 0.8, 1],
};
export const DOWN = { duration: 0.95, times: [0, 0.16, 0.36, 0.52, 0.72, 1] };

let running = false;
export function startBuild() {
  if (running || getUi().switching) return;
  running = true;
  setUi({ switching: true, search: false, fullId: null });
  [0, 330, 640].forEach((t) => setTimeout(() => whoosh(true), t));
  setTimeout(
    () => {
      setUi({ sheet: { kind: "build" } });
      [0, 300, 560].forEach((t) => setTimeout(() => whoosh(false), t));
    },
    UP.duration * 1000 + 120,
  );
  setTimeout(
    () => {
      setUi({ switching: false });
      running = false;
    },
    (UP.duration + DOWN.duration) * 1000 + 220,
  );
}

/** What the stage does while it's being left behind. */
export const stageUp = {
  scale: [1, 0.7, 0.7, 0.44, 0.44, 0.24, 0.24],
  y: [0, -10, -10, -24, -24, -40, -40],
  filter: [
    "grayscale(0) blur(0px)",
    "grayscale(0.6) blur(0px)",
    "grayscale(0.6) blur(0px)",
    "grayscale(0.9) blur(1px)",
    "grayscale(0.9) blur(1px)",
    "grayscale(1) blur(2px)",
    "grayscale(1) blur(3px)",
  ],
};

/** Streaks, vignette and the sky veil that sit over the stage during the move. */
export function SwitchFx() {
  const on = useUi((u) => u.switching);
  return (
    <AnimatePresence>
      {on && (
        <motion.div
          key="fx"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 390,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(20,20,24,0.35) 100%)",
            }}
          />
          <motion.div
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0.35,
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,0.7) 3px 4px)",
            }}
            animate={{ backgroundPositionY: ["0px", "48px"] }}
            transition={{ repeat: Infinity, duration: 0.22, ease: "linear" }}
          />
          {/* the sky: a cold veil at the top of the jump */}
          <motion.div
            style={{ position: "absolute", inset: 0, background: "#e7e8ea" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 0.55, 0.55, 0] }}
            transition={{
              duration: UP.duration + DOWN.duration,
              times: [0, 0.4, 0.52, 0.58, 0.75],
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
