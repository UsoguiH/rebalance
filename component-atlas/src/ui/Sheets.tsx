import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { addItems, addRoom, allRooms, findDuplicate, prepareItem, toast, useStore } from "../lib/store";
import { compileReact } from "../lib/preview";
import { closeAlert, enterRoom, getUi, setUi, showAlert, useUi } from "../lib/ui";
import { ROOM_COLORS } from "../rooms";
import { Icon } from "../components/Icon";
import { FONT, Glyph } from "./kit";
import { MdField, type MdTextField } from "./MdField";
import { J } from "./icons";
import type { Viewport } from "../types";

// Every form and every message is the same dark bottom sheet: a handle, one big icon,
// a plain title, a line of help, and one white button. Large type, large targets, and
// "Cancel" always written out, so nobody has to guess how to get out.

// the app's own light look: white sheet, soft grey fields, green go button
const C = {
  sheet: "#ffffff",
  field: "#f2f2f3",
  handle: "#d1d1d6",
  text: "#111111",
  sub: "#8e8e93",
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
            <h2 style={{ margin: 0, textAlign: "center", fontSize: 24, lineHeight: 1.2, fontWeight: 700, letterSpacing: "-0.01em" }}>{title}</h2>
            {text && <p style={{ margin: "12px 0 0", textAlign: "center", fontSize: 17, lineHeight: 1.45, color: C.sub }}>{text}</p>}
            {children}
          </div>
          <div style={{ flex: "none", padding: "16px 22px 18px", display: "grid", gap: 6 }}>
            <motion.button
              type={primary.type ?? "submit"}
              onClick={primary.type === "button" ? primary.run : undefined}
              whileTap={{ scale: 0.97 }}
              style={{ height: 60, borderRadius: 999, border: "none", background: primary.tone === "danger" ? C.red : primary.tone === "dark" ? "#111" : C.green, color: "#fff", fontSize: 19, fontWeight: 600, fontFamily: FONT, cursor: "pointer" }}
            >
              {primary.label}
            </motion.button>
            <button type="button" onClick={onClose} style={{ height: 50, border: "none", background: "none", color: C.sub, fontSize: 17, fontWeight: 600, fontFamily: FONT, cursor: "pointer" }}>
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
  <div style={{ margin: "22px 0 8px 6px", fontSize: 16, fontWeight: 600, color: C.sub }}>{children}</div>
);


/** A big tappable row: one choice in a list. */
function Choice({ on, icon, label, onClick }: { on: boolean; icon: ReactNode; label: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      aria-pressed={on}
      style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", minHeight: 58, padding: "0 20px", borderRadius: 999, border: "none", background: on ? "#111" : C.field, color: on ? "#fff" : C.text, fontSize: 18, fontWeight: 600, fontFamily: FONT, cursor: "pointer", textAlign: "left" }}
    >
      <span style={{ display: "grid", flex: "none" }}>{icon}</span>
      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      {on && <Glyph name="check" size={22} stroke={2.8} />}
    </motion.button>
  );
}

/** React code that won't compile is caught before it reaches a shelf. */
function codeProblem(code: string): string | null {
  if (!code.trim()) return null;
  const it = prepareItem({ code });
  if (it.kind !== "react") return null;
  const err = compileReact(code).error;
  return err ? err.split("\n")[0].slice(0, 110) : null;
}

const close = () => setUi({ sheet: null });
const oops = (title: string, text: string) => showAlert({ tone: "error", title, text });
const gap = <div style={{ height: 14 }} />;

// ---------- new warehouse ----------
function BuildSheet() {
  const [name, setName] = useState("");
  const [viewport, setViewport] = useState<Viewport>("mobile");
  const [tried, setTried] = useState(false);
  const clean = name.trim();
  const taken = allRooms().all.some((r) => r.name.toLowerCase() === clean.toLowerCase());
  const nameError = taken ? `You already have ${clean}. Try another name.` : tried && clean.length < 2 ? "Type a short name, like Checkout or Profile." : null;
  const submit = () => {
    setTried(true);
    if (clean.length < 2 || taken) return;
    const r = addRoom({ name: clean, icon: "box", color: ROOM_COLORS[allRooms().all.length % ROOM_COLORS.length], keywords: [clean.toLowerCase()], viewport });
    toast(`${r.name} is ready`, undefined, "ok");
    enterRoom(r.id);
  };
  return (
    <BottomSheet
      icon={<Badge><J name="cube" size={32} /></Badge>}
      title="New warehouse"
      text="A place to keep one kind of screen together."
      primary={{ label: "Create warehouse", run: submit }}
      onClose={close}
    >
      <div style={{ height: 22 }} />
      <MdField label="Warehouse name" value={name} onChange={setName} error={nameError} autoFocus={!touch} />
      <Label>What will you keep in it?</Label>
      <div style={{ display: "grid", gap: 8 }}>
        <Choice on={viewport === "mobile"} icon={<Glyph name="phone" size={22} />} label="Phone screens" onClick={() => setViewport("mobile")} />
        <Choice on={viewport === "desktop"} icon={<Glyph name="monitor" size={22} />} label="Website pieces" onClick={() => setViewport("desktop")} />
      </div>
    </BottomSheet>
  );
}

