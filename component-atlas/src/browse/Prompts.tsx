import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "../lib/store";
import { goHome, openPrompt, openPrompts, openPromptSheet, setUi, useUi } from "../lib/ui";
import { writeClipboard } from "../lib/actions";
import {
  addPrompt,
  blanksOf,
  deletePrompt,
  duplicatePrompt,
  fillBlanks,
  KINDS,
  kindOf,
  markPromptUsed,
  restorePrompt,
  updatePrompt,
  usePrompt,
  usePrompts,
  wordCount,
  type Prompt,
} from "../lib/prompts";
import { BottomSheet } from "../ui/Sheets";
import { MdField } from "../ui/MdField";
import { DarkMenu, FONT, Glyph, menuSpot, useHold, W_UI, type MenuItem } from "../ui/kit";
import { Ico } from "./icons";

// Prompts are only words, so the words are the picture. Each prompt is a poster in its kind's
// colour: its own text, tiny, fills the card like a texture, and its title sits big on top.
// A tap opens its page, where the blanks ({{like this}}) become fields and the prompt reads like
// a page of a book, the blanks lit up in place; copy it, or open it straight in Claude.

const C = { ink: "var(--ink)", sub: "var(--sub)", faint: "var(--faint)", tile: "var(--raised)", line: "var(--line)", green: "#4cc95e" };
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** The poster's light: its colour, a touch brighter at the top, like a lit sheet of card. */
const posterBg = (bg: string) => `linear-gradient(165deg, color-mix(in srgb, ${bg} 80%, #fff) 0%, ${bg} 52%, color-mix(in srgb, ${bg} 88%, #000) 100%)`;

async function copyPrompt(p: Prompt, text = p.text) {
  const ok = await writeClipboard(text);
  if (!ok) return toast("Couldn't copy", "Your browser blocked the clipboard.", "warn");
  markPromptUsed(p.id);
  navigator.vibrate?.(6);
  const left = blanksOf(text);
  toast("Prompt copied", left.length ? `Still to fill: ${left.join(", ")}` : undefined, "ok");
}

// ---------- the poster ----------

/** The prompt's own words, small, as the card's texture; they fade out before the title. */
function Texture({ text, fg, size, fade }: { text: string; fg: string; size: number; fade: string }) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        padding: "18% 9% 0",
        fontFamily: MONO,
        fontSize: size,
        lineHeight: 1.45,
        color: fg,
        opacity: 0.2,
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        overflow: "hidden",
        pointerEvents: "none",
        WebkitMaskImage: `linear-gradient(#000 0%, transparent ${fade})`,
        maskImage: `linear-gradient(#000 0%, transparent ${fade})`,
      }}
    >
      {text.slice(0, 900)}
    </div>
  );
}

function KindBadge({ kind, size = 30 }: { kind: string; size?: number }) {
  const k = kindOf(kind);
  return (
    <span style={{ height: size, padding: `0 ${size * 0.36}px 0 ${size * 0.26}px`, borderRadius: 999, background: "rgba(255,255,255,0.22)", color: k.fg, display: "inline-flex", alignItems: "center", gap: 6, fontSize: size * 0.43, fontWeight: W_UI, flex: "none", backdropFilter: "blur(6px)" }}>
      <Glyph name={k.glyph} size={size * 0.52} stroke={2} />
      {k.label}
    </span>
  );
}

