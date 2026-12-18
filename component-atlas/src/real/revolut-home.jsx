import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, animate } from "framer-motion";

// Revolut's home: a full-bleed backdrop with the balance in the middle, swipe
// between accounts, four round actions, and the latest transactions on a card.
// "Add money" really adds: the balance counts up and the top-up slides in.

const font = '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", system-ui, sans-serif';
const R = { card: "#1C1C1E", line: "#2C2C2E", sub: "#8E8E93", up: "#30D158" };

const ACCOUNTS = [
  { name: "Personal", cur: "GBP", sign: "£", balance: 5120.4, sky: ["#2B0F3A", "#A23B72", "#F18F5E", "#FCD29F"] },
  { name: "Savings", cur: "EUR", sign: "€", balance: 942.18, sky: ["#0F2A22", "#2F6F4F", "#9BC48A", "#EDE6C4"] },
  { name: "Travel", cur: "USD", sign: "$", balance: 2840.05, sky: ["#2A1A12", "#8A4B2A", "#D98E4A", "#F6D7A7"] },
];

const START = [
  { icon: "🏠", bg: "#FF9F0A", title: "Rent", sub: "Today, 09:30 · Becky", amount: -1671.2 },
  { icon: "🍜", bg: "#BF5AF2", title: "Lunch", sub: "Yesterday, 13:12 · Alex", amount: -16.4 },
  { icon: "%", bg: "#5E5CE6", title: "Est. daily interest", sub: "Payment due tomorrow", amount: 0.56 },
];

const money = (sign, n) => {
  const [a, b] = Math.abs(n).toFixed(2).split(".");
  return { whole: sign + Number(a).toLocaleString("en-GB"), cents: "." + b };
};

function Count({ value, sign }) {
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const c = animate(prev.current, value, { duration: 0.9, ease: [0.2, 0.8, 0.2, 1], onUpdate: setShown });
    prev.current = value;
    return () => c.stop();
  }, [value]);
  const m = money(sign, shown);
  return (
    <span style={{ fontVariantNumeric: "tabular-nums" }}>
      {m.whole}
      <span style={{ fontSize: "0.55em" }}>{m.cents}</span>
    </span>
  );
}

const icons = {
  add: <path d="M12 5v14M5 12h14" />,
  move: <path d="M4 8h13l-3-3M20 16H7l3 3" />,
  details: <path d="M4 10h16L12 4ZM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16" />,
  more: (
    <g fill="#fff" stroke="none">
      <circle cx="6" cy="12" r="1.7" />
      <circle cx="12" cy="12" r="1.7" />
      <circle cx="18" cy="12" r="1.7" />
    </g>
  ),
};

