import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { J, type JName } from "./icons";

// One visual language for every piece of chrome:
// white pills and circles that float on soft shadows, dark rounded popovers with grey
// glyphs, and soft grey status pills. Motion is springy with a short blur on the way in.

/** Type tokens: the CSS variables in index.css, so every inline style reads the same system. */
/** How a sheet leaves: a quick slide, no spring tail. */
export const OUT = { duration: 0.2, ease: [0.4, 0, 1, 1] } as const;

export const FONT = "var(--font-sans)";
export const W_TEXT = "var(--weight-text)";
export const W_UI = "var(--weight-ui)";
export const spring = {
  type: "spring" as const,
  stiffness: 500,
  damping: 32,
  mass: 0.9,
};
export const pop = {
  initial: { opacity: 0, scale: 0.92, filter: "blur(6px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.94, filter: "blur(6px)" },
  transition: { ...spring, opacity: { duration: 0.18 } },
};

export const ink = {
  dark: "#2c2c2e",
  darkHover: "#3a3a3c",
  mute: "#a1a1a6",
  soft: "var(--raised)",
  line: "rgba(0,0,0,0.06)",
  green: "#4cc95e",
};

export const whitePill: CSSProperties = {
  background: "var(--glass)",
  backdropFilter: "blur(24px) saturate(180%)",
  WebkitBackdropFilter: "blur(24px) saturate(180%)",
  border: "1px solid var(--glass-border)",
  boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 12px 32px rgba(0,0,0,0.09)",
};


// ---------- layout: a dark sidebar on wide screens, a slim bar + drawer on phones ----------
/** At or above this width the sidebar is docked. */
export const WIDE = 900;
/** Sidebar panel width and the gap around it. */
export const SIDE_PANEL = 256;
export const SIDE_GAP = 12;
export const SIDE_W = SIDE_PANEL + SIDE_GAP * 2;
/** Height of the phone bar; the shelves start under it. */
export const BAR_H = 64;
export const isWide = () => typeof window !== "undefined" && window.innerWidth >= WIDE;
/** Where the shelves sit in the window. */
export const stageInset = (wide = isWide()) => (wide ? { left: SIDE_W, top: 0 } : { left: 0, top: BAR_H });
export const stageSize = () => {
  const i = stageInset();
  return { w: Math.max(1, window.innerWidth - i.left), h: Math.max(1, window.innerHeight - i.top) };
};
export function useWide() {
  const [wide, setWide] = useState(isWide);
  useEffect(() => {
    const on = () => setWide(isWide());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return wide;
}

/** The sidebar's dark palette (one family with the menus). */
export const night = {
  panel: "#262628",
  raised: "#2f2f31",
  hover: "#353537",
  active: "#3c3c3f",
  line: "transparent",
  text: "#f5f5f7",
  sub: "#848486",
  faint: "#6c6c6f",
};

// ---------- glyphs (24px, stroke) ----------
const G: Record<string, string> = {
  back: "M15 5l-7 7 7 7",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  plus: "M12 5v14M5 12h14",
  copy: "M9 9h10v10H9zM5 15V5h10",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  crop: "M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2",
  claude:
    "M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  expand: "M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  enter: "M5 12h14M13 6l6 6-6 6",
  arrowUpRight: "M7 17L17 7M8 7h9v9",
  check: "M5 12.5l4.5 4.5L19 7",
  card: "M3 6h18v12H3zM7 10h4M7 14h7",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  menu: "M4 7h16M4 12h16M4 17h16",
  grid: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z",
  stack: "M7 3.5h10v4H7zM4 10h16v4.5H4zM7 17h10v3.5H7z",
  close: "M6 6l12 12M18 6L6 18",
  alert:
    "M12 8v5M12 16.5h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  phone:
    "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2",
  monitor: "M3 5h18v11H3zM9 20h6M12 16v4",
  home: "M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  chevron: "M9 6l6 6-6 6",
  chevronDown: "M6 9l6 6 6-6",
  zoomIn: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4M11 8v6M8 11h6",
  zoomOut: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4M8 11h6",
  sidebar: "M4 5h16v14H4zM9.5 5v14",
  file: "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h4",
  logo: "M5 5h14v14H5zM12 8.5l3.5 3.5-3.5 3.5L8.5 12z",
  edit: "M4 20h4L19.5 8.5a2.1 2.1 0 0 0-4-4L4 16zM14 6l4 4",
  folder: "M3 6.5h6l2 2.5h10V19H3z",
  zip: "M14 3H6v18h12V7zM14 3v4h4M11 6h1M11 9h1M11 12h1M10.5 15h2v3h-2z",
  paste: "M9 4h6v3H9zM15 5.5h3V21H6V5.5h3",
  video: "M3 6h13v12H3zM16 10l5-3v10l-5-3",
  image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9h.01",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16",
};

export function Glyph({
  name,
  size = 20,
  stroke = 2,
  style,
}: {
  name: keyof typeof G | string;
  size?: number;
  stroke?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden
    >
      <path d={G[name] ?? G.box} />
    </svg>
  );
}

// ---------- buttons ----------
export function Circle({
  children,
  onClick,
  label,
  active,
  size = 48,
  style,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  active?: boolean;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <motion.button
      onClick={onClick}
      aria-label={label}
      title={label}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.92 }}
      transition={spring}
      style={{
        ...whitePill,
        width: size,
        height: size,
        borderRadius: 999,
        display: "grid",
        placeItems: "center",
        color: "var(--ink)",
        flex: "none",
        background: active ? "var(--surface)" : whitePill.background,
        ...style,
      }}
    >
      {children}
    </motion.button>
  );
}

export function GreenButton({
  children,
  onClick,
  disabled,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      animate={{ opacity: disabled ? 0.45 : 1 }}
      style={{
        width: "100%",
        height: 54,
        borderRadius: 16,
        border: "none",
        background: ink.green,
        color: "#fff",
        fontSize: 18,
        fontWeight: W_UI,
        fontFamily: FONT,
        cursor: disabled ? "default" : "pointer",
      }}
    >
      {children}
    </motion.button>
  );
}

// ---------- dark popover menu ----------
/** Menu glyph names that have an animated Jiggicon. */
const JMAP: Record<string, JName> = { star: "star", box: "cube", plus: "upload", claude: "bot", layers: "folder", expand: "eye", grid: "toggle", stack: "toggle", home: "home", clock: "clock", folder: "folder", cube: "cube", upload: "upload", toggle: "toggle" };
/** An icon: animated Jiggicon when there is one, else the stroke glyph. */
export function MIcon({ name, size = 21 }: { name: string; size?: number }) {
  return JMAP[name] ? <J name={JMAP[name]} size={size} /> : <Glyph name={name} size={size} stroke={2.2} />;
}

// ---------- menus that shut when you touch anywhere else ----------
// One rule for every menu and list that pops up: the first touch outside it shuts it at once
// (on the press, not the release), and that touch does nothing else, so it can't open a card
// or press a button underneath by accident. A tap inside a preview frame counts too.
let eatClick = false;
if (typeof window !== "undefined") {
  // installed first, so it runs before any menu's own listener: a new press forgets an old one
  window.addEventListener("pointerdown", () => (eatClick = false), true);
  window.addEventListener(
    "click",
    (e) => {
      if (!eatClick) return;
      eatClick = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
}

/** The press going on now only shuts something: the tap it ends in does nothing else. */
export function swallowTap() {
  eatClick = true;
}

/** Shut `open` when a press lands outside `ref` (or in a preview frame), or on Escape. */
export function useAway(ref: { current: HTMLElement | null }, open: boolean, onClose: () => void) {
  const shut = useRef(onClose);
  shut.current = onClose;
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (ref.current?.contains(e.target as Node)) return;
      eatClick = true;
      shut.current();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && (e.stopImmediatePropagation(), shut.current());
    const blur = () => shut.current(); // a tap inside an iframe moves focus out of the page
    // the press that opened the menu is still going: listen from the next one
    const t = setTimeout(() => {
      window.addEventListener("pointerdown", down, true);
      window.addEventListener("blur", blur);
    }, 0);
    window.addEventListener("keydown", key, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("blur", blur);
      window.removeEventListener("keydown", key, true);
    };
  }, [open, ref]);
}

/** Press and hold (or right-click): the handlers for anything that has a menu. */
export function useHold(onHold?: (x: number, y: number) => void) {
  const h = useRef<{ t: number; x: number; y: number; fired: boolean } | null>(null);
  const cancel = () => {
    if (h.current) clearTimeout(h.current.t);
  };
  const fire = (x: number, y: number) => {
    cancel();
    h.current = { t: 0, x, y, fired: true };
    navigator.vibrate?.(8);
    onHold?.(x, y);
  };
  return {
    /** True once after a hold: the click that follows it is swallowed. */
    fired: () => {
      const f = !!h.current?.fired;
      if (f) h.current = null;
      return f;
    },
    props: onHold
      ? {
          onPointerDown: (e: React.PointerEvent) => {
            if (e.button !== 0) return;
            const x = e.clientX,
              y = e.clientY;
            cancel();
            h.current = { x, y, fired: false, t: window.setTimeout(() => fire(x, y), 460) };
          },
          onPointerMove: (e: React.PointerEvent) => {
            const c = h.current;
            if (c && !c.fired && Math.hypot(e.clientX - c.x, e.clientY - c.y) > 10) cancel();
          },
          onPointerUp: cancel,
          onPointerCancel: cancel,
          onContextMenu: (e: React.MouseEvent) => {
            e.preventDefault();
            if (!h.current?.fired) fire(e.clientX, e.clientY);
          },
        }
      : {},
  };
}

/** Where a small dark menu opens: under the finger, or above it near the bottom of the screen. */
export function menuSpot(x: number, y: number, rows: number) {
  const h = 16 + rows * 52;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const left = Math.max(12, Math.min(x - 118, vw - 248));
  const top = y + h + 12 > vh ? Math.max(12, y - h - 8) : y + 8;
  return { left, top, above: top < y };
}

export type MenuItem = {
  label: string;
  icon: string;
  run: () => void;
  danger?: boolean;
};

export function DarkMenu({
  open,
  items,
  onClose,
  style,
  origin = "bottom center",
}: {
  open: boolean;
  items: MenuItem[];
  onClose: () => void;
  style?: CSSProperties;
  origin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useAway(ref, open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          {...pop}
          // going away is quick: a tap outside should feel like it shut the menu at once
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.1 } }}
          style={{
            position: "absolute",
            zIndex: 200,
            minWidth: 236,
            padding: 8,
            borderRadius: 28,
            background: night.panel,
            boxShadow: "0 24px 60px rgba(0,0,0,0.32)",
            transformOrigin: origin,
            fontFamily: FONT,
            ...style,
          }}
        >
          {items.map((it, i) => (
            <motion.button
              key={it.label}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.025 * i, ...spring }}
              whileHover={{ backgroundColor: night.hover }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                onClose();
                it.run();
              }}
              style={{
                display: "flex",
                width: "100%",
                alignItems: "center",
                gap: 14,
                height: 52,
                padding: "0 18px",
                borderRadius: 999,
                border: "none",
                background: "transparent",
                color: it.danger ? "#ff6961" : "#fff",
                fontSize: 16,
                fontWeight: W_UI,
                fontFamily: FONT,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                style={{
                  color: it.danger ? "#ff6961" : night.sub,
                  display: "grid",
                }}
              >
                <MIcon name={it.icon} size={21} />
              </span>
              {it.label}
            </motion.button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- dark tooltip with a tail ----------
export function Tip({
  icon = "card",
  children,
  tail = "bottom",
  style,
}: {
  icon?: string;
  children: ReactNode;
  tail?: "bottom" | "top" | "none";
  style?: CSSProperties;
}) {
  return (
    <motion.div
      {...pop}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 20px 14px 16px",
        borderRadius: 24,
        background: ink.dark,
        color: "#c7c7cc",
        fontSize: 15,
        lineHeight: 1.35,
        fontFamily: FONT,
        boxShadow: "0 14px 34px rgba(0,0,0,0.22)",
        ...style,
      }}
    >
      <span
        style={{
          flex: "none",
          width: 38,
          height: 30,
          borderRadius: 8,
          background: "#fff",
          color: ink.dark,
          display: "grid",
          placeItems: "center",
        }}
      >
        <Glyph name={icon} size={19} stroke={2.2} />
      </span>
      <span style={{ minWidth: 0 }}>{children}</span>
      {tail !== "none" && (
        <span
          style={{
            position: "absolute",
            right: 72,
            [tail === "bottom" ? "bottom" : "top"]: -7,
            width: 16,
            height: 16,
            background: ink.dark,
            transform: "rotate(45deg)",
            borderRadius: 3,
          }}
        />
      )}
    </motion.div>
  );
}

/** Bold words inside a tip read white, the rest stays grey. */
export const B = ({ children }: { children: ReactNode }) => (
  <b style={{ color: "#fff", fontWeight: W_UI }}>{children}</b>
);

// ---------- soft grey status pill ----------
export function StatusPill({
  icon,
  tone,
  children,
  action,
}: {
  icon: string;
  tone: string;
  children: ReactNode;
  action?: { label: string; run: () => void };
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        height: 54,
        padding: action ? "0 8px 0 22px" : "0 26px 0 22px",
        borderRadius: 999,
        background: "var(--toast)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        fontFamily: FONT,
      }}
    >
      <span
        style={{
          flex: "none",
          width: 24,
          height: 24,
          borderRadius: 999,
          background: tone,
          color: "#fff",
          display: "grid",
          placeItems: "center",
        }}
      >
        <Glyph name={icon} size={14} stroke={2.6} />
      </span>
      <span
        style={{
          fontSize: 16,
          fontWeight: W_UI,
          color: "var(--ink)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          maxWidth: "62vw",
        }}
      >
        {children}
      </span>
      {action && (
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={action.run}
          style={{
            height: 38,
            padding: "0 16px",
            borderRadius: 999,
            border: "none",
            background: "var(--inv)",
            color: "var(--on-inv)",
            fontSize: 14,
            fontWeight: W_UI,
            fontFamily: FONT,
            cursor: "pointer",
          }}
        >
          {action.label}
        </motion.button>
      )}
    </div>
  );
}
