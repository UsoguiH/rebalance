import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Phantom's wallet: Home / Trade / Explore pills, the big balance, token rows
// that tick live, and the "You Pay / You Receive" swap with the flip button.

const P = { bg: "#0E0E0E", card: "#1C1C1C", card2: "#262626", text: "#FFFFFF", sub: "#999999", purple: "#AB9FF2", up: "#2EC08B", down: "#FF5C5C" };
const font = '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", system-ui, sans-serif';

const TOKENS = [
  { sym: "SOL", name: "Solana", held: 168.4, price: 149.66, glyph: "◎", bg: "linear-gradient(135deg,#9945FF,#14F195)" },
  { sym: "BTC", name: "Bitcoin", held: 0.082, price: 95299, glyph: "₿", bg: "#F7931A" },
  { sym: "ETH", name: "Ethereum", held: 2.14, price: 2541, glyph: "Ξ", bg: "#ECEFF1", ink: "#3C3C3D" },
  { sym: "JUP", name: "Jupiter", held: 2840, price: 0.84, glyph: "J", bg: "linear-gradient(135deg,#C7F284,#00BEF0)", ink: "#132" },
  { sym: "BONK", name: "Bonk", held: 52000000, price: 0.0000214, glyph: "B", bg: "#F8A23A" },
  { sym: "USDT", name: "Tether", held: 3891.64, price: 1, glyph: "₮", bg: "#26A17B" },
];
const usd = (n) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const qty = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1000 ? n.toLocaleString("en-US", { maximumFractionDigits: 0 }) : String(+n.toFixed(4)));

function Coin({ t, size = 40 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: 99, background: t.bg, color: t.ink || "#fff", display: "grid", placeItems: "center", fontWeight: 800, fontSize: size * 0.45, flex: "none" }}>
      {t.glyph}
    </div>
  );
}

function useLivePrices() {
  const [moves, setMoves] = useState(() => TOKENS.map(() => ({ day: (Math.random() - 0.35) * 0.08, tick: 0 })));
  useEffect(() => {
    const id = setInterval(() => {
      setMoves((m) => m.map((x) => {
        if (Math.random() > 0.35) return { ...x, tick: 0 };
        const d = (Math.random() - 0.5) * 0.004;
        return { day: x.day + d, tick: d > 0 ? 1 : -1 };
      }));
    }, 1600);
    return () => clearInterval(id);
  }, []);
  return moves;
}

