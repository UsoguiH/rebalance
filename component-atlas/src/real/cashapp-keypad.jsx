import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useAnimationControls } from "framer-motion";

// Cash App's money pad: the whole screen is the amount. Digits pop in, a wrong
// key shakes the number, and Pay sends it with a check.

const G = { bg: "#00D64F", pill: "rgba(255,255,255,.22)", ink: "#fff", black: "#000" };
const font = '"Cash Sans", -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", system-ui, sans-serif';
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "<"];
const MAX = 9999;

function Key({ k, onPress }) {
  return (
    <motion.button
      onClick={() => onPress(k)}
      whileTap={{ scale: 1.25 }}
      transition={{ type: "spring", stiffness: 600, damping: 20 }}
      style={{ height: 64, border: 0, background: "none", color: G.ink, fontFamily: font, fontSize: 28, fontWeight: 500, display: "grid", placeItems: "center", cursor: "pointer", WebkitTapHighlightColor: "transparent" }}
    >
      {k === "<" ? (
        <svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M11 2 3 11l8 9" /></svg>
      ) : k === "." ? (
        <span style={{ width: 6, height: 6, borderRadius: 99, background: "#fff", display: "block" }} />
      ) : (
        k
      )}
    </motion.button>
  );
}

export default function CashAppKeypad() {
  const [amount, setAmount] = useState("0");
  const [sent, setSent] = useState(null);
  const shake = useAnimationControls();
  const no = () => {
    shake.start({ x: [0, -14, 12, -9, 6, -3, 0], transition: { duration: 0.42 } });
    if (navigator.vibrate) navigator.vibrate(30);
  };

  const now = useRef("0");
  const press = (k) => {
    const a = now.current;
    let next = a;
    if (k === "<") next = a.length > 1 ? a.slice(0, -1) : "0";
    else if (k === ".") next = a.includes(".") ? null : a + ".";
    else if (a.includes(".") && a.split(".")[1].length >= 2) next = null;
    else next = a === "0" ? k : a + k;
    if (next === null || parseFloat(next) > MAX) return no();
    now.current = next;
    setAmount(next);
  };
  // the computer keyboard works too
  useEffect(() => {
    const on = (e) => {
      if (/^[0-9.]$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("<");
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, []);

  const value = parseFloat(amount) || 0;
  const pay = (kind) => {
    if (!value) return no();
    setSent({ kind, amount });
    setTimeout(() => { setSent(null); now.current = "0"; setAmount("0"); }, 1900);
  };
  // the number shrinks as it grows, like the real one
  const size = amount.length <= 3 ? 86 : amount.length <= 5 ? 72 : 60;

  return (
    <div style={{ minHeight: "100vh", background: G.bg, color: G.ink, fontFamily: font, display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>
      {/* top */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 20px 0" }}>
        <div style={{ width: 34, height: 34, borderRadius: 99, background: "#0B8A35", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 14 }}>J</div>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16" /></svg>
      </div>

      {/* the amount */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 220 }}>
        <motion.div animate={shake} style={{ display: "flex", alignItems: "flex-start", fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>
          <motion.span animate={{ fontSize: size }} transition={{ type: "spring", stiffness: 400, damping: 30 }}>$</motion.span>
          <AnimatePresence initial={false} mode="popLayout">
            {amount.split("").map((c, n) => (
              <motion.span
                key={n + c}
                layout
                initial={{ y: 24, opacity: 0, scale: 0.6 }}
                animate={{ y: 0, opacity: 1, scale: 1, fontSize: size }}
                exit={{ y: -10, opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
                transition={{ type: "spring", stiffness: 520, damping: 26 }}
                style={{ display: "inline-block" }}
              >
                {c}
              </motion.span>
            ))}
          </AnimatePresence>
        </motion.div>
        <div style={{ marginTop: 18, padding: "6px 12px", borderRadius: 99, background: G.pill, fontSize: 14, fontWeight: 600, display: "flex", gap: 4, alignItems: "center" }}>
          USD
          <svg width="10" height="10" viewBox="0 0 10 10" stroke="#fff" strokeWidth="1.8" fill="none"><path d="m2 3.5 3 3 3-3" /></svg>
        </div>
      </div>

      {/* pad */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", padding: "0 20px" }}>
        {KEYS.map((k) => <Key key={k} k={k} onPress={press} />)}
      </div>

      <div style={{ display: "flex", gap: 10, padding: "14px 20px 0" }}>
        {["Request", "Pay"].map((t) => (
          <motion.button key={t} whileTap={{ scale: 0.96 }} onClick={() => pay(t)}
            style={{ flex: 1, height: 52, borderRadius: 99, border: 0, background: t === "Pay" ? G.black : G.pill, color: "#fff", fontFamily: font, fontSize: 17, fontWeight: 600, cursor: "pointer" }}>
            {t}
          </motion.button>
        ))}
      </div>

      {/* tab bar */}
      <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", padding: "18px 24px 22px" }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="2" strokeLinejoin="round"><path d="M4 10 12 4l8 6v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" /></svg>
        <span style={{ fontSize: 26, fontWeight: 800, color: "#fff" }}>$</span>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
      </div>

      {/* sent */}
      <AnimatePresence>
        {sent && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "absolute", inset: 0, background: G.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 380, damping: 16 }}
              style={{ width: 88, height: 88, borderRadius: 99, background: "#fff", display: "grid", placeItems: "center" }}>
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={G.bg} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.15, duration: 0.35 }} />
              </svg>
            </motion.div>
            <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} style={{ fontSize: 24, fontWeight: 700 }}>
              {sent.kind === "Pay" ? "Sent" : "Requested"} ${sent.amount}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
