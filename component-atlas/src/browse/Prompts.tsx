import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "../lib/store";
import { goHome, openFolderSheet, openMoveSheet, openPrompt, openPrompts, openPromptSheet, setUi, useUi } from "../lib/ui";
import { writeClipboard } from "../lib/actions";
import {
  addFolder,
  addPrompt,
  blanksOf,
  deleteFolder,
  deletePrompt,
  duplicatePrompt,
  fillBlanks,
  KINDS,
  kindOf,
  markPromptUsed,
  movePrompt,
  renameFolder,
  restoreFolder,
  restorePrompt,
  updatePrompt,
  usePrompt,
  usePromptFolder,
  usePromptFolders,
  usePrompts,
  wordCount,
  type Prompt,
  type PromptFolder,
} from "../lib/prompts";
import { BottomSheet } from "../ui/Sheets";
import { MdField } from "../ui/MdField";
import { DarkMenu, FONT, Glyph, menuSpot, useHold, W_UI, type MenuItem } from "../ui/kit";
import { Ico } from "./icons";
import { RI } from "../ui/reicon";
import { gridCols, useDense } from "../lib/layout";
import { PerRow } from "../ui/PerRow";

// Prompts are only words, so the title is the picture: each prompt is a plain card in the app's own
// greys, its title big. No colours: the app is black, white and grey, with green only for the main
// action. Prompts can sit in folders ("Games", "Launch videos"), shown like a folder of apps on a phone.
// A tap opens its page, where the blanks ({{like this}}) become fields and the prompt reads like
// a page of a book, the blanks lit up in place; copy it, or open it straight in Claude.

const C = { ink: "var(--ink)", sub: "var(--sub)", faint: "var(--faint)", tile: "var(--raised)", line: "var(--line)", green: "#4cc95e" };
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Round things that sit on a card: a step lighter (or darker) than it. */
const ON_CARD = "var(--surface)";

async function copyPrompt(p: Prompt, text = p.text) {
  const ok = await writeClipboard(text);
  if (!ok) return toast("Couldn't copy", "Your browser blocked the clipboard.", "warn");
  markPromptUsed(p.id);
  navigator.vibrate?.(6);
  const left = blanksOf(text);
  toast("Prompt copied", left.length ? `Still to fill: ${left.join(", ")}` : undefined, "ok");
}

// ---------- the poster ----------

function KindBadge({ kind, size = 30 }: { kind: string; size?: number }) {
  const k = kindOf(kind);
  return (
    <span style={{ height: size, padding: `0 ${size * 0.36}px 0 ${size * 0.26}px`, borderRadius: 999, background: ON_CARD, color: "var(--ink)", display: "inline-flex", alignItems: "center", gap: 6, fontSize: size * 0.43, fontWeight: W_UI, flex: "none" }}>
      <RI name={k.glyph} size={size * 0.52} />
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
          background: "var(--raised)",
          color: "var(--ink)",
          cursor: "pointer",
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTouchCallout: "none",
          fontFamily: FONT,
        }}
      >
        <div style={{ position: "absolute", inset: 0, padding: 12, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span style={{ width: 32, height: 32, borderRadius: 999, background: ON_CARD, display: "grid", placeItems: "center" }}>
              <RI name={k.glyph} size={17} />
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
              style={{ width: 34, height: 34, borderRadius: 999, border: "none", background: ON_CARD, color: "var(--ink)", display: "grid", placeItems: "center", cursor: "pointer" }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={done ? "y" : "n"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.14 }} style={{ display: "grid" }}>
                  {done ? <Ico name="check" size={16} color={C.green} stroke={2.2} /> : <RI name="copy" size={17} />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
          <div>
            <div style={{ fontSize: "var(--pc-title, clamp(17px, 4.6vw, 21px))", lineHeight: 1.08, fontWeight: 650, letterSpacing: "-0.02em", display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.title}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 12, fontWeight: W_UI, color: C.sub }}>
              {p.favorite && <Ico name="bookmark" size={12} color="var(--sub)" stroke={2.4} />}
              <span>{blanks ? `${blanks} blank${blanks === 1 ? "" : "s"}` : `${wordCount(p.text)} words`}</span>
              {p.uses > 0 && <span>· used {p.uses}×</span>}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
});

