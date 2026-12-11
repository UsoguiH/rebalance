import { AnimatePresence, motion } from "framer-motion";
import type { Choice } from "./ControlBar";
import { FONT } from "../ui/kit";

const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const DISPLAY = 'Anton, "Bebas Neue", Impact, "Arial Narrow", sans-serif';
const spring = { type: "spring" as const, stiffness: 420, damping: 34 };
const pad = (n: number) => String(n).padStart(2, "0");

/** One digit that rolls up (or down) to its next value, like a split-flap counter. */
function RollDigit({ d, dir }: { d: string; dir: number }) {
  return (
    <span style={{ position: "relative", display: "inline-block", overflow: "hidden", height: "1em", lineHeight: 1, verticalAlign: "top" }}>
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.span
          key={d}
          custom={dir}
          variants={{
            in: (k: number) => ({ y: k >= 0 ? "100%" : "-100%", filter: "blur(3px)" }),
            on: { y: "0%", filter: "blur(0px)" },
            out: (k: number) => ({ y: k >= 0 ? "-100%" : "100%", filter: "blur(3px)" }),
          }}
          initial="in"
          animate="on"
          exit="out"
          transition={{ ...spring, filter: { duration: 0.2 } }}
          style={{ display: "inline-block" }}
        >
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

let last = 0;

/** The slider's frame: a list of filters on the left, the big counter on the right. */
export function SliderChrome({
  filters,
  filter,
  onFilter,
  index,
  total,
  title,
  caption,
}: {
  filters: Choice[];
  filter: string;
  onFilter: (id: string) => void;
  index: number;
  total: number;
  title: string;
  caption: string;
}) {
  const dir = index >= last ? 1 : -1;
  last = index;
  const now = pad(total ? index + 1 : 0);
  return (
    <div className="slider-chrome" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}>
      <motion.ul
        className="slider-list"
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0, transition: { delay: 0.15, ...spring } }}
        style={{ position: "absolute", left: 32, top: "50%", y: "-50%", listStyle: "none", margin: 0, padding: 0, fontFamily: MONO, fontSize: 11, lineHeight: 1.45, letterSpacing: "0.04em", textTransform: "uppercase" }}
      >
        {filters.map((f) => {
          const on = f.id === filter;
          return (
            <li key={f.id} style={{ position: "relative" }}>
              <motion.button
                onClick={() => onFilter(f.id)}
                whileHover={{ x: 3, color: "#111" }}
                transition={spring}
                style={{ pointerEvents: "auto", border: "none", background: "none", padding: "1px 0 1px 12px", font: "inherit", letterSpacing: "inherit", textTransform: "inherit", color: on ? "#111" : "#b4b4b9", fontWeight: on ? 700 : 500, cursor: "pointer", textAlign: "left" }}
              >
                {on && <motion.span layoutId="slider-list-dot" transition={spring} style={{ position: "absolute", left: 0, top: "50%", width: 5, height: 5, marginTop: -2.5, borderRadius: 9, background: "#111" }} />}
                {f.label}
              </motion.button>
            </li>
          );
        })}
      </motion.ul>

      <motion.div
        className="slider-count"
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0, transition: { delay: 0.15, ...spring } }}
        style={{ position: "absolute", right: 32, top: "50%", y: "-50%", textAlign: "right", color: "#111" }}
      >
        <div className="slider-num" style={{ fontFamily: DISPLAY, fontSize: "clamp(44px, 7.4vw, 104px)", lineHeight: 1, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
          {now.split("").map((d, i) => (
            <RollDigit key={i} d={d} dir={dir} />
          ))}
          <span style={{ margin: "0 0.12em" }}>/</span>
          {pad(total)}
        </div>
        <div style={{ marginTop: 10, height: 34, position: "relative", overflow: "hidden" }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={title + index}
              initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
              transition={{ ...spring, filter: { duration: 0.2 } }}
            >
              <div className="slider-title" style={{ fontFamily: FONT, fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", maxWidth: "22vw", overflow: "hidden", textOverflow: "ellipsis", marginLeft: "auto" }}>{title}</div>
              <div style={{ fontFamily: MONO, fontSize: 10.5, letterSpacing: "0.05em", textTransform: "uppercase", color: "#a1a1a6", whiteSpace: "nowrap" }}>{caption}</div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      <style>{`
        @media (max-width: 760px) {
          .slider-list { left: 16px !important; right: 16px !important; top: 76px !important; transform: none !important; display: flex; flex-wrap: wrap; gap: 2px 10px; }
          .slider-list { right: 120px !important; }
          .slider-count { right: 16px !important; top: 72px !important; transform: none !important; }
          .slider-num { font-size: 34px !important; }
          .slider-title { max-width: 40vw !important; font-size: 12px !important; }
        }
      `}</style>
    </div>
  );
}
