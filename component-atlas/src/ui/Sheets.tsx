import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { addItems, addRoom, allRooms, updateRoom, findDuplicate, prepareItem, toast, useStore } from "../lib/store";
import { compileProblem } from "../lib/preview";
import { connected, eachOnItsOwn, genericName, kindOf, prettyLabel, orderFiles, readDrop, readPicked, sizeLabel, splitPaste, type Picked } from "../lib/files";
import { closeAlert, enterRoom, getUi, setUi, showAlert, useUi } from "../lib/ui";
import { ROOM_COLORS } from "../rooms";
import { Icon } from "../components/Icon";
import { FONT, Glyph, W_UI } from "./kit";
import { MdField, type MdTextField } from "./MdField";
import { J } from "./icons";
import type { SourceFile, Viewport } from "../types";

// Every form and every message is the same dark bottom sheet: a handle, one big icon,
// a plain title, a line of help, and one white button. Large type, large targets, and
// "Cancel" always written out, so nobody has to guess how to get out.

// the app's own light look: white sheet, soft grey fields, green go button
const C = {
  sheet: "var(--surface)",
  field: "var(--raised)",
  handle: "var(--border)",
  text: "var(--ink)",
  sub: "var(--sub)",
  red: "#d93025",
  green: "#4cc95e",
};
const touch = typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches;