function NewPromptCard({ folder }: { folder?: string }) {
  return (
    <motion.button
      whileTap={{ scale: 0.975 }}
      onClick={() => openPromptSheet({ folder })}
      aria-label="New prompt"
      style={{ aspectRatio: "4 / 5", borderRadius: 24, border: "1.5px dashed var(--line)", background: "none", display: "grid", placeItems: "center", alignContent: "center", gap: 10, padding: "0 12%", textAlign: "center", fontFamily: FONT, color: C.ink, cursor: "pointer", minWidth: 0 }}
    >
      <span style={{ width: 48, height: 48, borderRadius: 999, background: "var(--inv)", display: "grid", placeItems: "center" }}>
        <Ico name="plus" size={22} color="var(--on-inv)" stroke={2.2} />
      </span>
      <span style={{ fontSize: "var(--pc-new, 16px)", fontWeight: W_UI }}>New prompt</span>
    </motion.button>
  );
}

function NewFolderCard() {
  return (
    <motion.button
      whileTap={{ scale: 0.975 }}
      onClick={() => openFolderSheet({})}
      aria-label="New folder"
      style={{ aspectRatio: "4 / 5", borderRadius: 24, border: "1.5px dashed var(--line)", background: "none", display: "grid", placeItems: "center", alignContent: "center", gap: 10, padding: "0 12%", textAlign: "center", fontFamily: FONT, color: C.ink, cursor: "pointer", minWidth: 0 }}
    >
      <span style={{ width: 48, height: 48, borderRadius: 999, background: C.tile, display: "grid", placeItems: "center" }}>
        <RI name="folder-add" size={23} />
      </span>
      <span style={{ fontSize: "var(--pc-new, 16px)", fontWeight: W_UI }}>New folder</span>
    </motion.button>
  );
}

