import type { District, Room } from "./types";

export const LOBBY_ID = "lobby";

export const DISTRICTS: District[] = [
  { id: "flows", name: "Flows", x: -560, y: -330 },
  { id: "feedback", name: "Feedback", x: 560, y: -330 },
  { id: "blocks", name: "Building Blocks", x: -560, y: 330 },
  { id: "motion", name: "Motion Lab", x: 560, y: 330 },
  { id: "pages", name: "Pages", x: 0, y: 560 },
  { id: "custom", name: "Your Rooms", x: 0, y: -560 },
];

export const DEFAULT_ROOMS: Room[] = [
  // Flows
  { id: "onboarding", name: "Onboarding", icon: "rocket", color: "#7c5cff", district: "flows", viewport: "mobile",
    keywords: ["onboarding", "onboard", "welcome", "walkthrough", "get started", "getstarted", "intro", "slides", "step", "steps", "tour", "carousel", "swipe", "skip"] },
  { id: "splash", name: "Splash Screens", icon: "sparkles", color: "#ff5ca8", district: "flows", viewport: "mobile",
    keywords: ["splash", "launch", "boot", "logo", "intro screen", "app start", "brand reveal", "launch screen"] },
  { id: "auth", name: "Auth", icon: "key", color: "#38bdf8", district: "flows", viewport: "mobile",
    keywords: ["login", "log in", "sign in", "signin", "signup", "sign up", "register", "password", "otp", "verify", "auth", "forgot", "magic link"] },
  { id: "paywall", name: "Paywalls", icon: "crown", color: "#fbbf24", district: "flows", viewport: "mobile",
    keywords: ["paywall", "premium", "subscribe", "subscription", "upgrade", "pro plan", "unlock", "trial"] },

  // Feedback
  { id: "empty", name: "Empty States", icon: "inbox", color: "#34d399", district: "feedback", viewport: "desktop",
    keywords: ["empty", "no items", "no results", "nothing here", "no data", "no messages", "zero state", "blank", "not found yet", "get started by", "no projects"] },
  { id: "loaders", name: "Loaders", icon: "loader", color: "#22d3ee", district: "feedback", viewport: "desktop",
    keywords: ["loader", "loading", "spinner", "skeleton", "progress", "shimmer", "pending", "spin"] },
  { id: "toasts", name: "Toasts & Alerts", icon: "bell", color: "#f97316", district: "feedback", viewport: "desktop",
    keywords: ["toast", "snackbar", "alert", "notification", "notify", "banner", "callout", "sonner", "badge", "status", "operational", "indicator"] },
  { id: "errors", name: "Errors & 404", icon: "alert", color: "#f43f5e", district: "feedback", viewport: "desktop",
    keywords: ["404", "error", "not found", "500", "oops", "something went wrong", "offline", "maintenance", "glitch"] },

  // Building blocks
  { id: "logos", name: "Logos", icon: "sparkles", color: "#4cc95e", district: "blocks", viewport: "square",
    keywords: ["logo", "logomark", "logotype", "wordmark", "monogram", "emblem", "brand mark", "brandmark", "favicon", "app icon"] },
  { id: "buttons", name: "Buttons", icon: "pointer", color: "#a78bfa", district: "blocks", viewport: "desktop",
    keywords: ["button", "btn", "cta", "click", "magnetic", "ripple", "toggle", "switch"] },
  { id: "cards", name: "Cards", icon: "cards", color: "#60a5fa", district: "blocks", viewport: "desktop",
    keywords: ["card", "tile", "profile card", "product card", "tilt", "bento", "grid item", "testimonial"] },
  { id: "forms", name: "Forms & Inputs", icon: "input", color: "#4ade80", district: "blocks", viewport: "desktop",
    keywords: ["input", "form", "field", "textarea", "select", "dropdown", "checkbox", "radio", "slider", "search bar", "label", "combobox", "date picker"] },
  { id: "navigation", name: "Navigation", icon: "compass", color: "#facc15", district: "blocks", viewport: "desktop",
    keywords: ["navbar", "nav", "navigation", "menu", "sidebar", "tab bar", "tabs", "breadcrumb", "header", "dock", "bottom bar", "pagination"] },

  // Motion lab
  { id: "micro", name: "Micro-interactions", icon: "zap", color: "#fb7185", district: "motion", viewport: "desktop",
    keywords: ["micro", "interaction", "hover", "like", "heart", "confetti", "burst", "haptic", "press", "drag", "gesture", "whileTap", "whilehover"] },
  { id: "text", name: "Text Effects", icon: "type", color: "#e879f9", district: "motion", viewport: "desktop",
    keywords: ["typewriter", "headline", "word", "words", "letters", "characters", "gradient text", "text reveal", "text effect", "scramble", "marquee", "ticker", "split text"] },
  { id: "backgrounds", name: "Backgrounds", icon: "waves", color: "#2dd4bf", district: "motion", viewport: "desktop",
    keywords: ["background", "aurora", "gradient", "mesh", "noise", "particles", "stars", "grid background", "blob", "wave", "beams", "spotlight"] },
  { id: "transitions", name: "Page Transitions", icon: "shuffle", color: "#818cf8", district: "motion", viewport: "desktop",
    keywords: ["page transition", "route transition", "transitions", "shared layout", "layoutid", "morph", "gallery", "wipe", "curtain"] },

  // Pages
  { id: "heroes", name: "Hero Sections", icon: "layout", color: "#f472b6", district: "pages", viewport: "desktop",
    keywords: ["hero", "landing", "headline", "above the fold", "saas", "section", "marketing", "home page"] },
  { id: "pricing", name: "Pricing", icon: "tag", color: "#fde047", district: "pages", viewport: "desktop",
    keywords: ["pricing", "price", "plan", "plans", "billing", "monthly", "yearly", "annual", "per month", "/mo", "tier"] },
  { id: "dashboards", name: "Dashboards", icon: "chart", color: "#38bdf8", district: "pages", viewport: "desktop",
    keywords: ["dashboard", "stats", "chart", "analytics", "kpi", "metric", "table", "admin", "graph", "revenue"] },
  { id: "overlays", name: "Modals & Sheets", icon: "layers", color: "#c084fc", district: "pages", viewport: "mobile",
    keywords: ["modal", "dialog", "sheet", "bottom sheet", "drawer", "popover", "tooltip", "overlay", "lightbox", "popup"] },
];