function Action({ k, label, onClick }) {
  return (
    <motion.button whileTap={{ scale: 0.9 }} onClick={onClick} style={{ background: "none", border: 0, color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", gap: 7, fontFamily: font, fontSize: 12, fontWeight: 500, cursor: "pointer", width: 72 }}>
      <span style={{ width: 44, height: 44, borderRadius: 99, background: "rgba(255,255,255,.18)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", display: "grid", placeItems: "center" }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icons[k]}</svg>
      </span>
      {label}
    </motion.button>
  );
}

export default function RevolutHome() {
  const [i, setI] = useState(0);
  const [balances, setBalances] = useState(ACCOUNTS.map((a) => a.balance));
  const [rows, setRows] = useState(START);
  const acc = ACCOUNTS[i];
  const go = (d) => setI((n) => Math.max(0, Math.min(ACCOUNTS.length - 1, n + d)));
  const addMoney = () => {
    setBalances((b) => b.map((x, n) => (n === i ? x + 50 : x)));
    setRows((r) => [{ icon: "", bg: "#fff", title: "Top-up", sub: "Just now · Apple Pay", amount: 50, fresh: Date.now() }, ...r].slice(0, 4));
  };

  return (
    <div style={{ minHeight: "100vh", background: "#000", color: "#fff", fontFamily: font, overflow: "hidden", position: "relative" }}>
      {/* the backdrop: one per account, crossfading */}
      <AnimatePresence initial={false}>
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            position: "absolute", left: 0, right: 0, top: 0, height: 470,
            background: `radial-gradient(120% 70% at 70% 8%, ${acc.sky[3]}cc, transparent 55%), radial-gradient(90% 60% at 10% 40%, ${acc.sky[2]}aa, transparent 60%), linear-gradient(180deg, ${acc.sky[0]}, ${acc.sky[1]} 45%, ${acc.sky[2]} 78%, #000)`,
          }}
        />
      </AnimatePresence>
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 140, background: "linear-gradient(transparent, #000)" }} />

      <div style={{ position: "relative", padding: "16px 16px 32px" }}>
        {/* top row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 99, background: "#F2C94C", color: "#3A2A00", display: "grid", placeItems: "center", fontWeight: 700, fontSize: 13 }}>AK</div>
          <div style={{ flex: 1, height: 36, borderRadius: 99, background: "rgba(255,255,255,.18)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", display: "flex", alignItems: "center", gap: 8, padding: "0 12px", fontSize: 15, color: "rgba(255,255,255,.75)" }}>
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="7" cy="7" r="5" /><path d="m11 11 3.5 3.5" /></svg>
            Search
          </div>
          {[<path key="a" d="M5 19V11M12 19V5M19 19v-6" />, <g key="b"><rect x="3" y="6" width="18" height="13" rx="2.5" /><path d="M3 10h18" /></g>].map((p, n) => (
            <span key={n} style={{ width: 36, height: 36, borderRadius: 99, background: "rgba(255,255,255,.18)", display: "grid", placeItems: "center" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round">{p}</svg>
            </span>
          ))}
        </div>

        {/* balance: drag sideways to change account */}
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          onDragEnd={(_, info) => (info.offset.x < -50 ? go(1) : info.offset.x > 50 ? go(-1) : null)}
          style={{ height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "grab", touchAction: "pan-y" }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 14, fontWeight: 500, color: "rgba(255,255,255,.8)" }}>{acc.name} · {acc.cur}</div>
              <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: -1, marginTop: 4 }}>
                <Count value={balances[i]} sign={acc.sign} />
              </div>
            </motion.div>
          </AnimatePresence>
          <div style={{ marginTop: 14, padding: "7px 14px", borderRadius: 99, background: "rgba(255,255,255,.2)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", fontSize: 13, fontWeight: 600 }}>Accounts</div>
          <div style={{ display: "flex", gap: 6, marginTop: 18 }}>
            {ACCOUNTS.map((_, n) => (
              <motion.span key={n} onClick={() => setI(n)} animate={{ width: n === i ? 16 : 6, opacity: n === i ? 1 : 0.45 }} style={{ height: 6, borderRadius: 99, background: "#fff", cursor: "pointer" }} />
            ))}
          </div>
        </motion.div>

        {/* actions */}
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: 6 }}>
          <Action k="add" label="Add money" onClick={addMoney} />
          <Action k="move" label="Move" />
          <Action k="details" label="Details" />
          <Action k="more" label="More" />
        </div>

        {/* transactions */}
        <div style={{ marginTop: 22, background: R.card, borderRadius: 24, padding: "6px 16px 4px" }}>
          <AnimatePresence initial={false}>
            {rows.map((r) => (
              <motion.div
                key={r.fresh || r.title}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 64 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 34 }}
                style={{ display: "flex", alignItems: "center", gap: 12, overflow: "hidden" }}
              >
                <span style={{ width: 40, height: 40, borderRadius: 99, background: r.bg, display: "grid", placeItems: "center", fontSize: r.icon === "%" ? 17 : 18, fontWeight: 700, color: "#fff", flex: "none" }}>
                  {r.icon || <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{r.title}</div>
                  <div style={{ fontSize: 13, color: R.sub, marginTop: 2 }}>{r.sub}</div>
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, color: r.amount > 0 ? R.up : "#fff", fontVariantNumeric: "tabular-nums" }}>
                  {r.amount > 0 ? "+" : "-"}{acc.sign}{Math.abs(r.amount).toFixed(2)}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div style={{ textAlign: "center", padding: "12px 0 14px", fontSize: 15, fontWeight: 600, borderTop: `1px solid ${R.line}`, marginTop: 4 }}>See all</div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
          {[["Saved this month", "£59.52"], ["Earned this month", "£10.37"]].map(([a, b]) => (
            <div key={a} style={{ background: R.card, borderRadius: 20, padding: "14px 16px" }}>
              <div style={{ fontSize: 13, color: R.sub }}>{a}</div>
              <div style={{ fontSize: 20, fontWeight: 600, marginTop: 6 }}>{b}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