const PromptCard = memo(function PromptCard({ p, onHold }: { p: Prompt; onHold: (p: Prompt, x: number, y: number) => void }) {
  const k = kindOf(p.kind);
  const blanks = blanksOf(p.text).length;
  const hold = useHold((x, y) => onHold(p, x, y));
  const [done, setDone] = useState(false);
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 38 }}
      style={{ minWidth: 0 }}
    >
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={`Open ${p.title}`}
        {...hold.props}
        onClick={() => !hold.fired() && openPrompt(p.id)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openPrompt(p.id))}
        whileTap={{ scale: 0.975 }}
        style={{
          position: "relative",
          aspectRatio: "4 / 5",
          borderRadius: 24,
          overflow: "hidden",
          background: posterBg(k.bg),
          color: k.fg,
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08), 0 1px 2px rgba(0,0,0,0.06)",
          cursor: "pointer",
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
          fontFamily: FONT,
        }}
      >
        <Texture text={p.text} fg={k.fg} size={8.5} fade="62%" />
        <div style={{ position: "absolute", inset: 0, padding: 12, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ width: 32, height: 32, borderRadius: 999, background: "rgba(255,255,255,0.22)", display: "grid", placeItems: "center", backdropFilter: "blur(6px)" }}>
              <Glyph name={k.glyph} size={17} stroke={2} />
            </span>
            <motion.button
              aria-label={`Copy ${p.title}`}
              whileTap={{ scale: 0.86 }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                copyPrompt(p);
                setDone(true);
                setTimeout(() => setDone(false), 1400);
              }}
              style={{ width: 34, height: 34, borderRadius: 999, border: "none", background: "rgba(0,0,0,0.22)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer", backdropFilter: "blur(6px)" }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={done ? "y" : "n"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.14 }} style={{ display: "grid" }}>
                  <Ico name={done ? "check" : "copy"} size={16} color="#fff" stroke={2.2} />
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
          <div>
            <div style={{ fontSize: "clamp(17px, 4.6vw, 21px)", lineHeight: 1.08, fontWeight: 650, letterSpacing: "-0.02em", display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.title}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 12, fontWeight: W_UI, opacity: 0.78 }}>
              {p.favorite && <Ico name="bookmark" size={12} color={k.fg} stroke={2.4} />}
              <span>{blanks ? `${blanks} blank${blanks === 1 ? "" : "s"}` : `${wordCount(p.text)} words`}</span>
              {p.uses > 0 && <span>· used {p.uses}×</span>}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
});

function NewPromptCard() {
  return (
    <motion.button
      whileTap={{ scale: 0.975 }}
      onClick={() => openPromptSheet({})}
      aria-label="New prompt"
      style={{ aspectRatio: "4 / 5", borderRadius: 24, border: "1.5px dashed var(--line)", background: "none", display: "grid", placeItems: "center", alignContent: "center", gap: 10, padding: "0 12%", textAlign: "center", fontFamily: FONT, color: C.ink, cursor: "pointer", minWidth: 0 }}
    >
      <span style={{ width: 48, height: 48, borderRadius: 999, background: "var(--inv)", display: "grid", placeItems: "center" }}>
        <Ico name="plus" size={22} color="var(--on-inv)" stroke={2.2} />
      </span>
      <span style={{ fontSize: 16, fontWeight: W_UI }}>New prompt</span>
    </motion.button>
  );
}

function BackRow({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <motion.button whileTap={{ scale: 0.92 }} onClick={onBack} aria-label="Back" style={{ width: 40, height: 40, flex: "none", borderRadius: 999, border: "none", background: C.tile, display: "grid", placeItems: "center", cursor: "pointer" }}>
        <Ico name="back" size={19} color="var(--ink)" stroke={2} />
      </motion.button>
      <div style={{ fontSize: 13, color: C.sub }}>{label}</div>
    </div>
  );
}