// ---------- add a component ----------
function AddSheet({ room: preset, code: presetCode }: { room?: string; code?: string }) {
  const custom = useStore((s) => s.customRooms);
  const rooms = useMemo(() => allRooms().all, [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const [code, setCode] = useState(presetCode ?? "");
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string | null>(preset ?? null);
  const [choosing, setChoosing] = useState(false);
  const [tried, setTried] = useState(false);
  const [dupe, setDupe] = useState<string | null>(null);
  const box = useRef<MdTextField | null>(null);
  const guess = useMemo(() => (code.trim() ? prepareItem({ code }) : null), [code]);
  const room = picked ?? guess?.room ?? rooms[0]?.id;
  const roomInfo = rooms.find((r) => r.id === room);
  const codeError = dupe
    ? `This one is already saved in ${dupe}.`
    : tried && !code.trim()
      ? "Paste the code here first, then press Add."
      : tried
        ? codeProblem(code)
        : null;

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text.trim()) {
        setCode(text);
        setDupe(null);
      } else oops("Nothing copied yet", "Copy the code first, then press Paste again.");
    } catch {
      box.current?.focus();
      oops("Paste it by hand", "Press and hold the Code box, then choose Paste.");
    }
  };

  const submit = () => {
    setTried(true);
    if (!code.trim() || codeProblem(code) || !room) return;
    const { added, duplicates } = addItems([{ code, name: name.trim() || undefined, room }]);
    if (!added.length) {
      if (duplicates) setDupe(allRooms().map.get(findDuplicate(code)?.room ?? "")?.name ?? "another warehouse");
      return;
    }
    toast(`${added[0].name} added`, undefined, "ok");
    enterRoom(room, added[0].id);
  };

  return (
    <BottomSheet
      icon={<Badge><J name="upload" size={32} /></Badge>}
      title="Add a component"
      text="Paste the code. We name it and put it away for you."
      primary={{ label: roomInfo ? `Add to ${roomInfo.name}` : "Add", run: submit }}
      onClose={close}
    >
      <div style={{ height: 22 }} />
      <MdField
        label="Code"
        value={code}
        onChange={(v) => {
          setCode(v);
          setDupe(null);
        }}
        error={codeError}
        multiline
        rows={5}
        mono
        autoFocus={!touch && !presetCode}
        inputRef={box}
      />
      <motion.button type="button" onClick={paste} whileTap={{ scale: 0.97 }} style={{ marginTop: 10, width: "100%", height: 54, borderRadius: 999, border: "none", background: C.field, color: C.text, fontSize: 17, fontWeight: 600, fontFamily: FONT, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <Glyph name="copy" size={20} stroke={2.2} /> Paste what I copied
      </motion.button>
      {gap}
      <MdField label="Name" value={name} onChange={setName} hint={guess?.name ? `Leave empty to use “${guess.name}”` : "You can leave this empty"} />

      <Label>Goes into</Label>
      {!choosing ? (
        <Choice on icon={<Icon name={roomInfo?.icon ?? "box"} size={22} strokeWidth={2} />} label={roomInfo?.name ?? "Pick a warehouse"} onClick={() => setChoosing(true)} />
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {rooms.map((r) => (
            <Choice
              key={r.id}
              on={r.id === room}
              icon={<Icon name={r.icon} size={22} strokeWidth={2} />}
              label={r.name}
              onClick={() => {
                setPicked(r.id);
                setChoosing(false);
              }}
            />
          ))}
        </div>
      )}
      {!choosing && (
        <button type="button" onClick={() => setChoosing(true)} style={{ display: "block", margin: "10px auto 0", border: "none", background: "none", color: C.sub, fontSize: 16, fontWeight: 600, fontFamily: FONT, textDecoration: "underline", textUnderlineOffset: 4, cursor: "pointer", padding: 8 }}>
          Choose a different warehouse
        </button>
      )}
    </BottomSheet>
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
        {sheet?.kind === "build" && <BuildSheet key="build" />}
        {sheet?.kind === "add" && <AddSheet key="add" room={sheet.room} code={sheet.code} />}
      </AnimatePresence>
      <AlertSheet />
    </>
  );
}
