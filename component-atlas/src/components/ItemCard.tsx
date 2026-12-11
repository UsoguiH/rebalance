import { memo, useEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { Item, Room } from "../types";
import { LivePreview } from "./LivePreview";
import { Icon } from "./Icon";
import { copyCode, copyForClaude } from "../lib/actions";
import { toggleFavorite, useStore } from "../lib/store";

interface Props {
  item: Item;
  room?: Room;
  showRoom: boolean;
  selected: boolean;
  onOpen: () => void;
  onHover: () => void;
  height: number;
}

export const ItemCard = memo(function ItemCard({ item, room, showRoom, selected, onOpen, onHover, height }: Props) {
  const live = useStore((s) => s.settings.liveThumbs);
  const bg = useStore((s) => s.settings.bg);
  const broken = useStore((s) => s.broken.has(item.id));
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);

  // Only boot a preview once the card has been on screen for a moment (fast scrolling skips it).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(t);
        if (e.isIntersecting) t = setTimeout(() => setVisible(true), 90);
        else setVisible(false);
      },
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => {
      clearTimeout(t);
      io.disconnect();
    };
  }, []);

  const color = room?.color ?? "#9aa1bd";
  const previewH = height - 62;

  // Subtle 3D tilt + a spotlight that follows the cursor.
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 260, damping: 24 });
  const sy = useSpring(my, { stiffness: 260, damping: 24 });
  const rotateX = useTransform(sy, [0, 1], [5, -5]);
  const rotateY = useTransform(sx, [0, 1], [-6, 6]);
  const lx = useTransform(sx, (v) => v * 100 + "%");
  const ly = useTransform(sy, (v) => v * 100 + "%");
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${lx} ${ly}, ${color}26, transparent 45%)`;

  return (
    <motion.div
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      onMouseEnter={() => {
        setHover(true);
        onHover();
      }}
      onMouseLeave={() => {
        setHover(false);
        mx.set(0.5);
        my.set(0.5);
      }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
      }}
      onClick={onOpen}
      className="group relative cursor-pointer"
      style={{ height, perspective: 1100 }}
    >
      <motion.div
        animate={{ y: hover ? -5 : 0, scale: hover ? 1.015 : 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
        className="relative h-full overflow-hidden rounded-2xl border bg-ink-850"
        style={{
          rotateX: hover ? rotateX : 0,
          rotateY: hover ? rotateY : 0,
          borderColor: selected ? color : hover ? "#0b0b1026" : "#0b0b1012",
          boxShadow: selected ? `0 0 0 1px ${color}, 0 18px 50px -20px ${color}88` : hover ? "0 18px 40px -24px #000" : undefined,
        }}
      >
        <motion.div layoutId={`preview-${item.id}`} className="relative overflow-hidden bg-ink-900" style={{ height: previewH }}>
          {live ? (
            <LivePreview item={item} viewport={item.viewport} bg={bg} thumb active={visible} className="h-full w-full" />
          ) : (
            <StaticThumb item={item} color={color} icon={room?.icon ?? "box"} />
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-ink-850/70 to-transparent" />
          {broken && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-rose-500/90 px-1.5 py-0.5 text-[10px] font-semibold text-fg">Preview error</span>
          )}
          {item.viewport === "mobile" && !broken && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-black/40 p-1 text-fg/70 backdrop-blur" title="Mobile screen">
              <Icon name="phone" size={12} />
            </span>
          )}

          {/* quick actions */}
          <motion.div
            initial={false}
            animate={{ opacity: hover ? 1 : 0, y: hover ? 0 : -6 }}
            className="absolute right-2 top-2 flex gap-1"
            style={{ pointerEvents: hover ? "auto" : "none" }}
          >
            <QuickBtn label="Copy code (C)" icon="copy" onClick={() => copyCode(item)} />
            <QuickBtn label="Copy prompt for Claude" icon="claude" onClick={() => copyForClaude(item)} />
          </motion.div>
        </motion.div>

        <motion.div className="pointer-events-none absolute inset-0 z-10 rounded-2xl transition-opacity duration-300" style={{ background: spotlight, opacity: hover ? 1 : 0 }} />
        <div className="relative flex h-[62px] items-center gap-2 px-3.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium text-fg">{item.name}</p>
            <div className="mt-0.5 flex items-center gap-1.5 overflow-hidden text-[11.5px] text-ink-400">
              {showRoom && room && (
                <span className="flex shrink-0 items-center gap-1" style={{ color }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                  {room.name}
                </span>
              )}
              {item.tags.slice(0, showRoom ? 2 : 3).map((t) => (
                <span key={t} className="truncate">
                  #{t}
                </span>
              ))}
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(item.id);
            }}
            className={"grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-colors " + (item.favorite ? "text-amber-500" : "text-ink-400 opacity-0 hover:text-fg group-hover:opacity-100")}
            title="Favorite (F)"
          >
            <motion.span animate={{ scale: item.favorite ? [1, 1.35, 1] : 1, rotate: item.favorite ? [0, 18, 0] : 0 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill={item.favorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
              </svg>
            </motion.span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
});

function QuickBtn({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="grid h-8 w-8 place-items-center rounded-lg border border-fg/10 bg-ink-900/80 text-fg backdrop-blur"
    >
      <Icon name={icon} size={15} />
    </motion.button>
  );
}

function StaticThumb({ item, color, icon }: { item: Item; color: string; icon: string }) {
  const lines = item.code.split("\n").slice(0, 14);
  return (
    <div className="absolute inset-0 overflow-hidden p-4" style={{ background: `radial-gradient(circle at 80% 0%, ${color}22, transparent 60%)` }}>
      <pre className="font-mono text-[9.5px] leading-[1.45] text-ink-400/70">{lines.join("\n")}</pre>
      <span className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-xl" style={{ background: color + "22", color }}>
        <Icon name={icon} size={18} />
      </span>
    </div>
  );
}
