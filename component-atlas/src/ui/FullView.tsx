import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "../lib/store";
import { setUi, useUi } from "../lib/ui";
import { buildSrcDoc } from "../lib/preview";
import { tailwindFor } from "../lib/tailwind";
import { POSTER_DIMS } from "../lib/posters";
import { copyCode } from "../lib/actions";
import { Circle, FONT, Glyph, spring, whitePill } from "./kit";

/** One component, big and live, framed like a device or a browser window. */
export function FullView() {
  const id = useUi((u) => u.fullId);
  const item = useStore((s) => s.items.find((i) => i.id === id));
  const bg = useStore((s) => s.settings.bg);
  const [css, setCss] = useState<string | null>(null);
  const [size, setSize] = useState({
    w: window.innerWidth,
    h: window.innerHeight,
  });
  useEffect(() => {
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  useEffect(() => {
    setCss(null);
    if (!item) return;
    let live = true;
    tailwindFor(item.code).then((c) => live && setCss(c));
    return () => {
      live = false;
    };
  }, [item]);
  useEffect(() => {
    if (!id) return;
    const k = (e: KeyboardEvent) =>
      e.key === "Escape" &&
      (e.stopImmediatePropagation(), setUi({ fullId: null }));
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [id]);
  const srcDoc = useMemo(
    () => (item && css !== null ? buildSrcDoc(item, { bg, css }) : ""),
    [item, css, bg],
  );

  const vp = item ? POSTER_DIMS[item.viewport] : POSTER_DIMS.desktop;
  const s = Math.min((size.w - 32) / vp.w, (size.h - 170) / vp.h, 1);
  const close = () => setUi({ fullId: null });
  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 380,
            background: "rgba(240,240,240,0.86)",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            fontFamily: FONT,
          }}
        >
          <div style={{ position: "absolute", top: 14, right: 14 }}>
            <Circle label="Close" onClick={close}>
              <Glyph name="close" size={20} stroke={2.4} />
            </Circle>
          </div>
          <div
            style={{
              position: "absolute",
              inset: "72px 0 96px",
              display: "grid",
              placeItems: "center",
            }}
          >
            <motion.div
              initial={{ scale: 0.86, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={spring}
              style={{
                width: vp.w * s,
                height: vp.h * s,
                borderRadius: item.viewport === "mobile" ? 44 * s + 8 : 18,
                overflow: "hidden",
                background: "#fff",
                boxShadow: "0 0 0 8px #111, 0 30px 80px rgba(0,0,0,0.25)",
              }}
            >
              {srcDoc && (
                <iframe
                  title={item.name}
                  sandbox="allow-scripts allow-same-origin allow-forms"
                  srcDoc={srcDoc}
                  style={{
                    width: vp.w,
                    height: vp.h,
                    border: 0,
                    transform: `scale(${s})`,
                    transformOrigin: "0 0",
                    display: "block",
                  }}
                />
              )}
            </motion.div>
          </div>
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ ...spring, delay: 0.08 }}
            style={{
              position: "absolute",
              bottom: 28,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                ...whitePill,
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: 6,
                borderRadius: 32,
              }}
            >
              <span
                style={{
                  padding: "0 14px 0 12px",
                  fontSize: 15,
                  fontWeight: 600,
                  maxWidth: "46vw",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.name}
              </span>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => copyCode(item)}
                style={{
                  height: 44,
                  padding: "0 22px",
                  borderRadius: 24,
                  border: "none",
                  background: "#000",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  fontFamily: FONT,
                  cursor: "pointer",
                }}
              >
                Copy code
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