export const ROOM_COLORS = [
  "#7c5cff", "#ff5ca8", "#38bdf8", "#fbbf24", "#34d399", "#22d3ee", "#f97316", "#f43f5e",
  "#a78bfa", "#60a5fa", "#4ade80", "#facc15", "#fb7185", "#e879f9", "#2dd4bf", "#818cf8",
];

export const ROOM_ICONS = [
  "box", "rocket", "sparkles", "key", "crown", "inbox", "loader", "bell", "alert", "pointer", "cards",
  "input", "compass", "zap", "type", "waves", "shuffle", "layout", "tag", "chart", "layers", "star", "heart", "globe",
];

export const TILE_W = 196;
export const TILE_H = 132;
const GAP_X = 230;
const GAP_Y = 170;

export interface PlacedRoom extends Room {
  x: number; // centre in world space
  y: number;
}

/** Lay every room out on the world map, clustered by district. */
export function layoutRooms(rooms: Room[]): PlacedRoom[] {
  const out: PlacedRoom[] = [];
  for (const d of DISTRICTS) {
    const members = rooms.filter((r) => r.district === d.id);
    if (d.id === "custom") {
      const cols = Math.min(4, Math.max(1, members.length));
      members.forEach((r, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        out.push({ ...r, x: d.x + (col - (cols - 1) / 2) * GAP_X, y: d.y - row * GAP_Y });
      });
      continue;
    }
    members.forEach((r, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      out.push({ ...r, x: d.x + (col - 0.5) * GAP_X, y: d.y + (row - 0.5) * GAP_Y });
    });
  }
  return out;
}

export const LOBBY: PlacedRoom = {
  id: LOBBY_ID,
  name: "Lobby",
  icon: "home",
  color: "#ffffff",
  district: "hub",
  keywords: [],
  viewport: "desktop",
  x: 0,
  y: 0,
};
