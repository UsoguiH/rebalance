import type { Draft } from "./lib/store";
// Real components, rebuilt from real apps: their layout, colours and motion,
// with our own drawings (no logos, mascots or photos from the apps).
import duolingo from "./real/duolingo-lesson.jsx?raw";
import phantom from "./real/phantom-wallet.jsx?raw";
import revolut from "./real/revolut-home.jsx?raw";
import cashapp from "./real/cashapp-keypad.jsx?raw";

const REAL: Draft[] = [
  {
    name: "Duolingo · Translate and check",
    room: "overlays",
    tags: ["duolingo", "real app", "lesson", "word bank", "bottom sheet", "light"],
    notes: "Duolingo's lesson screen: tap words into the answer, press Check, and the green or red sheet rises. Hearts drop on a wrong answer, the progress bar fills on a right one.",
    code: duolingo,
  },
  {
    name: "Phantom · Wallet home and swap",
    room: "dashboards",
    tags: ["phantom", "real app", "crypto", "wallet", "swap", "dark"],
    notes: "Phantom's wallet: Home, Trade and Explore pills, a live balance (tap it to hide), token rows that tick, and the You Pay / You Receive swap with the flip button.",
    code: phantom,
  },
  {
    name: "Revolut · Account home",
    room: "dashboards",
    tags: ["revolut", "real app", "bank", "balance", "transactions", "dark"],
    notes: "Revolut's home: swipe the balance to change account, Add money counts the balance up and slides the top-up into the list.",
    code: revolut,
  },
  {
    name: "Cash App · Money pad",
    room: "forms",
    tags: ["cash app", "real app", "keypad", "payments", "green"],
    notes: "Cash App's pad: digits pop in, a wrong key shakes the amount, Pay or Request shows the check. The computer keyboard works too.",
    code: cashapp,
  },
];

export async function realPack(): Promise<Draft[]> {
  const now = Date.now();
  return REAL.map((d, i) => ({ ...d, viewport: "mobile", layout: "full", kind: "react", createdAt: now - i * 60_000, updatedAt: now - i * 60_000 }));
}

// The demo components the app used to start with (and their ~1,200 generated copies).
const DEMO = ["Swipe Onboarding", "Checklist Welcome", "Logo Pulse Splash", "Curtain Reveal Splash", "Sign In Card", "Premium Paywall", "No Messages Yet", "Search No Results", "Orbit Loader", "Skeleton Feed", "Stacked Toasts", "Glitch 404", "Magnetic Button", "Shimmer CTA", "Tilt Profile Card", "Floating Label Input", "Animated Tab Bar", "Like Burst", "Word Reveal Headline", "Aurora Background", "Shared Layout Gallery", "Gradient Hero", "Pricing Toggle", "Revenue KPI Cards", "Draggable Bottom Sheet"];
const ADJ = ["Neon", "Soft", "Brutal", "Glassy", "Minimal", "Retro", "Bouncy", "Calm", "Cosmic", "Paper", "Velvet", "Electric", "Frosted", "Sunset", "Mono", "Pastel", "Midnight", "Candy", "Arctic", "Golden"];
const DEMO_NAME = new RegExp(`^(?:(?:${ADJ.join("|")}) )?(?:${DEMO.join("|")})(?: \\d+)?$`);
export const isDemo = (name: string) => DEMO_NAME.test(name);