function Chip({ on, label, n, dot, onClick }: { on: boolean; label: string; n: number; dot?: string; onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-pressed={on}
      style={{ height: 38, padding: "0 14px", flex: "none", borderRadius: 999, border: "none", background: on ? "var(--inv)" : C.tile, color: on ? "var(--on-inv)" : C.ink, display: "flex", alignItems: "center", gap: 7, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer", whiteSpace: "nowrap" }}
    >
      {dot && <span style={{ width: 9, height: 9, borderRadius: 999, background: dot }} />}
      {label}
      <span style={{ opacity: 0.5 }}>{n}</span>
    </motion.button>
  );
}

// ---------- all prompts ----------

export function PromptsPage({ wide }: { wide: boolean }) {
  const all = usePrompts();
  const [show, setShow] = useState<string>("all");
  const [held, setHeld] = useState<{ p: Prompt; x: number; y: number } | null>(null);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of all) m.set(p.kind, (m.get(p.kind) ?? 0) + 1);
    return m;
  }, [all]);
  const saved = all.filter((p) => p.favorite).length;
  const list = useMemo(() => {
    const l = show === "all" ? all : show === "saved" ? all.filter((p) => p.favorite) : all.filter((p) => p.kind === show);
    return [...l].sort((a, b) => b.createdAt - a.createdAt);
  }, [all, show]);
  return (
    <div>
      <div style={{ padding: "24px 0 22px" }}>
        <BackRow label="Your library" onBack={() => goHome()} />
        <h1 className="type-hero" style={{ margin: "16px 0 0" }}>Prompts</h1>
        <div style={{ marginTop: 8, fontSize: 15, color: C.sub, maxWidth: 520 }}>
          {all.length ? `${all.length} prompt${all.length === 1 ? "" : "s"} · fill the blanks, copy, paste into Claude` : "The words that make your screens: write one, fill its blanks, copy."}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none", margin: wide ? "0 0 24px" : "0 -16px 18px", padding: wide ? 0 : "0 16px" }}>
        <Chip on={show === "all"} label="All" n={all.length} onClick={() => setShow("all")} />
        {saved > 0 && <Chip on={show === "saved"} label="Saved" n={saved} onClick={() => setShow("saved")} />}
        {KINDS.filter((k) => counts.get(k.id)).map((k) => (
          <Chip key={k.id} on={show === k.id} label={k.label} n={counts.get(k.id) ?? 0} dot={k.bg} onClick={() => setShow(k.id)} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${wide ? 230 : 148}px, 1fr))`, gap: wide ? 20 : 12 }}>
        <AnimatePresence initial={false}>
          {list.map((p) => (
            <PromptCard key={p.id} p={p} onHold={(p, x, y) => setHeld({ p, x, y })} />
          ))}
        </AnimatePresence>
        <NewPromptCard />
      </div>
      <PromptMenu held={held} onClose={() => setHeld(null)} />
    </div>
  );
}

/** Press and hold a prompt (or its page's ⋯): everything you can do with it. */
function PromptMenu({ held, onClose, onDeleted }: { held: { p: Prompt; x: number; y: number } | null; onClose: () => void; onDeleted?: () => void }) {
  const p = held?.p;
  const items: MenuItem[] = p
    ? [
        { label: "Copy", icon: "copy", run: () => copyPrompt(p) },
        { label: "Edit", icon: "edit", run: () => openPromptSheet({ edit: p.id }) },
        { label: p.favorite ? "Unsave" : "Save", icon: "star", run: () => updatePrompt(p.id, { favorite: !p.favorite }) },
        { label: "Duplicate", icon: "layers", run: () => duplicatePrompt(p.id) },
        {
          label: "Delete",
          icon: "trash",
          danger: true,
          run: () => {
            const gone = deletePrompt(p.id);
            onDeleted?.();
            if (gone) toast(`${gone.title} deleted`, undefined, "warn", { label: "Undo", run: () => restorePrompt(gone) });
          },
        },
      ]
    : [];
  const spot = held ? menuSpot(held.x, held.y, items.length) : { left: 0, top: 0, above: false };
  return <DarkMenu open={!!held} items={items} onClose={onClose} origin={spot.above ? "bottom center" : "top center"} style={{ position: "fixed", left: spot.left, top: spot.top, zIndex: 300 }} />;
}

// ---------- one prompt ----------

/** What you typed into each prompt's blanks, kept while the app is open. */
const filled = new Map<string, Record<string, string>>();

export function PromptPage({ promptId, wide }: { promptId: string; wide: boolean }) {
  const p = usePrompt(promptId);
  const [vals, setVals] = useState<Record<string, string>>(() => filled.get(promptId) ?? {});
  const [copied, setCopied] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => void filled.set(promptId, vals), [promptId, vals]);
  if (!p)
    return (
      <div style={{ padding: "24px 0" }}>
        <BackRow label="Prompts" onBack={openPrompts} />
        <div style={{ marginTop: 40, color: C.sub, fontSize: 16 }}>This prompt isn’t here any more.</div>
      </div>
    );
  const k = kindOf(p.kind);
  const blanks = blanksOf(p.text);
  const done = blanks.filter((b) => vals[b]?.trim()).length;
  const text = fillBlanks(p.text, vals);
  const focusBlank = (i: number) => {
    const el = document.getElementById(`blank-${i}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    (el?.querySelector("md-outlined-text-field") as HTMLElement | null)?.focus();
  };
  const copy = async () => {
    await copyPrompt(p, text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div style={{ paddingTop: wide ? 24 : 16 }}>
      {/* the poster, big */}
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        style={{ position: "relative", minHeight: wide ? 320 : 260, borderRadius: wide ? 36 : 30, overflow: "hidden", background: posterBg(k.bg), color: k.fg, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}
      >
        <Texture text={p.text} fg={k.fg} size={wide ? 12 : 10} fade="70%" />
        <div style={{ position: "relative", minHeight: "inherit", padding: wide ? 28 : 18, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <motion.button whileTap={{ scale: 0.9 }} onClick={openPrompts} aria-label="Back to prompts" style={{ width: 42, height: 42, borderRadius: 999, border: "none", background: "rgba(255,255,255,0.22)", color: k.fg, display: "grid", placeItems: "center", cursor: "pointer", backdropFilter: "blur(6px)" }}>
              <Ico name="back" size={19} color={k.fg} stroke={2.2} />
            </motion.button>
            <KindBadge kind={p.kind} size={32} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: wide ? 52 : "clamp(30px, 8.4vw, 40px)", lineHeight: 1.02, fontWeight: 650, letterSpacing: "-0.03em", maxWidth: 760, overflowWrap: "anywhere" }}>{p.title}</h1>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", marginTop: 12, fontSize: 14, fontWeight: W_UI, opacity: 0.82 }}>
              <span>{wordCount(p.text)} words</span>
              {blanks.length > 0 && <span>{blanks.length} blank{blanks.length === 1 ? "" : "s"}</span>}
              {p.uses > 0 && <span>used {p.uses}×</span>}
              {p.favorite && <span>saved</span>}
            </div>
          </div>
        </div>
      </motion.div>

      <div style={{ display: wide ? "grid" : "block", gridTemplateColumns: wide && blanks.length ? "minmax(0, 340px) minmax(0, 1fr)" : undefined, gap: 28, alignItems: "start", marginTop: wide ? 32 : 22 }}>
        {/* the blanks become fields */}
        {blanks.length > 0 && (
          <section style={{ position: wide ? "sticky" : undefined, top: 96 }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", margin: "0 4px 12px" }}>
              <h2 style={{ margin: 0, fontSize: 19, fontWeight: W_UI }}>Fill in the blanks</h2>
              <span style={{ fontSize: 13, color: done === blanks.length ? C.green : C.faint, fontWeight: W_UI }}>
                {done}/{blanks.length}
              </span>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {blanks.map((b, i) => (
                <div key={b} id={`blank-${i}`}>
                  <MdField label={cap(b)} value={vals[b] ?? ""} onChange={(v) => setVals((o) => ({ ...o, [b]: v }))} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* the prompt, set like a page, its blanks lit up in place */}
        <section style={{ marginTop: !wide && blanks.length ? 26 : 0 }}>
          <h2 style={{ margin: "0 4px 12px", fontSize: 19, fontWeight: W_UI }}>The prompt</h2>
          <div style={{ borderRadius: 26, background: C.tile, padding: wide ? "26px 28px" : "20px 18px", fontSize: wide ? 17 : 16, lineHeight: 1.62, whiteSpace: "pre-wrap", overflowWrap: "anywhere", color: C.ink }}>
            {renderText(p.text, vals, k.bg, (name) => focusBlank(blanks.indexOf(name)))}
          </div>
        </section>
      </div>

      {/* what you do with it, always in reach */}
      <div style={{ position: "sticky", bottom: 14, zIndex: 6, display: "flex", gap: 8, marginTop: 22, padding: 6, borderRadius: 24, background: "color-mix(in srgb, var(--bg) 78%, transparent)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={copy}
          style={{ flex: 1, height: 56, borderRadius: 18, border: "none", background: C.green, color: "#fff", fontFamily: FONT, fontSize: 18, fontWeight: W_UI, display: "flex", alignItems: "center", justifyContent: "center", gap: 9, cursor: "pointer" }}
        >
          <Ico name={copied ? "check" : "copy"} size={19} color="#fff" stroke={2.3} />
          {copied ? "Copied" : blanks.length && done < blanks.length ? `Copy · ${blanks.length - done} to fill` : "Copy prompt"}
        </motion.button>
        <RoundLink href={`https://claude.ai/new?q=${encodeURIComponent(text)}`} label="Open in Claude" onClick={() => markPromptUsed(p.id)}>
          <Ico name="claude" size={22} color="var(--on-inv)" />
        </RoundLink>
        <motion.button
          whileTap={{ scale: 0.92 }}
          aria-label="More"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setMenu({ x: r.left + r.width / 2, y: r.top });
          }}
          style={{ width: 56, height: 56, flex: "none", borderRadius: 18, border: "none", background: C.tile, display: "grid", placeItems: "center", cursor: "pointer", color: C.ink }}
        >
          <Glyph name="more" size={22} />
        </motion.button>
      </div>
      <PromptMenu held={menu ? { p, ...menu } : null} onClose={() => setMenu(null)} onDeleted={openPrompts} />
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The prompt's text with each blank as a pill: what you typed, or its name waiting to be filled. */
function renderText(text: string, vals: Record<string, string>, tint: string, onBlank: (name: string) => void): ReactNode[] {
  return text.split(/(\{\{\s*[^{}]{1,40}?\s*\}\})/g).map((part, i) => {
    const m = part.match(/^\{\{\s*([^{}]{1,40}?)\s*\}\}$/);
    if (!m) return <span key={i}>{part}</span>;
    const name = m[1];
    const v = vals[name]?.trim();
    const pill: CSSProperties = v
      ? { background: `color-mix(in srgb, ${tint} 22%, transparent)`, color: "var(--ink)" }
      : { background: "transparent", color: "var(--sub)", boxShadow: `inset 0 0 0 1.5px color-mix(in srgb, ${tint} 70%, transparent)` };
    return (
      <button
        key={i}
        onClick={() => onBlank(name)}
        style={{ ...pill, display: "inline", border: "none", font: "inherit", fontWeight: 600, padding: "1px 8px", margin: "0 1px", borderRadius: 9, cursor: "pointer", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
      >
        {v || name}
      </button>
    );
  });
}

function RoundLink({ href, label, onClick, children }: { href: string; label: string; onClick?: () => void; children: ReactNode }) {
  return (
    <motion.a
      whileTap={{ scale: 0.92 }}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{ width: 56, height: 56, flex: "none", borderRadius: 18, background: "var(--inv)", display: "grid", placeItems: "center" }}
    >
      {children}
    </motion.a>
  );
}

// ---------- new and edit ----------

export function PromptSheets() {
  const sheet = useUi((u) => u.promptSheet);
  const close = () => setUi({ promptSheet: null });
  return <AnimatePresence>{sheet && <PromptEditor key={"p" + (sheet.edit ?? "")} editId={sheet.edit} onClose={close} />}</AnimatePresence>;
}

function PromptEditor({ editId, onClose }: { editId?: string; onClose: () => void }) {
  const editing = usePrompt(editId ?? null);
  const [title, setTitle] = useState(editing?.title ?? "");
  const [text, setText] = useState(editing?.text ?? "");
  const [kind, setKind] = useState<string>(editing?.kind ?? "screens");
  const [tried, setTried] = useState(false);
  const box = useRef<HTMLTextAreaElement>(null);
  const blanks = blanksOf(text);
  const k = kindOf(kind);
  const submit = () => {
    if (!text.trim()) {
      setTried(true);
      box.current?.focus();
      return;
    }
    if (editing) {
      updatePrompt(editing.id, { title: title.trim() || editing.title, text, kind });
      toast("Prompt saved", undefined, "ok");
      onClose();
    } else {
      const p = addPrompt({ title, text, kind });
      onClose();
      openPrompt(p.id);
    }
  };
  /** Wrap the selection (or the caret) in {{ }}: a new blank. */
  const makeBlank = () => {
    const el = box.current;
    if (!el) return;
    const a = el.selectionStart, b = el.selectionEnd;
    const inner = text.slice(a, b).trim() || "blank";
    const next = text.slice(0, a) + `{{${inner}}}` + text.slice(b);
    setText(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + 2, a + 2 + inner.length);
    });
  };
  return (
    <BottomSheet title={editing ? "Edit prompt" : "New prompt"} primary={{ label: editing ? "Save" : "Add prompt", run: submit }} onClose={onClose}>
      <div style={{ marginTop: 18, display: "grid", gap: 14 }}>
        <MdField label="Title" value={title} onChange={setTitle} hint={editing ? undefined : "Leave empty to use the first line"} />
        <div style={{ display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none", margin: "0 -22px", padding: "0 22px" }}>
          {KINDS.map((x) => (
            <motion.button
              key={x.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setKind(x.id)}
              aria-pressed={kind === x.id}
              style={{ height: 36, padding: "0 13px 0 10px", flex: "none", borderRadius: 999, border: "none", background: kind === x.id ? x.bg : "var(--raised)", color: kind === x.id ? x.fg : "var(--ink)", display: "flex", alignItems: "center", gap: 6, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer" }}
            >
              <Glyph name={x.glyph} size={16} stroke={2} />
              {x.label}
            </motion.button>
          ))}
        </div>
        <div style={{ borderRadius: 20, background: "var(--editor)", boxShadow: tried && !text.trim() ? "inset 0 0 0 1.5px #d93025" : `inset 0 0 0 1px var(--line)`, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, height: 44, padding: "0 8px 0 14px", borderBottom: "1px solid var(--line)" }}>
            <span style={{ width: 10, height: 10, borderRadius: 999, background: k.bg }} />
            <span style={{ flex: 1, fontSize: 14, fontWeight: W_UI }}>{text.trim() ? `${wordCount(text)} words` : "Prompt"}</span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={makeBlank}
              style={{ height: 30, padding: "0 11px", borderRadius: 999, border: "none", background: "var(--stage-btn)", color: "var(--ink)", fontFamily: MONO, fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
            >
              {"{{ }}"} Blank
            </motion.button>
          </div>
          <textarea
            ref={box}
            value={text}
            autoFocus={!editing}
            onChange={(e) => setText(e.target.value)}
            aria-label="Prompt"
            placeholder={"Write what you'd tell Claude…\n\nUse {{app name}} for words you change each time."}
            style={{ display: "block", width: "100%", height: "clamp(130px, calc(88dvh - 500px), 300px)", resize: "none", border: "none", outline: "none", background: "transparent", color: "var(--ink)", caretColor: C.green, padding: "12px 14px", fontFamily: FONT, fontSize: 16, lineHeight: 1.5 }}
          />
        </div>
        <div style={{ minHeight: 22, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", fontSize: 13, color: tried && !text.trim() ? "#d93025" : C.sub }}>
          {tried && !text.trim() ? (
            "Write the prompt first."
          ) : blanks.length ? (
            <>
              <span>Blanks:</span>
              {blanks.map((b) => (
                <span key={b} style={{ padding: "2px 9px", borderRadius: 999, background: `color-mix(in srgb, ${k.bg} 20%, transparent)`, color: "var(--ink)", fontWeight: 600 }}>
                  {b}
                </span>
              ))}
            </>
          ) : (
            "Select words and tap Blank to fill them in each time."
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