/** A folder of prompts, like a folder of apps: its first four prompts as small tiles, its name under them. */
const FolderCard = memo(function FolderCard({ f, inside, onHold }: { f: PromptFolder; inside: Prompt[]; onHold: (f: PromptFolder, x: number, y: number) => void }) {
  const hold = useHold((x, y) => onHold(f, x, y));
  const four = inside.slice(0, 4);
  return (
    <motion.div layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 500, damping: 38 }} style={{ minWidth: 0 }}>
      <motion.div
        role="button"
        tabIndex={0}
        aria-label={`Open folder ${f.name}`}
        {...hold.props}
        onClick={() => !hold.fired() && openPrompts(f.id)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openPrompts(f.id))}
        whileTap={{ scale: 0.975 }}
        style={{ aspectRatio: "4 / 5", borderRadius: 24, padding: 10, background: "var(--raised)", color: "var(--ink)", cursor: "pointer", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none", fontFamily: FONT, display: "flex", flexDirection: "column", gap: 10 }}
      >
        <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 6 }}>
          {[0, 1, 2, 3].map((i) => {
            const p = four[i];
            return p ? (
              <div key={p.id} style={{ minWidth: 0, minHeight: 0, borderRadius: 14, background: ON_CARD, padding: 7, display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden" }}>
                <RI name={kindOf(p.kind).glyph} size={14} />
                <div style={{ fontSize: 10, lineHeight: 1.15, fontWeight: 600, letterSpacing: "-0.01em", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{p.title}</div>
              </div>
            ) : (
              <div key={i} style={{ borderRadius: 14, boxShadow: "inset 0 0 0 1.5px var(--line)" }} />
            );
          })}
        </div>
        <div style={{ padding: "0 4px 2px", minWidth: 0 }}>
          <div style={{ fontSize: "var(--pc-title, clamp(16px, 4.3vw, 19px))", lineHeight: 1.1, fontWeight: 650, letterSpacing: "-0.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</div>
          <div style={{ marginTop: 4, fontSize: 12, fontWeight: W_UI, color: C.sub }}>
            {inside.length} prompt{inside.length === 1 ? "" : "s"}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
});

export function BackRow({ label, onBack }: { label: string; onBack: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <motion.button whileTap={{ scale: 0.92 }} onClick={onBack} aria-label="Back" style={{ width: 40, height: 40, flex: "none", borderRadius: 999, border: "none", background: C.tile, display: "grid", placeItems: "center", cursor: "pointer" }}>
        <Ico name="back" size={19} color="var(--ink)" stroke={2} />
      </motion.button>
      <div style={{ fontSize: 13, color: C.sub }}>{label}</div>
    </div>
  );
}

function Chip({ on, label, n, onClick }: { on: boolean; label: string; n: number; onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      aria-pressed={on}
      style={{ height: 38, padding: "0 14px", flex: "none", borderRadius: 999, border: "none", background: on ? "var(--inv)" : C.tile, color: on ? "var(--on-inv)" : C.ink, display: "flex", alignItems: "center", gap: 7, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer", whiteSpace: "nowrap" }}
    >
      {label}
      <span style={{ opacity: 0.5 }}>{n}</span>
    </motion.button>
  );
}

// ---------- all prompts, or one folder of them ----------

export function PromptsPage({ wide }: { wide: boolean }) {
  const folder = useUi((u) => u.promptFolder);
  return <PromptsList key={folder ?? "all"} folderId={folder} wide={wide} />;
}

function PromptsList({ folderId, wide }: { folderId: string | null; wide: boolean }) {
  const every = usePrompts();
  const dense = useDense();
  const folders = usePromptFolders();
  const folder = usePromptFolder(folderId);
  const [show, setShow] = useState<string>("all");
  const [held, setHeld] = useState<{ p: Prompt; x: number; y: number } | null>(null);
  const [heldF, setHeldF] = useState<{ f: PromptFolder; x: number; y: number } | null>(null);
  // inside a folder: only its prompts; at the top: everything (folders hold some of it)
  const all = useMemo(() => (folderId ? every.filter((p) => p.folder === folderId) : every), [every, folderId]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of all) m.set(p.kind, (m.get(p.kind) ?? 0) + 1);
    return m;
  }, [all]);
  const saved = all.filter((p) => p.favorite).length;
  const known = useMemo(() => new Set(folders.map((f) => f.id)), [folders]);
  // "All" at the top shows the folders, then the prompts in none; a filter looks inside folders too
  const atTop = !folderId && show === "all";
  const list = useMemo(() => {
    const l = show === "all" ? (folderId ? all : all.filter((p) => !p.folder || !known.has(p.folder))) : show === "saved" ? all.filter((p) => p.favorite) : all.filter((p) => p.kind === show);
    return [...l].sort((a, b) => b.createdAt - a.createdAt);
  }, [all, show, folderId, known]);
  const byFolder = useMemo(() => {
    const m = new Map<string, Prompt[]>();
    for (const p of [...every].sort((a, b) => b.createdAt - a.createdAt)) if (p.folder) m.set(p.folder, [...(m.get(p.folder) ?? []), p]);
    return m;
  }, [every]);
  if (folderId && !folder)
    return (
      <div style={{ padding: "24px 0" }}>
        <BackRow label="Prompts" onBack={() => openPrompts()} />
        <div style={{ marginTop: 40, color: C.sub, fontSize: 16 }}>This folder isn’t here any more.</div>
      </div>
    );
  return (
    <div>
      <div style={{ padding: "24px 0 22px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          {folder ? <BackRow label="Prompts" onBack={() => openPrompts()} /> : <BackRow label="Your library" onBack={() => goHome()} />}
          {folder && (
            <motion.button
              whileTap={{ scale: 0.92 }}
              aria-label="Folder options"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setHeldF({ f: folder, x: r.left + r.width / 2, y: r.bottom });
              }}
              style={{ width: 40, height: 40, flex: "none", borderRadius: 999, border: "none", background: C.tile, color: C.ink, display: "grid", placeItems: "center", cursor: "pointer" }}
            >
              <Glyph name="more" size={20} />
            </motion.button>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 16 }}>
          <h1 className="type-hero" style={{ margin: 0, flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{folder ? folder.name : "Prompts"}</h1>
          <PerRow />
        </div>
        <div style={{ marginTop: 8, fontSize: 15, color: C.sub, maxWidth: 520 }}>
          {folder
            ? all.length
              ? `${all.length} prompt${all.length === 1 ? "" : "s"} in this folder`
              : "An empty folder: add its first prompt, or move one here from its menu."
            : all.length
              ? `${all.length} prompt${all.length === 1 ? "" : "s"}${folders.length ? ` · ${folders.length} folder${folders.length === 1 ? "" : "s"}` : ""} · fill the blanks, copy, paste into Claude`
              : "The words that make your screens: write one, fill its blanks, copy."}
        </div>
      </div>
      {all.length > 0 && (
        <div style={{ display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none", margin: wide ? "0 0 24px" : "0 -16px 18px", padding: wide ? 0 : "0 16px" }}>
          <Chip on={show === "all"} label="All" n={all.length} onClick={() => setShow("all")} />
          {saved > 0 && <Chip on={show === "saved"} label="Saved" n={saved} onClick={() => setShow("saved")} />}
          {KINDS.filter((k) => counts.get(k.id)).map((k) => (
            <Chip key={k.id} on={show === k.id} label={k.label} n={counts.get(k.id) ?? 0} onClick={() => setShow(k.id)} />
          ))}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: gridCols(wide ? 230 : 148, wide, dense), gap: dense && !wide ? 8 : wide ? 20 : 12, ...(dense && !wide ? { "--pc-title": "14px", "--pc-new": "13px" } : {}) } as CSSProperties}>
        <AnimatePresence initial={false}>
          {atTop && folders.map((f) => <FolderCard key={f.id} f={f} inside={byFolder.get(f.id) ?? []} onHold={(f, x, y) => setHeldF({ f, x, y })} />)}
          {list.map((p) => (
            <PromptCard key={p.id} p={p} onHold={(p, x, y) => setHeld({ p, x, y })} />
          ))}
        </AnimatePresence>
        <NewPromptCard folder={folderId ?? undefined} />
        {!folderId && <NewFolderCard />}
      </div>
      <PromptMenu held={held} onClose={() => setHeld(null)} />
      <FolderMenu held={heldF} onClose={() => setHeldF(null)} inside={!!folderId} />
    </div>
  );
}

/** Press and hold a folder (or its page's ⋯): open, rename, delete. */
function FolderMenu({ held, onClose, inside }: { held: { f: PromptFolder; x: number; y: number } | null; onClose: () => void; inside: boolean }) {
  const f = held?.f;
  const items: MenuItem[] = f
    ? [
        ...(inside ? [] : [{ label: "Open", icon: "folder", run: () => openPrompts(f.id) }]),
        { label: "New prompt here", icon: "plus", run: () => openPromptSheet({ folder: f.id }) },
        { label: "Rename", icon: "edit", run: () => openFolderSheet({ edit: f.id }) },
        {
          label: "Delete folder",
          icon: "trash",
          danger: true,
          run: () => {
            const gone = deleteFolder(f.id);
            if (inside) openPrompts();
            if (gone) toast(`${gone.folder.name} deleted`, gone.inside.length ? "Its prompts are kept, outside folders." : undefined, "warn", { label: "Undo", run: () => restoreFolder(gone) });
          },
        },
      ]
    : [];
  const spot = held ? menuSpot(held.x, held.y, items.length) : { left: 0, top: 0, above: false };
  return <DarkMenu open={!!held} items={items} onClose={onClose} origin={spot.above ? "bottom center" : "top center"} style={{ position: "fixed", left: spot.left, top: spot.top, zIndex: 300 }} />;
}

/** Press and hold a prompt (or its page's ⋯): everything you can do with it. */
function PromptMenu({ held, onClose, onDeleted }: { held: { p: Prompt; x: number; y: number } | null; onClose: () => void; onDeleted?: () => void }) {
  const p = held?.p;
  const items: MenuItem[] = p
    ? [
        { label: "Copy", icon: "copy", run: () => copyPrompt(p) },
        { label: "Edit", icon: "edit", run: () => openPromptSheet({ edit: p.id }) },
        { label: p.favorite ? "Unsave" : "Save", icon: "star", run: () => updatePrompt(p.id, { favorite: !p.favorite }) },
        { label: p.folder ? "Move to another folder" : "Move to folder", icon: "folder", run: () => openMoveSheet(p.id) },
        ...(p.folder
          ? [
              {
                label: "Take out of folder",
                icon: "box",
                run: () => {
                  const was = p.folder!;
                  movePrompt(p.id, null);
                  toast("Taken out of the folder", undefined, "ok", { label: "Undo", run: () => movePrompt(p.id, was) });
                },
              },
            ]
          : []),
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
  const folderName = usePromptFolder(p?.folder ?? null)?.name;
  const [vals, setVals] = useState<Record<string, string>>(() => filled.get(promptId) ?? {});
  const [copied, setCopied] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => void filled.set(promptId, vals), [promptId, vals]);
  if (!p)
    return (
      <div style={{ padding: "24px 0" }}>
        <BackRow label="Prompts" onBack={() => openPrompts()} />
        <div style={{ marginTop: 40, color: C.sub, fontSize: 16 }}>This prompt isn’t here any more.</div>
      </div>
    );
  const back = () => openPrompts(p.folder && folderName ? p.folder : null);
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
        style={{ position: "relative", minHeight: wide ? 320 : 260, borderRadius: wide ? 36 : 30, overflow: "hidden", background: "var(--raised)", color: "var(--ink)" }}
      >
        <div style={{ position: "relative", minHeight: "inherit", padding: wide ? 28 : 18, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 28 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <motion.button whileTap={{ scale: 0.9 }} onClick={back} aria-label={folderName ? `Back to ${folderName}` : "Back to prompts"} style={{ width: 42, height: 42, borderRadius: 999, border: "none", background: ON_CARD, color: "var(--ink)", display: "grid", placeItems: "center", cursor: "pointer" }}>
              <Ico name="back" size={19} color="var(--ink)" stroke={2.2} />
            </motion.button>
            <KindBadge kind={p.kind} size={32} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: wide ? 52 : "clamp(30px, 8.4vw, 40px)", lineHeight: 1.02, fontWeight: 650, letterSpacing: "-0.03em", maxWidth: 760, overflowWrap: "anywhere" }}>{p.title}</h1>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", marginTop: 12, fontSize: 14, fontWeight: W_UI, color: C.sub }}>
              {folderName && <span>in {folderName}</span>}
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
            {renderText(p.text, vals, (name) => focusBlank(blanks.indexOf(name)))}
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
          {copied ? <Ico name="check" size={19} color="#fff" stroke={2.3} /> : <RI name="copy" size={20} />}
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
      <PromptMenu held={menu ? { p, ...menu } : null} onClose={() => setMenu(null)} onDeleted={back} />
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The prompt's text with each blank as a pill: what you typed, or its name waiting to be filled. */
function renderText(text: string, vals: Record<string, string>, onBlank: (name: string) => void): ReactNode[] {
  return text.split(/(\{\{\s*[^{}]{1,40}?\s*\}\})/g).map((part, i) => {
    const m = part.match(/^\{\{\s*([^{}]{1,40}?)\s*\}\}$/);
    if (!m) return <span key={i}>{part}</span>;
    const name = m[1];
    const v = vals[name]?.trim();
    const pill: CSSProperties = v
      ? { background: "var(--inv)", color: "var(--on-inv)" }
      : { background: "transparent", color: "var(--sub)", boxShadow: "inset 0 0 0 1.5px var(--faint)" };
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
  const fSheet = useUi((u) => u.folderSheet);
  const move = useUi((u) => u.moveSheet);
  return (
    <>
      <AnimatePresence>{sheet && <PromptEditor key={"p" + (sheet.edit ?? "")} editId={sheet.edit} folder={sheet.folder} onClose={close} />}</AnimatePresence>
      <AnimatePresence>{move && <MoveSheet key={"m" + move} promptId={move} onClose={() => setUi({ moveSheet: null })} />}</AnimatePresence>
      <AnimatePresence>{fSheet && <FolderSheet key={"f" + (fSheet.edit ?? "") + (fSheet.move ?? "")} editId={fSheet.edit} moveId={fSheet.move} onClose={() => setUi({ folderSheet: null })} />}</AnimatePresence>
    </>
  );
}

/** Name a new folder (taking a prompt with it), or rename one. */
function FolderSheet({ editId, moveId, onClose }: { editId?: string; moveId?: string; onClose: () => void }) {
  const editing = usePromptFolder(editId ?? null);
  const moving = usePrompt(moveId ?? null);
  const [name, setName] = useState(editing?.name ?? "");
  const [tried, setTried] = useState(false);
  const submit = () => {
    if (!name.trim()) return setTried(true);
    onClose();
    if (editing) return renameFolder(editing.id, name);
    const f = addFolder(name, moving ? [moving.id] : []);
    if (moving) toast(`Moved to ${f.name}`, undefined, "ok", { label: "Open", run: () => openPrompts(f.id) });
    else openPrompts(f.id);
  };
  return (
    <BottomSheet
      icon={<RI name={editing ? "folder" : "folder-add"} size={26} />}
      title={editing ? "Rename folder" : "New folder"}
      text={editing ? undefined : moving ? `“${moving.title}” goes in it.` : "Keep prompts that belong together in one place, like Games or Launch videos."}
      primary={{ label: editing ? "Save" : "Create folder", run: submit }}
      onClose={onClose}
    >
      <div style={{ marginTop: 18 }}>
        <MdField label="Folder name" value={name} onChange={(v) => (setName(v), setTried(false))} autoFocus error={tried ? "Give it a name." : null} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), submit())} />
      </div>
    </BottomSheet>
  );
}

/** Move a prompt into a folder: every folder, with "No folder" and a new one. */
function MoveSheet({ promptId, onClose }: { promptId: string; onClose: () => void }) {
  const p = usePrompt(promptId);
  const folders = usePromptFolders();
  const every = usePrompts();
  if (!p) return null;
  const to = (folder: PromptFolder | null) => {
    const was = p.folder ?? null;
    onClose();
    if ((folder?.id ?? null) === was) return;
    movePrompt(p.id, folder?.id ?? null);
    toast(folder ? `Moved to ${folder.name}` : "Taken out of the folder", undefined, "ok", { label: "Undo", run: () => movePrompt(p.id, was) });
  };
  const row = (key: string, label: string, sub: string, icon: ReactNode, on: boolean, run: () => void) => (
    <motion.button
      key={key}
      whileTap={{ scale: 0.98 }}
      onClick={run}
      aria-pressed={on}
      style={{ width: "100%", minHeight: 60, padding: "8px 14px 8px 10px", borderRadius: 18, border: "none", background: "var(--raised)", color: "var(--ink)", display: "flex", alignItems: "center", gap: 12, fontFamily: FONT, textAlign: "left", cursor: "pointer" }}
    >
      <span style={{ width: 42, height: 42, flex: "none", borderRadius: 13, background: ON_CARD, display: "grid", placeItems: "center" }}>{icon}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 16, fontWeight: W_UI, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
        <span style={{ display: "block", fontSize: 13, color: C.sub, marginTop: 1 }}>{sub}</span>
      </span>
      {on && <Ico name="check" size={18} color={C.green} stroke={2.4} />}
    </motion.button>
  );
  return (
    <BottomSheet title="Move to folder" text={p.title} primary={{ label: "New folder", tone: "dark", run: () => openFolderSheet({ move: p.id }) }} onClose={onClose}>
      <div style={{ display: "grid", gap: 8, maxHeight: "min(46dvh, 380px)", overflowY: "auto", margin: "16px -4px 0", padding: "0 4px" }}>
        {folders.map((f) => {
          const n = every.filter((x) => x.folder === f.id).length;
          return row(f.id, f.name, `${n} prompt${n === 1 ? "" : "s"}`, <RI name="folder" size={21} />, p.folder === f.id, () => to(f));
        })}
        {p.folder && row("none", "No folder", "Back with the loose prompts", <RI name="folder-minus" size={21} />, false, () => to(null))}
        {!folders.length && <div style={{ padding: "6px 4px", fontSize: 14, color: C.sub }}>No folders yet. Make the first one.</div>}
      </div>
    </BottomSheet>
  );
}

function PromptEditor({ editId, folder, onClose }: { editId?: string; folder?: string; onClose: () => void }) {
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
      const p = addPrompt({ title, text, kind, folder });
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
              style={{ height: 36, padding: "0 13px 0 10px", flex: "none", borderRadius: 999, border: "none", background: kind === x.id ? "var(--inv)" : "var(--raised)", color: kind === x.id ? "var(--on-inv)" : "var(--ink)", display: "flex", alignItems: "center", gap: 6, fontFamily: FONT, fontSize: 14, fontWeight: W_UI, cursor: "pointer" }}
            >
              <RI name={x.glyph} size={16} />
              {x.label}
            </motion.button>
          ))}
        </div>
        <div style={{ borderRadius: 20, background: "var(--editor)", boxShadow: tried && !text.trim() ? "inset 0 0 0 1.5px #d93025" : `inset 0 0 0 1px var(--line)`, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, height: 44, padding: "0 8px 0 14px", borderBottom: "1px solid var(--line)" }}>
            <RI name={k.glyph} size={16} />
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
                <span key={b} style={{ padding: "2px 9px", borderRadius: 999, background: "var(--raised-2)", color: "var(--ink)", fontWeight: 600 }}>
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