/** The sheet itself: slides up, drags down to close, Esc closes. */
export function BottomSheet({
  icon,
  title,
  text,
  children,
  primary,
  onClose,
  z = 400,
}: {
  icon?: ReactNode;
  title: string;
  text?: ReactNode;
  children?: ReactNode;
  primary: { label: string; run: () => void; type?: "submit" | "button"; tone?: "go" | "dark" | "danger" };
  onClose: () => void;
  z?: number;
}) {
  const drag = useDragControls();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && (e.stopPropagation(), onClose());
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose]);
  return (
    <>
      <motion.div
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{ position: "fixed", inset: 0, zIndex: z, background: "rgba(0,0,0,0.32)" }}
      />
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: z + 1, display: "flex", justifyContent: "center", padding: 10, pointerEvents: "none" }}>
        <motion.form
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onSubmit={(e) => {
            e.preventDefault();
            primary.run();
          }}
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={{ type: "spring", stiffness: 420, damping: 40 }}
          drag="y"
          dragListener={false}
          dragControls={drag}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}
          style={{
            pointerEvents: "auto",
            width: "min(520px, 100%)",
            maxHeight: "min(88vh, 88dvh)",
            display: "flex",
            flexDirection: "column",
            background: C.sheet,
            borderRadius: 36,
            color: C.text,
            fontFamily: FONT,
            boxShadow: "0 30px 80px rgba(0,0,0,0.25)",
          }}
        >
          {/* handle: grab it to pull the sheet down */}
          <div onPointerDown={(e) => drag.start(e)} style={{ flex: "none", padding: "12px 0 4px", display: "grid", placeItems: "center", cursor: "grab", touchAction: "none" }}>
            <span style={{ width: 40, height: 5, borderRadius: 9, background: C.handle }} />
          </div>
          <div style={{ overflowY: "auto", padding: "10px 22px 6px", minHeight: 0 }}>
            {icon && <div style={{ display: "grid", placeItems: "center", margin: "6px 0 14px" }}>{icon}</div>}
            <h2 className="type-section" style={{ margin: 0, textAlign: "center", overflowWrap: "anywhere" }}>{title}</h2>
            {text && <p style={{ margin: "12px 0 0", textAlign: "center", fontSize: 17, lineHeight: 1.45, color: C.sub }}>{text}</p>}
            {children}
          </div>
          <div style={{ flex: "none", padding: "16px 22px 18px", display: "grid", gap: 6 }}>
            <motion.button
              type={primary.type ?? "submit"}
              onClick={primary.type === "button" ? primary.run : undefined}
              whileTap={{ scale: 0.97 }}
              style={{ height: 54, borderRadius: 16, border: "none", background: primary.tone === "danger" ? C.red : primary.tone === "dark" ? "var(--inv)" : C.green, color: primary.tone === "dark" ? "var(--on-inv)" : "#fff", fontSize: 19, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer" }}
            >
              {primary.label}
            </motion.button>
            <button type="button" onClick={onClose} style={{ height: 50, border: "none", background: "none", color: C.sub, fontSize: 17, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        </motion.form>
      </div>
    </>
  );
}

/** The big icon at the top of a sheet. */
const Badge = ({ children, tone }: { children: ReactNode; tone?: "red" | "green" }) => (
  <span style={{ width: 64, height: 64, borderRadius: 999, display: "grid", placeItems: "center", background: tone === "red" ? "rgba(217,48,37,0.1)" : tone === "green" ? "rgba(76,201,94,0.14)" : C.field, color: tone === "red" ? C.red : tone === "green" ? C.green : C.text }}>
    {children}
  </span>
);

const Label = ({ children }: { children: ReactNode }) => (
  <div style={{ margin: "22px 0 8px 6px", fontSize: 16, fontWeight: W_UI, color: C.sub }}>{children}</div>
);


/** A big tappable row: one choice in a list. */
function Choice({ on, icon, label, onClick }: { on: boolean; icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      aria-pressed={on}
      style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 56, padding: "0 20px", borderRadius: 16, border: "none", background: on ? "var(--inv)" : C.field, color: on ? "var(--on-inv)" : C.text, fontSize: 18, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer", textAlign: "left" }}
    >
      <span style={{ display: "grid", flex: "none" }}>{icon}</span>
      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      {on && <Glyph name="check" size={22} stroke={2.8} />}
    </motion.button>
  );
}

/** Code that won't compile is caught before it reaches a shelf. */
function codeProblem(files: SourceFile[]): string | null {
  if (!files.some((f) => f.code.trim())) return null;
  if ((kindOf(files) ?? prepareItem({ files }).item.kind) !== "react") return null;
  const err = compileProblem(files);
  return err ? err.split("\n")[0].slice(0, 140) : null;
}

const close = () => setUi({ sheet: null });
const oops = (title: string, text: string) => showAlert({ tone: "error", title, text });
const gap = <div style={{ height: 14 }} />;

// ---------- new warehouse ----------
function BuildSheet({ edit }: { edit?: string }) {
  const editing = edit ? allRooms().map.get(edit) : undefined;
  const [name, setName] = useState(editing?.name ?? "");
  const [viewport, setViewport] = useState<Viewport>(editing?.viewport === "desktop" || editing?.viewport === "square" ? editing.viewport : "mobile");
  const [tried, setTried] = useState(false);
  const clean = name.trim();
  const taken = allRooms().all.some((r) => r.id !== editing?.id && r.name.toLowerCase() === clean.toLowerCase());
  const nameError = taken ? `You already have ${clean}. Try another name.` : tried && clean.length < 2 ? "Type a short name, like Checkout or Profile." : null;
  const submit = () => {
    setTried(true);
    if (clean.length < 2 || taken) return;
    if (editing) {
      updateRoom(editing.id, { name: clean, viewport });
      toast("Saved", clean, "ok");
      return close();
    }
    const r = addRoom({ name: clean, icon: "box", color: ROOM_COLORS[allRooms().all.length % ROOM_COLORS.length], keywords: [clean.toLowerCase()], viewport });
    toast(`${r.name} is ready`, undefined, "ok");
    enterRoom(r.id);
  };
  return (
    <BottomSheet
      icon={<Badge><J name="cube" size={32} /></Badge>}
      title={editing ? "Edit warehouse" : "New warehouse"}
      text={editing ? "Change its name, or what it keeps." : "A place to keep one kind of screen together."}
      primary={{ label: editing ? "Save" : "Create warehouse", run: submit }}
      onClose={close}
    >
      <div style={{ height: 22 }} />
      <MdField label="Warehouse name" value={name} onChange={setName} error={nameError} autoFocus={!touch && !editing} />
      <Label>What will you keep in it?</Label>
      <div style={{ display: "grid", gap: 8 }}>
        <Choice on={viewport === "mobile"} icon={<Glyph name="phone" size={22} />} label="Phone screens" onClick={() => setViewport("mobile")} />
        <Choice on={viewport === "desktop"} icon={<Glyph name="monitor" size={22} />} label="Website pieces" onClick={() => setViewport("desktop")} />
        <Choice on={viewport === "square"} icon={<Glyph name="logo" size={22} />} label="Logos" onClick={() => setViewport("square")} />
      </div>
    </BottomSheet>
  );
}

// ---------- add a component ----------
// One sheet for every way code arrives: typed or pasted (one file, or many in Markdown blocks or
// under "// path" lines), chosen files, a folder, a .zip, or files dropped on it.
const canPickFolder = typeof document !== "undefined" && "webkitdirectory" in document.createElement("input") && !touch;

function AddSheet({ room: preset, code: presetCode }: { room?: string; code?: string }) {
  const custom = useStore((s) => s.customRooms);
  const rooms = useMemo(() => allRooms().all, [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const [code, setCode] = useState("");
  const [path, setPath] = useState(""); // the file name of a single chosen file
  const [label, setLabel] = useState(""); // the folder or .zip it came from
  const [files, setFiles] = useState<SourceFile[]>([]); // several files: shown as a list instead of the box
  const [together, setTogether] = useState(true);
  const [name, setName] = useState("");
  const [tried, setTried] = useState(false);
  const [dupe, setDupe] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const box = useRef<MdTextField | null>(null);
  const pickFiles = useRef<HTMLInputElement>(null);
  const pickFolder = useRef<HTMLInputElement>(null);

  /** Take whatever arrived: text is split into files when it holds several. */
  const takeText = (text: string) => {
    setDupe(null);
    setLabel("");
    const split = splitPaste(text);
    if (split.length > 1) {
      setFiles(split);
      setTogether(true); // pasted together: most likely one component
      setCode("");
    } else {
      setFiles([]);
      setPath(split[0].path);
      setCode(split[0].path ? split[0].code : text);
    }
  };
  const takeFiles = ({ files: got, skipped, label: from }: Picked) => {
    setDupe(null);
    setLabel(from ?? "");
    if (!got.length) return oops("No code found", skipped ? `We skipped ${skipped} file${skipped === 1 ? "" : "s"} that aren't code (or were too big).` : "Choose .tsx, .jsx, .ts, .js, .html or .css files, or a .zip of them.");
    if (got.length === 1) {
      setFiles([]);
      setPath(got[0].path);
      setCode(got[0].code);
    } else {
      setFiles(got);
      setTogether(connected(got));
      setCode("");
    }
    if (skipped) toast(`Skipped ${skipped} file${skipped === 1 ? "" : "s"}`, "Only code files are kept.", "warn");
  };
  useEffect(() => {
    if (presetCode) takeText(presetCode);
  }, [presetCode]); // eslint-disable-line react-hooks/exhaustive-deps

  const multi = files.length > 1;
  const current: SourceFile[] = multi ? files : [{ path, code }];
  const scripts = multi ? eachOnItsOwn(files) : [];
  const separate = multi && !together && scripts.length > 1;
  const guess = useMemo(() => (current.some((f) => f.code.trim()) ? prepareItem({ files: current, kind: kindOf(current) }).item : null), [files, code]); // eslint-disable-line react-hooks/exhaustive-deps
  // "App" says little: the folder or .zip name says more
  const autoName = guess && genericName(guess.name) && label ? prettyLabel(label) : guess?.name;
  const room = preset ?? guess?.room ?? rooms[0]?.id;
  const roomInfo = rooms.find((r) => r.id === room);
  const empty = !current.some((f) => f.code.trim());
  const codeError = dupe
    ? `This one is already saved in ${dupe}.`
    : tried && empty
      ? "Paste the code here first, then press Add."
      : tried && !separate
        ? codeProblem(current)
        : null;

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) takeText(text);
      else oops("Nothing copied yet", "Copy the code first, then press Paste again.");
    } catch {
      box.current?.focus();
      oops("Paste it by hand", "Press and hold the Code box, then choose Paste.");
    }
  };

  const submit = () => {
    setTried(true);
    if (empty || !room) return;
    if (separate) {
      const { added, duplicates } = addItems(scripts.map((f) => ({ files: f, room })));
      if (!added.length) return setDupe(duplicates ? "this library" : null);
      toast(`${added.length} components added`, duplicates ? `${duplicates} were already saved` : undefined, "ok");
      return enterRoom(room);
    }
    if (codeProblem(current)) return;
    const { added, duplicates } = addItems([{ files: current, kind: kindOf(current), name: name.trim() || autoName, room }]);
    if (!added.length) {
      if (duplicates) setDupe(allRooms().map.get(findDuplicate(multi ? files : code.replace(/\r\n/g, "\n"))?.room ?? "")?.name ?? "another warehouse");
      return;
    }
    toast(`${added[0].name} added`, multi ? `${files.length} files` : undefined, "ok");
    enterRoom(room, added[0].id);
  };

  const removeFile = (i: number) => {
    const next = files.filter((_, j) => j !== i);
    if (next.length === 1) {
      setFiles([]);
      setPath(next[0].path);
      setCode(next[0].code);
    } else setFiles(i === 0 ? orderFiles(next) : next);
  };
  const makeMain = (i: number) => setFiles([files[i], ...files.filter((_, j) => j !== i)]);

  const smallBtn = { flex: 1, minWidth: 0, height: 52, borderRadius: 16, border: "none", background: C.field, color: C.text, fontSize: 16, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 } as const;

  return (
    <BottomSheet
      icon={<Badge><J name="upload" size={32} /></Badge>}
      title="Add a component"
      text={multi ? "We keep the files together and run them as one." : "Paste the code, or choose files. One file or many."}
      primary={{ label: separate ? `Add ${scripts.length} components` : roomInfo ? `Add to ${roomInfo.name}` : "Add", run: submit }}
      onClose={close}
    >
      <div
        onDragOver={(e) => {
          if (![...e.dataTransfer.types].includes("Files")) return;
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={(e) => e.currentTarget === e.target && setOver(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length && !e.dataTransfer.items.length) return;
          e.preventDefault();
          setOver(false);
          readDrop(e.dataTransfer).then(takeFiles, () => oops("Couldn't read that", "Try choosing the files instead."));
        }}
        style={{ position: "relative", marginTop: 22, borderRadius: 18, outline: over ? `2px dashed ${C.green}` : "none", outlineOffset: 4 }}
      >
        {multi ? (
          <FileList files={files} error={codeError} onRemove={removeFile} onMain={makeMain} onClear={() => (setFiles([]), setCode(""), setPath(""))} />
        ) : (
          <MdField
            label="Code"
            value={code}
            onChange={(v) => {
              // a paste that holds several files turns into the file list at once
              if (v.length - code.length > 40 && splitPaste(v).length > 1) takeText(v);
              else {
                setCode(v);
                setDupe(null);
              }
            }}
            error={codeError}
            multiline
            rows={5}
            mono
            autoFocus={!touch && !presetCode}
            inputRef={box}
          />
        )}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <motion.button type="button" onClick={paste} whileTap={{ scale: 0.97 }} style={smallBtn}>
          <Glyph name="paste" size={19} stroke={2.1} /> Paste
        </motion.button>
        <motion.button type="button" onClick={() => pickFiles.current?.click()} whileTap={{ scale: 0.97 }} style={smallBtn}>
          <Glyph name="file" size={19} stroke={2.1} /> Files
        </motion.button>
        {canPickFolder && (
          <motion.button type="button" onClick={() => pickFolder.current?.click()} whileTap={{ scale: 0.97 }} style={smallBtn}>
            <Glyph name="folder" size={19} stroke={2.1} /> Folder
          </motion.button>
        )}
      </div>
      <input
        ref={pickFiles}
        type="file"
        multiple
        hidden
        accept=".tsx,.ts,.jsx,.js,.mjs,.css,.html,.htm,.json,.svg,.zip,text/*,image/svg+xml,application/zip"
        onChange={(e) => {
          const list = [...(e.target.files ?? [])];
          e.target.value = "";
          if (list.length) readPicked(list).then(takeFiles, () => oops("Couldn't read that", "Try another file."));
        }}
      />
      {canPickFolder && (
        <input
          ref={pickFolder}
          type="file"
          hidden
          {...({ webkitdirectory: "" } as object)}
          onChange={(e) => {
            const list = [...(e.target.files ?? [])];
            e.target.value = "";
            if (list.length) readPicked(list).then(takeFiles, () => oops("Couldn't read that", "Try another folder."));
          }}
        />
      )}

      {multi && scripts.length > 1 && (
        <>
          <Label>How should we add them?</Label>
          <div style={{ display: "grid", gap: 8 }}>
            <Choice on={together} icon={<Glyph name="layers" size={22} />} label="One component" onClick={() => setTogether(true)} />
            <Choice on={!together} icon={<Glyph name="grid" size={22} />} label={`${scripts.length} separate components`} onClick={() => setTogether(false)} />
          </div>
        </>
      )}
      {!separate && (
        <>
          {gap}
          <MdField label="Name" value={name} onChange={setName} hint={autoName ? `Leave empty to use “${autoName}”` : "You can leave this empty"} />
        </>
      )}
    </BottomSheet>
  );
}

/** The files of one component: the first is the main one (it is what runs). */
function FileList({ files, error, onRemove, onMain, onClear }: { files: SourceFile[]; error: string | null; onRemove: (i: number) => void; onMain: (i: number) => void; onClear: () => void }) {
  return (
    <div>
      <div style={{ borderRadius: 16, background: C.field, padding: 6, boxShadow: error ? `inset 0 0 0 2px ${C.red}` : undefined }}>
        <div style={{ display: "flex", alignItems: "center", padding: "6px 8px 8px 12px", fontSize: 14, color: C.sub }}>
          <span style={{ flex: 1 }}>{files.length} files</span>
          <button type="button" onClick={onClear} style={{ border: "none", background: "none", color: C.sub, fontSize: 14, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer", padding: "4px 6px" }}>
            Clear
          </button>
        </div>
        <div style={{ maxHeight: 236, overflowY: "auto", display: "grid", gap: 2 }}>
          {files.map((f, i) => (
            <div key={f.path + i} style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 48, padding: "0 4px 0 12px", borderRadius: 12, background: i === 0 ? C.sheet : "transparent" }}>
              <Glyph name="file" size={18} stroke={2} style={{ color: C.sub, flex: "none" }} />
              <span style={{ flex: 1, minWidth: 0, display: "grid" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", direction: "rtl", textAlign: "left" }} title={f.path}>
                  {"‎" + f.path}
                </span>
                <span style={{ fontSize: 12.5, color: C.sub }}>
                  {i === 0 ? "Main file · " : ""}
                  {sizeLabel(f.code)}
                </span>
              </span>
              {i !== 0 && /\.(tsx|jsx|ts|js|html?)$/i.test(f.path) && (
                <button type="button" onClick={() => onMain(i)} style={{ flex: "none", height: 32, padding: "0 10px", borderRadius: 10, border: "none", background: "transparent", color: C.sub, fontSize: 13, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer" }}>
                  Make main
                </button>
              )}
              <button type="button" aria-label={`Remove ${f.path}`} onClick={() => onRemove(i)} style={{ flex: "none", width: 36, height: 36, borderRadius: 10, border: "none", background: "transparent", color: C.sub, cursor: "pointer", display: "grid", placeItems: "center" }}>
                <Glyph name="close" size={16} stroke={2.4} />
              </button>
            </div>
          ))}
        </div>
      </div>
      {error && <div style={{ margin: "6px 14px 0", fontSize: 13.5, color: C.red }}>{error}</div>}
    </div>
  );
}

// ---------- messages: errors, confirmations ----------
function AlertSheet() {
  const a = useUi((u) => u.alert);
  return (
    <AnimatePresence>
      {a && (
        <BottomSheet
          key={a.title}
          z={460}
          icon={
            a.tone === "error" ? (
              <Badge tone="red"><Glyph name="close" size={34} stroke={3} /></Badge>
            ) : a.tone === "ok" ? (
              <Badge tone="green"><Glyph name="check" size={34} stroke={3} /></Badge>
            ) : (
              <Badge tone="red"><Glyph name="trash" size={30} stroke={2.4} /></Badge>
            )
          }
          title={a.title}
          text={a.text}
          primary={{
            label: a.confirm?.label ?? "Got it",
            tone: a.tone === "danger" ? "danger" : a.confirm ? "go" : "dark",
            run: () => {
              closeAlert();
              a.confirm?.run();
            },
          }}
          onClose={closeAlert}
        />
      )}
    </AnimatePresence>
  );
}

/** Forms and messages. */
export function Sheets() {
  const sheet = useUi((u) => u.sheet);
  // a fresh sheet never inherits a leftover message
  useEffect(() => {
    if (getUi().alert) closeAlert();
  }, [sheet]);
  return (
    <>
      <AnimatePresence>
        {sheet?.kind === "build" && <BuildSheet key={"build" + (sheet.edit ?? "")} edit={sheet.edit} />}
        {sheet?.kind === "add" && <AddSheet key="add" room={sheet.room} code={sheet.code} />}
      </AnimatePresence>
      <AlertSheet />
    </>
  );
}
