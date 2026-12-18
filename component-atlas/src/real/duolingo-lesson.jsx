import { useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";

// Duolingo's "Translate this sentence" exercise: tap words into the answer,
// press CHECK, and the green (or red) sheet rises from the bottom.

const LESSON = [
  { prompt: "¿Dónde está la biblioteca?", answer: "Where is the library", words: ["the", "Where", "book", "library", "are", "is", "store"] },
  { prompt: "Quiero un café, por favor.", answer: "I want a coffee please", words: ["coffee", "you", "want", "tea", "please", "I", "the", "a"] },
  { prompt: "Mi hermana come manzanas.", answer: "My sister eats apples", words: ["apples", "brother", "My", "drinks", "eats", "sister", "an"] },
];
const PRAISE = ["Nice job!", "Amazing!", "Great work!", "Excellent!"];

const C = {
  green: "#58CC02", greenDark: "#58A700", greenBg: "#D7FFB8",
  red: "#FF4B4B", redDark: "#EA2B2B", redBg: "#FFDFE0",
  ink: "#4B4B4B", grey: "#AFAFAF", line: "#E5E5E5", macaw: "#1CB0F6",
};
const font = '"Nunito", ui-rounded, "SF Pro Rounded", system-ui, sans-serif';

function Button({ children, color, shadow, onClick, disabled }) {
  const [down, setDown] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onPointerDown={() => setDown(true)}
      onPointerUp={() => setDown(false)}
      onPointerLeave={() => setDown(false)}
      style={{
        width: "100%", height: 50, borderRadius: 16, border: 0, fontFamily: font,
        fontSize: 17, fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase",
        background: disabled ? C.line : color, color: disabled ? C.grey : "#fff",
        boxShadow: disabled || down ? "none" : `0 4px 0 ${shadow}`,
        transform: down && !disabled ? "translateY(4px)" : "none",
        transition: "transform .06s, box-shadow .06s", cursor: disabled ? "default" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function Chip({ id, word, onClick, ghost }) {
  if (ghost)
    return <span style={{ display: "inline-block", padding: "9px 14px", border: `2px solid ${C.line}`, borderRadius: 12, background: C.line, color: "transparent", fontSize: 17, lineHeight: "22px", fontWeight: 600 }}>{word}</span>;
  return (
    <motion.button
      layoutId={id}
      onClick={onClick}
      whileTap={{ y: 2, boxShadow: `0 0px 0 ${C.line}` }}
      transition={{ type: "spring", stiffness: 520, damping: 34 }}
      style={{
        display: "inline-block", padding: "9px 14px", borderRadius: 12, border: `2px solid ${C.line}`, background: "#fff", lineHeight: "22px", margin: 0,
        boxShadow: `0 2px 0 ${C.line}`, fontFamily: font, fontSize: 17, fontWeight: 600, color: C.ink, cursor: "pointer",
      }}
    >
      {word}
    </motion.button>
  );
}

function Speaker() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={C.macaw}>
      <path d="M3 9.5v5a1.5 1.5 0 0 0 1.5 1.5H7l4.3 3.6c.8.7 2 .1 2-.9V5.3c0-1-1.2-1.6-2-.9L7 8H4.5A1.5 1.5 0 0 0 3 9.5Z" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.6 6a8.5 8.5 0 0 1 0 12" stroke={C.macaw} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

// an original little tutor (not Duolingo's characters)
function Tutor({ talking }) {
  return (
    <motion.svg width="96" height="120" viewBox="0 0 96 120" animate={talking ? { y: [0, -4, 0] } : {}} transition={{ duration: 0.5 }}>
      <ellipse cx="48" cy="114" rx="30" ry="5" fill="#0000000f" />
      <path d="M18 112c0-22 12-34 30-34s30 12 30 34Z" fill="#CE82FF" />
      <path d="M38 80h20l-10 14Z" fill="#fff" />
      <circle cx="48" cy="48" r="28" fill="#FFC9A3" />
      <path d="M20 46c0-18 12-28 28-28s28 10 28 28c-6-8-16-12-28-12-12 0-22 4-28 12Z" fill="#3C2A21" />
      <circle cx="38" cy="52" r="3.6" fill="#3C2A21" />
      <circle cx="58" cy="52" r="3.6" fill="#3C2A21" />
      <motion.path d="M40 64q8 7 16 0" stroke="#3C2A21" strokeWidth="3" strokeLinecap="round" fill="none"
        animate={talking ? { d: ["M40 64q8 7 16 0", "M41 63q7 10 14 0", "M40 64q8 7 16 0"] } : {}} transition={{ duration: 0.5 }} />
      <circle cx="30" cy="60" r="4" fill="#FF9F9F" opacity=".6" />
      <circle cx="66" cy="60" r="4" fill="#FF9F9F" opacity=".6" />
    </motion.svg>
  );
}

export default function DuolingoLesson() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(0); // exercises answered right
  const [hearts, setHearts] = useState(5);
  const [picked, setPicked] = useState([]); // chip indexes, in answer order
  const [result, setResult] = useState(null); // "right" | "wrong" | null
  const [talk, setTalk] = useState(0);
  const ex = LESSON[step % LESSON.length];
  const say = (picked.map((i) => ex.words[i]).join(" "));

  const check = () => {
    const ok = say.toLowerCase() === ex.answer.toLowerCase();
    setResult(ok ? "right" : "wrong");
    if (ok) setDone((d) => Math.min(LESSON.length, d + 1));
    else setHearts((h) => Math.max(0, h - 1));
  };
  const next = () => {
    if (result === "right") setStep((s) => s + 1);
    if (result === "right" && done >= LESSON.length) { setDone(0); setHearts(5); }
    setPicked([]);
    setResult(null);
  };
  const toggle = (i) => {
    if (result) return;
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  };
  const right = result === "right";

  return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: font, color: C.ink, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
      {/* top bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 16px 8px" }}>
        <svg width="18" height="18" viewBox="0 0 18 18" stroke={C.grey} strokeWidth="2.6" strokeLinecap="round"><path d="M2 2l14 14M16 2 2 16" /></svg>
        <div style={{ flex: 1, height: 16, borderRadius: 99, background: C.line, overflow: "hidden" }}>
          <motion.div
            animate={{ width: `${Math.max(6, (done / LESSON.length) * 100)}%` }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
            style={{ height: "100%", borderRadius: 99, background: C.green, position: "relative" }}
          >
            <div style={{ position: "absolute", left: 8, right: 8, top: 4, height: 4, borderRadius: 99, background: "#ffffff55" }} />
          </motion.div>
        </div>
        <motion.div key={hearts} animate={{ scale: [1, 1.35, 1], rotate: [0, -12, 0] }} transition={{ duration: 0.4 }} style={{ display: "flex", alignItems: "center", gap: 6, color: C.red, fontWeight: 800, fontSize: 17 }}>
          <svg width="26" height="24" viewBox="0 0 26 24"><path d="M13 23S1 15.6 1 7.6C1 3.9 3.8 1 7.3 1c2.4 0 4.5 1.3 5.7 3.3C14.2 2.3 16.3 1 18.7 1 22.2 1 25 3.9 25 7.6 25 15.6 13 23 13 23Z" fill={C.red} /><path d="M6 6.5c.6-1.5 2-2.3 3.4-2.1" stroke="#fff" strokeOpacity=".5" strokeWidth="2.4" strokeLinecap="round" fill="none" /></svg>
          {hearts}
        </motion.div>
      </div>

      <div style={{ flex: 1, padding: "16px 16px 0", display: "flex", flexDirection: "column" }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: C.ink }}>Translate this sentence</h1>

        {/* tutor + speech bubble */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginTop: 20 }}>
          <Tutor talking={talk} key={"t" + talk} />
          <AnimatePresence mode="wait">
            <motion.button
              key={step}
              initial={{ opacity: 0, scale: 0.9, x: -8 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0 }}
              onClick={() => setTalk((t) => t + 1)}
              style={{ position: "relative", marginBottom: 46, padding: "12px 14px", border: `2px solid ${C.line}`, borderRadius: 16, background: "#fff", display: "flex", gap: 8, alignItems: "center", fontFamily: font, fontSize: 17, color: C.ink, textAlign: "left", cursor: "pointer" }}
            >
              <span style={{ position: "absolute", left: -9, bottom: 14, width: 14, height: 14, background: "#fff", borderLeft: `2px solid ${C.line}`, borderBottom: `2px solid ${C.line}`, transform: "rotate(45deg)" }} />
              <Speaker />
              <span style={{ borderBottom: `2px dashed ${C.line}`, paddingBottom: 1 }}>{ex.prompt}</span>
            </motion.button>
          </AnimatePresence>
        </div>

        <LayoutGroup>
          {/* answer lines */}
          <div style={{ position: "relative", minHeight: 124, marginTop: 4 }}>
            <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(transparent 59px, ${C.line} 59px, ${C.line} 61px, transparent 61px)`, backgroundSize: "100% 62px" }} />
            <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: "14px 6px", padding: "9px 0" }}>
              {picked.map((i) => (
                <Chip key={i} id={`w${step}-${i}`} word={ex.words[i]} onClick={() => toggle(i)} />
              ))}
            </div>
          </div>

          {/* word bank */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 40 }}>
            {ex.words.map((w, i) => (
              <span key={i} style={{ position: "relative" }}>
                <Chip ghost word={w} />
                {!picked.includes(i) && (
                  <span style={{ position: "absolute", inset: 0 }}>
                    <Chip id={`w${step}-${i}`} word={w} onClick={() => toggle(i)} />
                  </span>
                )}
              </span>
            ))}
          </div>
        </LayoutGroup>
      </div>

      {/* CHECK */}
      <div style={{ padding: "24px 16px 28px", borderTop: `2px solid ${C.line}`, marginTop: 24 }}>
        <Button color={C.green} shadow={C.greenDark} disabled={!picked.length} onClick={check}>Check</Button>
      </div>

      {/* the result sheet */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
            style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: right ? C.greenBg : C.redBg, padding: "18px 16px 28px" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: right ? 18 : 6 }}>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18, delay: 0.08 }}
                style={{ width: 32, height: 32, borderRadius: 99, background: "#fff", display: "grid", placeItems: "center" }}>
                {right ? (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.greenDark} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m2.5 8.5 3.5 3.5 7.5-8" /></svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 14 14" stroke={C.redDark} strokeWidth="3" strokeLinecap="round"><path d="M2 2l10 10M12 2 2 12" /></svg>
                )}
              </motion.div>
              <div style={{ fontSize: 24, fontWeight: 800, color: right ? C.greenDark : C.redDark }}>
                {right ? PRAISE[step % PRAISE.length] : "Correct solution:"}
              </div>
            </div>
            {!right && <div style={{ fontSize: 17, color: C.redDark, marginBottom: 18, marginLeft: 2 }}>{ex.answer}.</div>}
            <Button color={right ? C.green : C.red} shadow={right ? C.greenDark : C.redDark} onClick={next}>
              {right ? "Continue" : "Got it"}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
