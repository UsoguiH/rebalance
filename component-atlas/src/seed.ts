import type { Item } from "./types";
import type { Draft } from "./lib/store";

// Starter pack: one or two real, animated components per room so the world
// isn't empty on first launch. Each one previews live with framer-motion + Tailwind.

type Seed = Draft & { code: string };

const S: Seed[] = [
  {
    name: "Swipe Onboarding",
    room: "onboarding",
    tags: ["framer-motion", "drag", "dark", "carousel"],
    viewport: "mobile",
    layout: "full",
    code: `import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const slides = [
  { emoji: "🧭", title: "Find anything", body: "Every screen you love, one keystroke away.", from: "from-violet-500", to: "to-fuchsia-500" },
  { emoji: "⚡️", title: "Move fast", body: "Copy, tweak and ship in minutes, not days.", from: "from-sky-500", to: "to-cyan-400" },
  { emoji: "🎉", title: "Stay inspired", body: "Your personal library grows with every project.", from: "from-amber-400", to: "to-rose-500" },
];

export default function SwipeOnboarding() {
  const [[i, dir], setI] = useState([0, 0]);
  const go = (d) => setI(([n]) => [Math.min(slides.length - 1, Math.max(0, n + d)), d]);
  const s = slides[i];
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-between px-6 py-10 overflow-hidden">
      <button className="self-end text-sm text-zinc-400">Skip</button>
      <AnimatePresence mode="popLayout" custom={dir}>
        <motion.div
          key={i}
          custom={dir}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(_, info) => info.offset.x < -60 ? go(1) : info.offset.x > 60 && go(-1)}
          initial={{ x: dir >= 0 ? 280 : -280, opacity: 0, rotate: dir * 6 }}
          animate={{ x: 0, opacity: 1, rotate: 0 }}
          exit={{ x: dir >= 0 ? -280 : 280, opacity: 0, rotate: -dir * 6 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="flex flex-col items-center text-center cursor-grab active:cursor-grabbing"
        >
          <div className={"w-44 h-44 rounded-[2.5rem] bg-gradient-to-br " + s.from + " " + s.to + " grid place-items-center text-7xl shadow-2xl"}>
            <motion.span animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2.4 }}>{s.emoji}</motion.span>
          </div>
          <h1 className="mt-10 text-3xl font-bold tracking-tight">{s.title}</h1>
          <p className="mt-3 text-zinc-400 max-w-[16rem]">{s.body}</p>
        </motion.div>
      </AnimatePresence>
      <div className="w-full max-w-xs">
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, n) => (
            <motion.span key={n} animate={{ width: n === i ? 28 : 8, opacity: n === i ? 1 : 0.35 }} className="h-2 rounded-full bg-white" />
          ))}
        </div>
        <motion.button whileTap={{ scale: 0.96 }} onClick={() => go(1)} className="w-full rounded-2xl bg-white text-zinc-900 font-semibold py-4">
          {i === slides.length - 1 ? "Get started" : "Next"}
        </motion.button>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Checklist Welcome",
    room: "onboarding",
    tags: ["framer-motion", "light", "steps", "progress"],
    viewport: "mobile",
    layout: "full",
    code: `import { useState } from "react";
import { motion } from "framer-motion";

const steps = ["Create your profile", "Connect your calendar", "Invite a teammate", "Pick a theme"];

export default function ChecklistWelcome() {
  const [done, setDone] = useState([true, false, false, false]);
  const pct = done.filter(Boolean).length / steps.length;
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white px-6 py-12 text-slate-900">
      <p className="text-sm font-medium text-indigo-600">Welcome aboard 👋</p>
      <h1 className="mt-1 text-3xl font-bold">Let's set you up</h1>
      <div className="mt-6 h-3 rounded-full bg-indigo-100 overflow-hidden">
        <motion.div className="h-full bg-indigo-600 rounded-full" animate={{ width: pct * 100 + "%" }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
      </div>
      <p className="mt-2 text-sm text-slate-500">{Math.round(pct * 100)}% complete</p>
      <ul className="mt-8 space-y-3">
        {steps.map((s, i) => (
          <motion.li
            key={s}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            onClick={() => setDone((d) => d.map((v, n) => (n === i ? !v : v)))}
            className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 cursor-pointer"
          >
            <motion.span
              animate={{ backgroundColor: done[i] ? "#4f46e5" : "#ffffff", scale: done[i] ? [1, 1.25, 1] : 1 }}
              className="grid h-7 w-7 place-items-center rounded-full ring-2 ring-indigo-600 text-white text-sm"
            >
              {done[i] ? "✓" : ""}
            </motion.span>
            <span className={done[i] ? "line-through text-slate-400" : "font-medium"}>{s}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}`,
  },
  {
    name: "Logo Pulse Splash",
    room: "splash",
    tags: ["framer-motion", "dark", "logo", "loop"],
    viewport: "mobile",
    layout: "full",
    code: `import { motion } from "framer-motion";

export default function LogoPulseSplash() {
  return (
    <div className="min-h-screen bg-black grid place-items-center overflow-hidden">
      <div className="relative grid place-items-center">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute h-28 w-28 rounded-full border border-fuchsia-500/60"
            initial={{ scale: 0.6, opacity: 0.8 }}
            animate={{ scale: 3, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 2.4, delay: i * 0.8, ease: "easeOut" }}
          />
        ))}
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
          className="relative h-24 w-24 rounded-3xl bg-gradient-to-br from-fuchsia-500 to-violet-600 grid place-items-center shadow-[0_0_80px_-10px] shadow-fuchsia-500"
        >
          <svg viewBox="0 0 24 24" className="h-12 w-12 fill-white"><path d="M12 2 4 20l8-4 8 4z" /></svg>
        </motion.div>
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.8em" }}
          animate={{ opacity: 1, letterSpacing: "0.3em" }}
          transition={{ delay: 0.6, duration: 1 }}
          className="absolute top-36 text-white/80 text-sm font-semibold uppercase"
        >
          Northwind
        </motion.p>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Curtain Reveal Splash",
    room: "splash",
    tags: ["framer-motion", "light", "brand reveal"],
    viewport: "mobile",
    layout: "full",
    code: `import { motion } from "framer-motion";

export default function CurtainRevealSplash() {
  const word = "bloom".split("");
  return (
    <div className="relative min-h-screen bg-amber-50 grid place-items-center overflow-hidden">
      <motion.div className="absolute inset-0 bg-emerald-700 origin-top" initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ delay: 0.3, duration: 0.9, ease: [0.76, 0, 0.24, 1] }} />
      <h1 className="flex text-7xl font-black text-emerald-800 tracking-tight">
        {word.map((c, i) => (
          <motion.span key={i} initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 + i * 0.07, type: "spring", stiffness: 300, damping: 18 }}>
            {c}
          </motion.span>
        ))}
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.4, type: "spring" }} className="text-rose-400">.</motion.span>
      </h1>
    </div>
  );
}`,
  },
  {
    name: "Sign In Card",
    room: "auth",
    tags: ["framer-motion", "dark", "glass", "form"],
    viewport: "mobile",
    layout: "full",
    code: `import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function SignInCard() {
  const [mode, setMode] = useState("signin");
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_30%_20%,#3b0764,transparent_50%),radial-gradient(circle_at_80%_80%,#0c4a6e,transparent_50%)] bg-slate-950 grid place-items-center p-6">
      <motion.div layout className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-7 text-white">
        <div className="relative grid grid-cols-2 rounded-xl bg-white/5 p-1 text-sm">
          {["signin", "signup"].map((m) => (
            <button key={m} onClick={() => setMode(m)} className="relative py-2 font-medium">
              {mode === m && <motion.span layoutId="pill" className="absolute inset-0 rounded-lg bg-white/15" />}
              <span className="relative">{m === "signin" ? "Sign in" : "Sign up"}</span>
            </button>
          ))}
        </div>
        <div className="mt-6 space-y-3">
          <AnimatePresence initial={false}>
            {mode === "signup" && (
              <motion.input key="name" initial={{ height: 0, opacity: 0 }} animate={{ height: 48, opacity: 1 }} exit={{ height: 0, opacity: 0 }} placeholder="Full name" className="w-full rounded-xl bg-white/10 px-4 outline-none placeholder:text-white/40 focus:ring-2 ring-violet-400" />
            )}
          </AnimatePresence>
          <input placeholder="Email" className="w-full h-12 rounded-xl bg-white/10 px-4 outline-none placeholder:text-white/40 focus:ring-2 ring-violet-400" />
          <input type="password" placeholder="Password" className="w-full h-12 rounded-xl bg-white/10 px-4 outline-none placeholder:text-white/40 focus:ring-2 ring-violet-400" />
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="mt-6 w-full h-12 rounded-xl bg-gradient-to-r from-violet-500 to-sky-500 font-semibold">
          {mode === "signin" ? "Continue" : "Create account"}
        </motion.button>
        <p className="mt-4 text-center text-xs text-white/50">or continue with</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {["G", "", "in"].map((l) => <button key={l} className="h-11 rounded-xl bg-white/10 font-bold">{l}</button>)}
        </div>
      </motion.div>
    </div>
  );
}`,
  },
  {
    name: "Premium Paywall",
    room: "paywall",
    tags: ["framer-motion", "dark", "subscription", "gradient"],
    viewport: "mobile",
    layout: "full",
    code: `import { useState } from "react";
import { motion } from "framer-motion";

const plans = [
  { id: "year", label: "Yearly", price: "$39.99", note: "Save 58%", per: "$3.33 / mo" },
  { id: "month", label: "Monthly", price: "$7.99", note: "", per: "billed monthly" },
];

export default function PremiumPaywall() {
  const [pick, setPick] = useState("year");
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-500/20 via-zinc-950 to-zinc-950 text-white px-6 pt-14 pb-8 flex flex-col">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto text-6xl">👑</motion.div>
      <h1 className="mt-4 text-center text-3xl font-bold">Unlock Pro</h1>
      <ul className="mt-6 space-y-3 text-zinc-300">
        {["Unlimited projects", "Offline mode", "Custom themes", "Priority support"].map((f, i) => (
          <motion.li key={f} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.08 }} className="flex gap-3">
            <span className="text-amber-400">✦</span>{f}
          </motion.li>
        ))}
      </ul>
      <div className="mt-auto space-y-3">
        {plans.map((p) => (
          <button key={p.id} onClick={() => setPick(p.id)} className="relative w-full rounded-2xl p-4 text-left ring-1 ring-white/10 bg-white/5">
            {pick === p.id && <motion.span layoutId="ring" className="absolute inset-0 rounded-2xl ring-2 ring-amber-400" />}
            <div className="flex items-center justify-between">
              <div><p className="font-semibold">{p.label}</p><p className="text-xs text-zinc-400">{p.per}</p></div>
              <div className="text-right"><p className="font-bold">{p.price}</p>{p.note && <p className="text-xs text-amber-400">{p.note}</p>}</div>
            </div>
          </button>
        ))}
        <motion.button whileTap={{ scale: 0.97 }} animate={{ boxShadow: ["0 0 0px #f59e0b", "0 0 28px #f59e0b", "0 0 0px #f59e0b"] }} transition={{ repeat: Infinity, duration: 2.2 }} className="w-full rounded-2xl bg-amber-400 text-zinc-950 font-bold py-4">
          Start 7-day free trial
        </motion.button>
      </div>
    </div>
  );
}`,
  },
  {
    name: "No Messages Yet",
    room: "empty",
    tags: ["framer-motion", "dark", "svg", "illustration"],
    code: `import { motion } from "framer-motion";

export default function NoMessagesYet() {
  return (
    <div className="flex flex-col items-center text-center text-zinc-100 max-w-sm">
      <div className="relative h-40 w-48">
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }} className="absolute left-4 top-6 h-20 w-28 rounded-2xl rounded-bl-sm bg-emerald-400/90 shadow-lg shadow-emerald-500/20">
          <div className="m-4 space-y-2"><div className="h-2 w-16 rounded bg-white/70" /><div className="h-2 w-10 rounded bg-white/50" /></div>
        </motion.div>
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 3.4, ease: "easeInOut" }} className="absolute right-2 top-16 h-16 w-24 rounded-2xl rounded-br-sm bg-zinc-700">
          <div className="m-4 flex gap-1.5">
            {[0, 1, 2].map((i) => <motion.span key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }} className="h-2 w-2 rounded-full bg-zinc-300" />)}
          </div>
        </motion.div>
      </div>
      <h2 className="mt-4 text-xl font-semibold">No messages yet</h2>
      <p className="mt-2 text-sm text-zinc-400">When someone writes to you, it shows up here. Start the conversation yourself?</p>
      <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="mt-6 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-semibold text-zinc-950">New message</motion.button>
    </div>
  );
}`,
  },
  {
    name: "Search No Results",
    room: "empty",
    tags: ["framer-motion", "light", "search"],
    code: `import { motion } from "framer-motion";

export default function SearchNoResults() {
  return (
    <div className="rounded-3xl bg-white px-10 py-12 text-center shadow-xl max-w-sm">
      <motion.div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-slate-100 text-4xl" animate={{ rotate: [0, -12, 12, -6, 0] }} transition={{ repeat: Infinity, repeatDelay: 1.5, duration: 0.8 }}>
        🔍
      </motion.div>
      <h2 className="mt-6 text-lg font-semibold text-slate-900">No results for "glorp"</h2>
      <p className="mt-2 text-sm text-slate-500">Check the spelling or try a broader term.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {["buttons", "cards", "loaders"].map((t, i) => (
          <motion.span key={t} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.1 }} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {t}
          </motion.span>
        ))}
      </div>
    </div>
  );
}`,
  },
  {
    name: "Orbit Loader",
    room: "loaders",
    tags: ["framer-motion", "dark", "spinner", "loop"],
    code: `import { motion } from "framer-motion";

export default function OrbitLoader() {
  return (
    <div className="relative h-32 w-32">
      {[0, 1, 2].map((i) => (
        <motion.div key={i} className="absolute inset-0" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2 + i * 0.5, ease: "linear" }} style={{ padding: i * 16 }}>
          <div className="relative h-full w-full rounded-full border border-cyan-400/20">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_16px] shadow-cyan-300" />
          </div>
        </motion.div>
      ))}
      <motion.div className="absolute inset-[44px] rounded-full bg-cyan-400" animate={{ scale: [1, 1.25, 1] }} transition={{ repeat: Infinity, duration: 1.2 }} />
    </div>
  );
}`,
  },
  {
    name: "Skeleton Feed",
    room: "loaders",
    tags: ["dark", "skeleton", "shimmer", "loop"],
    code: `import { motion } from "framer-motion";

const Bar = ({ w, h = "h-3" }) => (
  <div className={"relative overflow-hidden rounded-md bg-zinc-800 " + w + " " + h}>
    <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" animate={{ x: ["-100%", "100%"] }} transition={{ repeat: Infinity, duration: 1.3, ease: "linear" }} />
  </div>
);

export default function SkeletonFeed() {
  return (
    <div className="w-[360px] space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3 rounded-2xl bg-zinc-900 p-4">
          <div className="h-11 w-11 shrink-0 rounded-full bg-zinc-800" />
          <div className="flex-1 space-y-2.5"><Bar w="w-1/3" /><Bar w="w-full" /><Bar w="w-4/5" /></div>
        </div>
      ))}
    </div>
  );
}`,
  },
  {
    name: "Stacked Toasts",
    room: "toasts",
    tags: ["framer-motion", "dark", "notification", "interactive"],
    code: `import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const kinds = [
  { icon: "✅", title: "Saved", body: "Your changes are live.", ring: "ring-emerald-500/40" },
  { icon: "📦", title: "Shipped", body: "Order #2241 is on its way.", ring: "ring-sky-500/40" },
  { icon: "⚠️", title: "Low storage", body: "You're using 92% of your plan.", ring: "ring-amber-500/40" },
];

export default function StackedToasts() {
  const [list, setList] = useState([{ id: 1, ...kinds[0] }]);
  const push = () => setList((l) => [...l, { id: Date.now(), ...kinds[l.length % kinds.length] }].slice(-4));
  return (
    <div className="flex flex-col items-center gap-10">
      <button onClick={push} className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-900">Show toast</button>
      <div className="relative h-40 w-80">
        <AnimatePresence>
          {list.map((t, i) => {
            const depth = list.length - 1 - i;
            return (
              <motion.div
                key={t.id}
                layout
                onClick={() => setList((l) => l.filter((x) => x.id !== t.id))}
                initial={{ y: 40, opacity: 0, scale: 0.9 }}
                animate={{ y: -depth * 12, scale: 1 - depth * 0.05, opacity: 1 - depth * 0.25 }}
                exit={{ x: 340, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                style={{ zIndex: i }}
                className={"absolute bottom-0 inset-x-0 flex cursor-pointer gap-3 rounded-2xl bg-zinc-900 p-4 text-white ring-1 " + t.ring}
              >
                <span className="text-xl">{t.icon}</span>
                <div><p className="font-semibold">{t.title}</p><p className="text-sm text-zinc-400">{t.body}</p></div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Glitch 404",
    room: "errors",
    kind: "html",
    tags: ["html", "dark", "glitch", "css animation"],
    code: `<div class="glitch-wrap">
  <h1 class="glitch" data-text="404">404</h1>
  <p>This page drifted off the map.</p>
  <a href="#">Take me home →</a>
</div>
<style>
  body { background:#07070c; }
  .glitch-wrap { min-height:100vh; display:grid; place-content:center; text-align:center; color:#e2e8f0; font-family:Inter, system-ui, sans-serif; }
  .glitch { position:relative; font-size:9rem; font-weight:900; margin:0; letter-spacing:-.04em; }
  .glitch::before, .glitch::after { content:attr(data-text); position:absolute; inset:0; }
  .glitch::before { color:#f43f5e; animation:g1 2s infinite linear alternate-reverse; clip-path:inset(0 0 60% 0); }
  .glitch::after { color:#22d3ee; animation:g2 1.6s infinite linear alternate-reverse; clip-path:inset(55% 0 0 0); }
  @keyframes g1 { 0%{transform:translate(-4px,-2px)} 25%{transform:translate(3px,1px)} 50%{transform:translate(-2px,3px)} 100%{transform:translate(4px,-1px)} }
  @keyframes g2 { 0%{transform:translate(4px,2px)} 30%{transform:translate(-3px,-1px)} 60%{transform:translate(2px,-3px)} 100%{transform:translate(-4px,1px)} }
  p { color:#94a3b8; margin:.5rem 0 1.5rem; }
  a { color:#fff; text-decoration:none; padding:.7rem 1.2rem; border:1px solid #ffffff22; border-radius:999px; }
</style>`,
  },
  {
    name: "Magnetic Button",
    room: "buttons",
    tags: ["framer-motion", "dark", "hover", "interactive"],
    code: `import { useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function MagneticButton() {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 14 });
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.35);
    y.set((e.clientY - r.top - r.height / 2) * 0.35);
  };
  return (
    <div className="p-16" onMouseMove={move} onMouseLeave={() => { x.set(0); y.set(0); }}>
      <motion.button ref={ref} style={{ x, y }} whileTap={{ scale: 0.92 }} className="rounded-full bg-violet-500 px-10 py-5 text-lg font-semibold text-white shadow-[0_10px_40px_-10px] shadow-violet-500">
        <motion.span style={{ x, y }} className="inline-block">Hover me</motion.span>
      </motion.button>
    </div>
  );
}`,
  },
  {
    name: "Shimmer CTA",
    room: "buttons",
    tags: ["dark", "gradient", "loop", "cta"],
    code: `import { motion } from "framer-motion";

export default function ShimmerCTA() {
  return (
    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-8 py-4 font-semibold text-white">
      <motion.span className="absolute inset-y-0 w-1/3 -skew-x-12 bg-white/30 blur-sm" animate={{ left: ["-40%", "140%"] }} transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut", repeatDelay: 0.6 }} />
      <span className="relative">Get early access →</span>
    </motion.button>
  );
}`,
  },
  {
    name: "Tilt Profile Card",
    room: "cards",
    tags: ["framer-motion", "3d", "hover", "glass"],
    code: `import { motion, useMotionValue, useTransform } from "framer-motion";

export default function TiltProfileCard() {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useTransform(my, [0, 1], [14, -14]);
  const rotateY = useTransform(mx, [0, 1], [-14, 14]);
  const glare = useTransform(mx, [0, 1], ["0%", "100%"]);
  return (
    <div style={{ perspective: 900 }}>
      <motion.div
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height); }}
        onMouseLeave={() => { mx.set(0.5); my.set(0.5); }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative w-72 overflow-hidden rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-700 p-6 text-white shadow-2xl"
      >
        <motion.div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,.35),transparent_60%)]" style={{ backgroundPositionX: glare }} />
        <div style={{ transform: "translateZ(40px)" }}>
          <div className="h-16 w-16 rounded-2xl bg-white/20 grid place-items-center text-3xl">🧑‍🚀</div>
          <h3 className="mt-5 text-xl font-bold">Nova Reyes</h3>
          <p className="text-sm text-white/70">Product designer · Lisbon</p>
          <div className="mt-6 grid grid-cols-3 text-center">
            {[["128", "shots"], ["14k", "followers"], ["312", "likes"]].map(([n, l]) => (
              <div key={l}><p className="font-bold">{n}</p><p className="text-[11px] uppercase tracking-wide text-white/60">{l}</p></div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}`,
  },
  {
    name: "Floating Label Input",
    room: "forms",
    tags: ["framer-motion", "light", "input", "label"],
    code: `import { useState } from "react";
import { motion } from "framer-motion";

export default function FloatingLabelInput() {
  const [v, setV] = useState("");
  const [focus, setFocus] = useState(false);
  const up = focus || v.length > 0;
  return (
    <div className="w-80 rounded-2xl bg-white p-6 shadow-xl">
      <label className="relative block">
        <motion.span animate={{ y: up ? -26 : 0, scale: up ? 0.82 : 1, color: focus ? "#16a34a" : "#64748b" }} className="pointer-events-none absolute left-3 top-3 origin-left">
          Email address
        </motion.span>
        <input value={v} onChange={(e) => setV(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} className="h-12 w-full rounded-xl border border-slate-200 px-3 pt-1 text-slate-900 outline-none" />
        <motion.span className="absolute bottom-0 left-3 right-3 h-0.5 origin-center rounded bg-green-600" animate={{ scaleX: focus ? 1 : 0 }} />
      </label>
      <p className="mt-3 text-xs text-slate-400">We'll never share it.</p>
    </div>
  );
}`,
  },
  {
    name: "Animated Tab Bar",
    room: "navigation",
    tags: ["framer-motion", "dark", "tab bar", "layoutid"],
    viewport: "mobile",
    code: `import { useState } from "react";
import { motion } from "framer-motion";

const tabs = [["🏠", "Home"], ["🔎", "Search"], ["❤️", "Saved"], ["👤", "Profile"]];

export default function AnimatedTabBar() {
  const [active, setActive] = useState("Home");
  return (
    <nav className="flex gap-1 rounded-full bg-zinc-900 p-1.5 ring-1 ring-white/10">
      {tabs.map(([icon, label]) => (
        <button key={label} onClick={() => setActive(label)} className="relative flex items-center gap-2 rounded-full px-4 py-2.5 text-sm text-white">
          {active === label && <motion.span layoutId="bubble" className="absolute inset-0 rounded-full bg-yellow-400" transition={{ type: "spring", bounce: 0.25, duration: 0.5 }} />}
          <span className="relative">{icon}</span>
          {active === label && <motion.span initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} className="relative overflow-hidden font-semibold text-zinc-900">{label}</motion.span>}
        </button>
      ))}
    </nav>
  );
}`,
  },
  {
    name: "Like Burst",
    room: "micro",
    tags: ["framer-motion", "dark", "heart", "interactive"],
    code: `import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LikeBurst() {
  const [liked, setLiked] = useState(false);
  const [n, setN] = useState(41);
  const toggle = () => { setLiked(!liked); setN((x) => x + (liked ? -1 : 1)); };
  return (
    <button onClick={toggle} className="flex items-center gap-3 rounded-full bg-zinc-900 px-5 py-3 text-white ring-1 ring-white/10">
      <span className="relative grid h-8 w-8 place-items-center">
        <AnimatePresence>
          {liked && [...Array(8)].map((_, i) => (
            <motion.span key={i} className="absolute h-1.5 w-1.5 rounded-full bg-rose-400"
              initial={{ x: 0, y: 0, opacity: 1 }}
              animate={{ x: Math.cos((i / 8) * Math.PI * 2) * 26, y: Math.sin((i / 8) * Math.PI * 2) * 26, opacity: 0 }}
              transition={{ duration: 0.6 }} />
          ))}
        </AnimatePresence>
        <motion.svg viewBox="0 0 24 24" className="h-7 w-7" animate={{ scale: liked ? [1, 1.4, 1] : 1 }}>
          <path d="M12 21s-7.5-4.6-9.5-9.2C1 8.3 3.4 4.5 7 4.5c2 0 3.6 1.1 5 2.8 1.4-1.7 3-2.8 5-2.8 3.6 0 6 3.8 4.5 7.3C19.5 16.4 12 21 12 21z" fill={liked ? "#fb7185" : "none"} stroke={liked ? "#fb7185" : "#a1a1aa"} strokeWidth="1.8" />
        </motion.svg>
      </span>
      <motion.span key={n} initial={{ y: liked ? 10 : -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-6 text-left font-semibold tabular-nums">{n}</motion.span>
    </button>
  );
}`,
  },
  {
    name: "Word Reveal Headline",
    room: "text",
    tags: ["framer-motion", "dark", "headline", "blur"],
    code: `import { motion } from "framer-motion";

const line = "Design is how it works, and how it moves.";

export default function WordRevealHeadline() {
  return (
    <h1 className="max-w-xl text-center text-5xl font-bold leading-tight text-white">
      {line.split(" ").map((w, i) => (
        <motion.span key={i} className="mr-3 inline-block" initial={{ opacity: 0, y: 24, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: i * 0.12, duration: 0.6 }}>
          {w === "moves." ? <span className="bg-gradient-to-r from-fuchsia-400 to-amber-300 bg-clip-text text-transparent">{w}</span> : w}
        </motion.span>
      ))}
    </h1>
  );
}`,
  },
  {
    name: "Aurora Background",
    room: "backgrounds",
    kind: "html",
    layout: "full",
    tags: ["html", "dark", "aurora", "gradient", "blur"],
    code: `<div class="aurora">
  <span></span><span></span><span></span>
  <h1>Northern lights, pure CSS</h1>
</div>
<style>
  body { margin:0; background:#020617; }
  .aurora { position:relative; min-height:100vh; overflow:hidden; display:grid; place-items:center; }
  .aurora span { position:absolute; width:60vmax; height:60vmax; border-radius:50%; filter:blur(80px); opacity:.55; mix-blend-mode:screen; animation:drift 14s ease-in-out infinite alternate; }
  .aurora span:nth-child(1) { background:#2dd4bf; top:-20%; left:-10%; }
  .aurora span:nth-child(2) { background:#8b5cf6; bottom:-30%; right:-10%; animation-duration:18s; }
  .aurora span:nth-child(3) { background:#0ea5e9; top:30%; left:30%; width:40vmax; height:40vmax; animation-duration:11s; }
  @keyframes drift { to { transform: translate(10vmax, -6vmax) rotate(40deg) scale(1.2); } }
  h1 { position:relative; color:#fff; font:700 3rem/1.1 Inter, system-ui, sans-serif; letter-spacing:-.03em; text-align:center; }
</style>`,
  },
  {
    name: "Shared Layout Gallery",
    room: "transitions",
    tags: ["framer-motion", "dark", "layoutid", "morph"],
    layout: "full",
    code: `import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const items = [
  { id: 1, c: "from-rose-400 to-orange-300", t: "Sunrise" },
  { id: 2, c: "from-sky-400 to-indigo-500", t: "Deep sea" },
  { id: 3, c: "from-emerald-400 to-lime-300", t: "Meadow" },
  { id: 4, c: "from-fuchsia-500 to-purple-700", t: "Nebula" },
];

export default function SharedLayoutGallery() {
  const [open, setOpen] = useState(null);
  const sel = items.find((i) => i.id === open);
  return (
    <div className="min-h-screen bg-zinc-950 p-10 grid place-items-center">
      <div className="grid grid-cols-2 gap-4">
        {items.map((i) => (
          <motion.div key={i.id} layoutId={"card-" + i.id} onClick={() => setOpen(i.id)} className={"h-36 w-48 cursor-pointer rounded-2xl bg-gradient-to-br p-4 " + i.c}>
            <motion.p layoutId={"title-" + i.id} className="font-bold text-white">{i.t}</motion.p>
          </motion.div>
        ))}
      </div>
      <AnimatePresence>
        {sel && (
          <motion.div className="fixed inset-0 grid place-items-center bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div layoutId={"card-" + sel.id} className={"h-80 w-[26rem] rounded-3xl bg-gradient-to-br p-8 " + sel.c}>
              <motion.p layoutId={"title-" + sel.id} className="text-3xl font-bold text-white">{sel.t}</motion.p>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} className="mt-3 text-white/80">Click anywhere to close. Both the card and its title morph with one shared layoutId.</motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}`,
  },
  {
    name: "Gradient Hero",
    room: "heroes",
    tags: ["framer-motion", "dark", "landing", "gradient"],
    layout: "full",
    code: `import { motion } from "framer-motion";

export default function GradientHero() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-[#07060f] text-white">
      <motion.div className="absolute -top-40 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-gradient-to-tr from-pink-600 via-violet-600 to-sky-500 opacity-40 blur-3xl" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 30, ease: "linear" }} />
      <nav className="relative flex items-center justify-between px-10 py-6 text-sm text-white/70">
        <span className="font-bold text-white">◆ Lumen</span>
        <div className="flex gap-8"><a>Product</a><a>Pricing</a><a>Docs</a></div>
        <a className="rounded-full bg-white/10 px-4 py-2 text-white">Sign in</a>
      </nav>
      <div className="relative mx-auto mt-24 max-w-3xl px-6 text-center">
        <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-block rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs text-white/70">New · Version 3 is here</motion.span>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-6 text-6xl font-bold tracking-tight">
          Ship interfaces that <span className="bg-gradient-to-r from-pink-400 to-sky-300 bg-clip-text text-transparent">feel alive</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mx-auto mt-6 max-w-xl text-lg text-white/60">
          A motion-first design system for teams who care about the last 10%.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-10 flex justify-center gap-3">
          <button className="rounded-xl bg-white px-6 py-3 font-semibold text-zinc-900">Start free</button>
          <button className="rounded-xl border border-white/15 px-6 py-3 font-semibold">Watch demo</button>
        </motion.div>
      </div>
    </section>
  );
}`,
  },
  {
    name: "Pricing Toggle",
    room: "pricing",
    tags: ["framer-motion", "light", "plans", "monthly", "yearly"],
    layout: "full",
    code: `import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const plans = [
  { name: "Starter", m: 9, y: 7, f: ["3 projects", "Basic analytics"] },
  { name: "Pro", m: 29, y: 23, f: ["Unlimited projects", "Advanced analytics", "Custom domain"], hot: true },
  { name: "Team", m: 79, y: 63, f: ["Everything in Pro", "SSO", "Audit log"] },
];

export default function PricingToggle() {
  const [yearly, setYearly] = useState(true);
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-16 text-slate-900">
      <h2 className="text-center text-4xl font-bold">Simple pricing</h2>
      <div className="mx-auto mt-6 flex w-fit items-center gap-3 rounded-full bg-white p-1 shadow ring-1 ring-slate-200">
        {["Monthly", "Yearly"].map((l) => {
          const on = (l === "Yearly") === yearly;
          return (
            <button key={l} onClick={() => setYearly(l === "Yearly")} className="relative rounded-full px-5 py-2 text-sm font-semibold">
              {on && <motion.span layoutId="seg" className="absolute inset-0 rounded-full bg-slate-900" />}
              <span className={"relative " + (on ? "text-white" : "text-slate-500")}>{l}</span>
            </button>
          );
        })}
      </div>
      <div className="mx-auto mt-10 grid max-w-4xl gap-5 md:grid-cols-3">
        {plans.map((p) => (
          <motion.div key={p.name} whileHover={{ y: -6 }} className={"rounded-3xl p-6 " + (p.hot ? "bg-slate-900 text-white shadow-2xl" : "bg-white ring-1 ring-slate-200")}>
            <p className="font-semibold">{p.name}</p>
            <div className="mt-4 flex items-end gap-1 h-12">
              <span className="text-4xl font-bold">$</span>
              <AnimatePresence mode="popLayout">
                <motion.span key={yearly ? "y" : "m"} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="text-4xl font-bold tabular-nums">
                  {yearly ? p.y : p.m}
                </motion.span>
              </AnimatePresence>
              <span className="mb-1 text-sm opacity-60">/mo</span>
            </div>
            <ul className="mt-6 space-y-2 text-sm opacity-80">{p.f.map((f) => <li key={f}>✓ {f}</li>)}</ul>
          </motion.div>
        ))}
      </div>
    </div>
  );
}`,
  },
  {
    name: "Revenue KPI Cards",
    room: "dashboards",
    tags: ["framer-motion", "dark", "stats", "chart"],
    layout: "full",
    code: `import { useEffect } from "react";
import { motion, useMotionValue, useTransform, animate } from "framer-motion";

function Counter({ to, prefix = "" }) {
  const v = useMotionValue(0);
  const text = useTransform(v, (n) => prefix + Math.round(n).toLocaleString());
  useEffect(() => { const c = animate(v, to, { duration: 1.4, ease: "easeOut" }); return c.stop; }, [to]);
  return <motion.span>{text}</motion.span>;
}

const bars = [30, 52, 41, 66, 58, 80, 72, 94];

export default function RevenueKPICards() {
  return (
    <div className="min-h-screen bg-zinc-950 p-10 text-white">
      <div className="grid max-w-4xl grid-cols-3 gap-4">
        {[["Revenue", 48210, "$"], ["Customers", 1284, ""], ["Churn", 2, ""]].map(([l, n, p], i) => (
          <motion.div key={l} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="rounded-2xl bg-zinc-900 p-5 ring-1 ring-white/5">
            <p className="text-sm text-zinc-400">{l}</p>
            <p className="mt-2 text-3xl font-bold"><Counter to={n} prefix={p} />{l === "Churn" ? "%" : ""}</p>
          </motion.div>
        ))}
        <div className="col-span-3 rounded-2xl bg-zinc-900 p-6 ring-1 ring-white/5">
          <p className="text-sm text-zinc-400">Last 8 weeks</p>
          <div className="mt-6 flex h-40 items-end gap-3">
            {bars.map((h, i) => (
              <motion.div key={i} className="flex-1 rounded-t-lg bg-gradient-to-t from-sky-600 to-sky-400" initial={{ height: 0 }} animate={{ height: h + "%" }} transition={{ delay: 0.3 + i * 0.06, type: "spring", stiffness: 120, damping: 16 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    name: "Draggable Bottom Sheet",
    room: "overlays",
    tags: ["framer-motion", "light", "drag", "sheet"],
    viewport: "mobile",
    layout: "full",
    code: `import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function DraggableBottomSheet() {
  const [open, setOpen] = useState(true);
  return (
    <div className="relative min-h-screen bg-slate-200 grid place-items-center overflow-hidden">
      <button onClick={() => setOpen(true)} className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white">Open sheet</button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="absolute inset-0 bg-black/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div
              className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-6 pb-10"
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, i) => (i.offset.y > 100 || i.velocity.y > 500) && setOpen(false)}
            >
              <div className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-slate-300" />
              <h3 className="text-xl font-bold text-slate-900">Share this design</h3>
              <div className="mt-6 grid grid-cols-4 gap-4 text-center text-xs text-slate-600">
                {["💬 Message", "✉️ Mail", "🔗 Copy link", "⋯ More"].map((s) => {
                  const [e, ...l] = s.split(" ");
                  return <div key={s}><div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-2xl">{e}</div>{l.join(" ")}</div>;
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}`,
  },
];

export async function starterPack(): Promise<Draft[]> {
  const now = Date.now();
  // Stagger timestamps so "recent" ordering looks natural.
  return S.map((s, i) => ({ ...s, createdAt: now - i * 3600_000, updatedAt: now - i * 3600_000 }));
}

const ADJ = ["Neon", "Soft", "Brutal", "Glassy", "Minimal", "Retro", "Bouncy", "Calm", "Cosmic", "Paper", "Velvet", "Electric", "Frosted", "Sunset", "Mono", "Pastel", "Midnight", "Candy", "Arctic", "Golden"];
const COLORS = ["violet", "indigo", "sky", "cyan", "emerald", "lime", "amber", "orange", "rose", "pink", "fuchsia", "teal"];
const EXTRA_TAGS = ["mobile", "desktop", "ios", "android", "saas", "fintech", "health", "travel", "ecommerce", "social", "minimal", "playful", "corporate", "rtl"];

/** Generates many varied copies of the starter pack: proves search stays instant at 1000+. */
export function stressPack(count: number): Draft[] {
  const out: Draft[] = [];
  const now = Date.now();
  for (let n = 0; n < count; n++) {
    const base = S[n % S.length];
    const adj = ADJ[(n * 7) % ADJ.length];
    const color = COLORS[(n * 5) % COLORS.length];
    const swapFrom = COLORS.find((c) => base.code.includes(c + "-")) ?? "violet";
    const code = base.code.split(swapFrom + "-").join(color + "-") + `\n// variant ${n}`;
    out.push({
      ...base,
      name: `${adj} ${base.name}${n >= S.length * ADJ.length ? " " + Math.floor(n / (S.length * ADJ.length) + 1) : ""}`,
      code,
      tags: [...(base.tags ?? []), color, EXTRA_TAGS[n % EXTRA_TAGS.length]],
      createdAt: now - n * 600_000,
      updatedAt: now - n * 600_000,
    });
  }
  return out;
}