function Home({ moves, hidden, setHidden }) {
  const rows = TOKENS.map((t, i) => {
    const price = t.price * (1 + moves[i].day);
    const value = price * t.held;
    const change = value - value / (1 + moves[i].day);
    return { t, value, change, tick: moves[i].tick };
  });
  const total = rows.reduce((s, r) => s + r.value, 0) + 1245.8;
  const today = rows.reduce((s, r) => s + r.change, 0);
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <button onClick={() => setHidden(!hidden)} style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: 0, color: P.sub, fontSize: 13, fontWeight: 600, padding: 0, marginTop: 18, fontFamily: font }}>
        My Wallet
        <svg width="10" height="10" viewBox="0 0 10 10" stroke={P.sub} strokeWidth="1.6" fill="none"><path d="m2 3.5 3 3 3-3" /></svg>
      </button>
      <div onClick={() => setHidden(!hidden)} style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1, marginTop: 4, cursor: "pointer", fontVariantNumeric: "tabular-nums" }}>
        {hidden ? "$••••••" : usd(total)}
      </div>
      <div style={{ color: today >= 0 ? P.up : P.down, fontSize: 14, fontWeight: 600, marginTop: 2 }}>
        {hidden ? "••••" : `${today >= 0 ? "+" : "-"}${usd(Math.abs(today))}`} <span style={{ color: P.sub, fontWeight: 500 }}>Today</span>
      </div>

      <div style={{ marginTop: 18, background: P.card, borderRadius: 14, padding: "14px 14px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 28, height: 20, borderRadius: 4, background: "#E8E8E8", display: "grid", placeItems: "center" }}>
          <div style={{ width: 8, height: 8, borderRadius: 99, border: "2px solid #1C1C1C" }} />
        </div>
        <span style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>Cash</span>
        <span style={{ fontWeight: 600, fontSize: 15 }}>{hidden ? "••••" : "$1,245.80"}</span>
      </div>

      <div style={{ fontSize: 20, fontWeight: 700, margin: "24px 0 10px" }}>Tokens</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {rows.map(({ t, value, change, tick }, i) => (
          <motion.div
            key={t.sym}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 * i }}
            whileTap={{ scale: 0.98 }}
            style={{ background: P.card, borderRadius: 14, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}
          >
            <Coin t={t} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{t.name}</div>
              <div style={{ color: P.sub, fontSize: 13, marginTop: 2 }}>{qty(t.held)} {t.sym}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <motion.div
                key={Math.round(value * 100)}
                animate={{ color: tick ? [tick > 0 ? P.up : P.down, P.text] : P.text }}
                transition={{ duration: 0.9 }}
                style={{ fontWeight: 600, fontSize: 15, fontVariantNumeric: "tabular-nums" }}
              >
                {hidden ? "••••" : usd(value)}
              </motion.div>
              <div style={{ color: change >= 0 ? P.up : P.down, fontSize: 13, marginTop: 2, fontVariantNumeric: "tabular-nums" }}>
                {hidden ? "••" : `${change >= 0 ? "+" : "-"}${usd(Math.abs(change))}`}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function Side({ label, t, amount, setAmount, readOnly, balance }) {
  return (
    <div style={{ background: P.card, borderRadius: 16, padding: "14px 16px" }}>
      <div style={{ color: P.sub, fontSize: 13, fontWeight: 600 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
        <input
          value={amount}
          readOnly={readOnly}
          inputMode="decimal"
          placeholder="0"
          onChange={(e) => setAmount && setAmount(e.target.value.replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1"))}
          style={{ flex: 1, minWidth: 0, background: "none", border: 0, outline: "none", color: P.text, fontSize: 30, fontWeight: 600, fontFamily: font, padding: 0 }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: P.card2, borderRadius: 99, padding: "5px 10px 5px 5px", fontWeight: 600, fontSize: 15 }}>
          <Coin t={t} size={24} />
          {t.sym}
          <svg width="10" height="10" viewBox="0 0 10 10" stroke={P.sub} strokeWidth="1.6" fill="none"><path d="m2 3.5 3 3 3-3" /></svg>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", color: P.sub, fontSize: 13, marginTop: 8 }}>
        <span>{usd((+amount || 0) * t.price)}</span>
        <span>{balance}</span>
      </div>
    </div>
  );
}

function Trade() {
  const [pair, setPair] = useState([0, 2]);
  const [amount, setAmount] = useState("0.5");
  const [spin, setSpin] = useState(0);
  const [sent, setSent] = useState(false);
  const a = TOKENS[pair[0]], b = TOKENS[pair[1]];
  const out = (+amount || 0) * (a.price / b.price) * 0.997;
  const flip = () => {
    setSpin((s) => s + 180);
    setPair(([x, y]) => [y, x]);
    setAmount(out ? String(+out.toFixed(4)) : "");
  };
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ marginTop: 18 }}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 6 }}>
        <Side label="You Pay" t={a} amount={amount} setAmount={setAmount} balance={`${qty(a.held)} ${a.sym}`} />
        <motion.button
          onClick={flip}
          animate={{ rotate: spin }}
          whileTap={{ scale: 0.88 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -20, marginTop: -20, width: 40, height: 40, borderRadius: 99, border: `4px solid ${P.bg}`, background: P.card2, display: "grid", placeItems: "center", zIndex: 1, cursor: "pointer" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={P.purple} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 2v11M2 10l3 3 3-3M11 14V3M8 6l3-3 3 3" /></svg>
        </motion.button>
        <Side label="You Receive" t={b} amount={out ? String(+out.toFixed(6)) : ""} readOnly balance={`${qty(b.held)} ${b.sym}`} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", color: P.sub, fontSize: 13, margin: "14px 4px" }}>
        <span>Rate</span>
        <span style={{ color: P.text }}>1 {a.sym} ≈ {+(a.price / b.price).toPrecision(5)} {b.sym}</span>
      </div>
      <motion.button
        whileTap={{ scale: 0.97 }}
        disabled={!out}
        onClick={() => { setSent(true); setTimeout(() => setSent(false), 1800); }}
        style={{ width: "100%", height: 50, borderRadius: 14, border: 0, background: out ? P.purple : P.card2, color: out ? "#1C1C1C" : P.sub, fontSize: 16, fontWeight: 700, fontFamily: font, cursor: "pointer" }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={sent ? "s" : "r"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} style={{ display: "inline-block" }}>
            {sent ? "Swapped ✓" : out ? "Review" : "Enter an amount"}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}

function Explore({ moves }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      <div style={{ fontSize: 20, fontWeight: 700, margin: "22px 0 10px" }}>Trending Tokens ›</div>
      <div style={{ background: P.card, borderRadius: 16, padding: "4px 14px" }}>
        {TOKENS.map((t, i) => {
          const ch = moves[i].day * 100;
          return (
            <div key={t.sym} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderTop: i ? "1px solid #2A2A2A" : 0 }}>
              <span style={{ width: 16, color: P.sub, fontSize: 13 }}>{i + 1}</span>
              <Coin t={t} size={32} />
              <span style={{ flex: 1, fontWeight: 600, fontSize: 15 }}>{t.sym}</span>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{t.price < 0.01 ? "$" + t.price.toFixed(7) : usd(t.price * (1 + moves[i].day))}</div>
                <div style={{ color: ch >= 0 ? P.up : P.down, fontSize: 13 }}>{ch >= 0 ? "+" : ""}{ch.toFixed(2)}%</div>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

export default function PhantomWallet() {
  const [tab, setTab] = useState("Home");
  const [hidden, setHidden] = useState(false);
  const moves = useLivePrices();
  return (
    <div style={{ minHeight: "100vh", background: P.bg, color: P.text, fontFamily: font, position: "relative", overflow: "hidden" }}>
      <div style={{ padding: "18px 16px 110px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 34, height: 34, borderRadius: 99, background: "linear-gradient(135deg,#FFD66B,#FF7A59)", display: "grid", placeItems: "center", fontSize: 17, marginRight: 2 }}>🐸</div>
          {["Home", "Trade", "Explore"].map((t) => (
            <button key={t} onClick={() => setTab(t)} style={{ position: "relative", border: 0, background: "none", padding: "8px 14px", fontSize: 14, fontWeight: 600, fontFamily: font, color: tab === t ? "#1C1C1C" : P.sub, cursor: "pointer" }}>
              {tab === t ? (
                <motion.span layoutId="pill" transition={{ type: "spring", stiffness: 500, damping: 38 }} style={{ position: "absolute", inset: 0, borderRadius: 99, background: P.purple }} />
              ) : (
                <span style={{ position: "absolute", inset: 0, borderRadius: 99, background: P.card }} />
              )}
              <span style={{ position: "relative" }}>{t}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          {tab === "Home" && <Home key="h" moves={moves} hidden={hidden} setHidden={setHidden} />}
          {tab === "Trade" && <Trade key="t" />}
          {tab === "Explore" && <Explore key="e" moves={moves} />}
        </AnimatePresence>
      </div>

      {/* search + plus, floating at the bottom */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "28px 16px 24px", background: `linear-gradient(transparent, ${P.bg} 40%)`, display: "flex", gap: 10, alignItems: "center" }}>
        <div style={{ flex: 1, height: 44, borderRadius: 99, background: P.card, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", color: P.sub, fontSize: 15 }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={P.sub} strokeWidth="1.8" strokeLinecap="round"><circle cx="7" cy="7" r="5" /><path d="m11 11 3.5 3.5" /></svg>
          Search
        </div>
        <motion.button whileTap={{ scale: 0.9, rotate: 90 }} style={{ width: 44, height: 44, borderRadius: 99, border: 0, background: P.purple, display: "grid", placeItems: "center", cursor: "pointer" }}>
          <svg width="18" height="18" viewBox="0 0 18 18" stroke="#1C1C1C" strokeWidth="2.2" strokeLinecap="round"><path d="M9 2v14M2 9h14" /></svg>
        </motion.button>
      </div>
    </div>
  );
}
