import { useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  addItems,
  addRoom,
  allRooms,
  findDuplicate,
  prepareItem,
  toast,
  useStore,
} from "../lib/store";
import { compileReact } from "../lib/preview";
import { enterRoom, getUi, setUi, useUi } from "../lib/ui";
import { ROOM_COLORS } from "../rooms";
import { Icon } from "../components/Icon";
import { B, Circle, FONT, Glyph, GreenButton, ink, spring, Tip } from "./kit";
import { DOWN } from "./Switcher";
import type { Viewport } from "../types";

/** Full-page forms: build a warehouse, or put a component on a shelf. */
export function Sheets() {
  const sheet = useUi((u) => u.sheet);
  return (
    <AnimatePresence>
      {sheet?.kind === "build" && <BuildSheet key="build" />}
      {sheet?.kind === "add" && (
        <AddSheet key={"add"} room={sheet.room} code={sheet.code} />
      )}
    </AnimatePresence>
  );
}

const close = () => setUi({ sheet: null });

function Page({
  title,
  children,
  dropIn,
}: {
  title: string;
  children: ReactNode;
  dropIn?: boolean;
}) {
  // after the switch move the page lands in three drops; otherwise it slides up
  const enter = dropIn
    ? {
        initial: { scale: 2.3, opacity: 1, filter: "grayscale(1) blur(3px)" },
        animate: {
          scale: [2.3, 1.5, 1.5, 1.14, 1.14, 1],
          filter: [
            "grayscale(1) blur(3px)",
            "grayscale(0.9) blur(1px)",
            "grayscale(0.9) blur(1px)",
            "grayscale(0.5) blur(0px)",
            "grayscale(0.5) blur(0px)",
            "grayscale(0) blur(0px)",
          ],
          transition: {
            duration: DOWN.duration,
            times: DOWN.times,
            ease: "circOut" as const,
          },
        },
      }
    : {
        initial: { y: "100%" },
        animate: {
          y: 0,
          transition: { ...spring, stiffness: 380, damping: 38 },
        },
      };
  return (
    <motion.div
      {...enter}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.22 } }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 400,
        background: "#fff",
        overflow: "auto",
        fontFamily: FONT,
        color: "#111",
      }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: 14,
          background: "linear-gradient(#fff 70%, rgba(255,255,255,0))",
        }}
      >
        <Circle label="Back" onClick={close}>
          <Glyph name="back" size={22} stroke={2.4} />
        </Circle>
        <span style={{ fontSize: 15, fontWeight: 600, color: "#8e8e93" }}>
          {title}
        </span>
      </div>
      <div
        style={{ maxWidth: 520, margin: "0 auto", padding: "8px 22px 40px" }}
      >
        {children}
      </div>
    </motion.div>
  );
}

const fieldBox = {
  width: "100%",
  border: "none",
  outline: "none",
  background: ink.soft,
  borderRadius: 20,
  color: "#111",
  fontFamily: FONT,
} as const;

/** A field. The dark tip only shows up when something is wrong with it. */
function Field({
  error,
  children,
}: {
  error?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div style={{ marginTop: 22 }}>
      <AnimatePresence initial={false}>
        {error && (
          <motion.div
            key="tip"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={spring}
            style={{ overflow: "visible" }}
          >
            <motion.div
              animate={{ x: [0, -7, 6, -4, 3, 0] }}
              transition={{ duration: 0.4 }}
              style={{ paddingBottom: 12 }}
            >
              <Tip icon="alert">{error}</Tip>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </div>
  );
}

/** React code that won't compile is caught before it reaches a shelf. */
function codeProblem(code: string): ReactNode | null {
  if (!code.trim()) return null;
  const it = prepareItem({ code });
  if (it.kind !== "react") return null;
  const err = compileReact(code).error;
  if (!err) return null;
  const line = err.split("\n")[0].slice(0, 90);
  return (
    <>
      This code <B>doesn't compile</B>: {line}
    </>
  );
}

function Segment<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string; icon: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        padding: 4,
        borderRadius: 20,
        background: ink.soft,
      }}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          style={{
            position: "relative",
            flex: 1,
            height: 48,
            border: "none",
            background: "transparent",
            borderRadius: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            fontSize: 15,
            fontWeight: 600,
            color: value === o.id ? "#111" : "#8e8e93",
            fontFamily: FONT,
            cursor: "pointer",
          }}
        >
          {value === o.id && (
            <motion.span
              layoutId="seg"
              transition={spring}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 16,
                background: "#fff",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              }}
            />
          )}
          <span
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Glyph name={o.icon} size={18} />
            {o.label}
          </span>
        </button>
      ))}
    </div>
  );
}

const H = ({ children, sub }: { children: ReactNode; sub: ReactNode }) => (
  <>
    <motion.h1
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay: 0.15 }}
      style={{
        fontSize: 34,
        lineHeight: 1.08,
        fontWeight: 700,
        letterSpacing: "-0.025em",
        margin: "6px 0 8px",
      }}
    >
      {children}
    </motion.h1>
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.25 }}
      style={{ margin: 0, fontSize: 16, lineHeight: 1.45, color: "#8e8e93" }}
    >
      {sub}
    </motion.p>
  </>
);

function BuildSheet() {
  const [dropIn] = useState(() => getUi().switching);
  const [name, setName] = useState("");
  const [viewport, setViewport] = useState<Viewport>("mobile");
  const [code, setCode] = useState("");
  const [tried, setTried] = useState(false);
  const clean = name.trim();
  const taken = allRooms().all.some(
    (r) => r.name.toLowerCase() === clean.toLowerCase(),
  );
  const nameError = taken ? (
    <>
      You already have <B>{clean}</B>. Pick another name
    </>
  ) : tried && clean.length < 2 ? (
    <>
      Give it a <B>name</B> first, like Checkout or Charts
    </>
  ) : null;
  const codeError = tried ? codeProblem(code) : null;

  const submit = () => {
    setTried(true);
    if (clean.length < 2 || taken || codeProblem(code)) return;
    const colors = ROOM_COLORS;
    const r = addRoom({
      name: clean,
      icon: "box",
      color: colors[allRooms().all.length % colors.length],
      keywords: [clean.toLowerCase()],
      viewport,
    });
    let focus: string | null = null;
    if (code.trim())
      focus = addItems([{ code, room: r.id, viewport }]).added[0]?.id ?? null;
    toast(`${r.name} is open`, undefined, "ok");
    enterRoom(r.id, focus);
  };

  return (
    <Page title="New warehouse" dropIn={dropIn}>
      <LayoutGroup>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <H sub="Everything you keep in it gets its own shelf.">
            Build a warehouse
          </H>
          <Field error={nameError}>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Warehouse name"
              style={{
                ...fieldBox,
                height: 60,
                padding: "0 20px",
                fontSize: 18,
                fontWeight: 500,
              }}
            />
          </Field>
          <Field>
            <Segment
              value={viewport}
              onChange={setViewport}
              options={[
                { id: "mobile", label: "Phone screens", icon: "phone" },
                { id: "desktop", label: "Web pieces", icon: "monitor" },
              ]}
            />
          </Field>
          <Field error={codeError}>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="First component (optional)"
              spellCheck={false}
              style={{
                ...fieldBox,
                minHeight: 150,
                padding: 18,
                fontSize: 13,
                lineHeight: 1.5,
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                resize: "vertical",
              }}
            />
          </Field>
          <div style={{ marginTop: 28 }}>
            <GreenButton type="submit">Continue</GreenButton>
          </div>
        </form>
      </LayoutGroup>
    </Page>
  );
}

function AddSheet({
  room: preset,
  code: presetCode,
}: {
  room?: string;
  code?: string;
}) {
  const custom = useStore((s) => s.customRooms);
  const rooms = useMemo(() => allRooms().all, [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const [code, setCode] = useState(presetCode ?? "");
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string | null>(preset ?? null);
  const [tried, setTried] = useState(false);
  const [dupe, setDupe] = useState<string | null>(null);
  const guess = useMemo(
    () => (code.trim() ? prepareItem({ code }) : null),
    [code],
  );
  const room = picked ?? guess?.room ?? rooms[0]?.id;
  const codeError = dupe ? (
    <>
      This one is <B>already stored</B> in {dupe}
    </>
  ) : tried && !code.trim() ? (
    <>
      Paste some <B>code</B> first: React or plain HTML
    </>
  ) : tried ? (
    codeProblem(code)
  ) : null;

  const submit = () => {
    setTried(true);
    if (!code.trim() || !room || codeProblem(code)) return;
    const { added, duplicates } = addItems([
      { code, name: name.trim() || undefined, room },
    ]);
    if (!added.length) {
      if (duplicates) {
        const twin = findDuplicate(code);
        setDupe(
          allRooms().map.get(twin?.room ?? "")?.name ?? "another warehouse",
        );
      }
      return;
    }
    toast(`${added[0].name} added`, undefined, "ok");
    enterRoom(room, added[0].id);
  };

  return (
    <Page title="Add component">
      <LayoutGroup>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <H sub="Paste the code. The name, tags and shelf are worked out for you.">
            Add a component
          </H>
          <Field error={codeError}>
            <textarea
              autoFocus
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setDupe(null);
              }}
              placeholder="Paste code here"
              spellCheck={false}
              style={{
                ...fieldBox,
                minHeight: 200,
                padding: 18,
                fontSize: 13,
                lineHeight: 1.5,
                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                resize: "vertical",
              }}
            />
          </Field>
          <Field>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={guess?.name ?? "Name (optional)"}
              style={{
                ...fieldBox,
                height: 56,
                padding: "0 20px",
                fontSize: 17,
                fontWeight: 500,
              }}
            />
          </Field>
          <Field>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {rooms.map((r) => {
                const on = r.id === room;
                return (
                  <motion.button
                    key={r.id}
                    type="button"
                    layout
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setPicked(r.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      height: 42,
                      padding: "0 16px",
                      borderRadius: 999,
                      border: "none",
                      background: on ? "#111" : ink.soft,
                      color: on ? "#fff" : "#3a3a3c",
                      fontSize: 14,
                      fontWeight: 600,
                      fontFamily: FONT,
                      cursor: "pointer",
                    }}
                  >
                    <Icon name={r.icon} size={15} strokeWidth={2} />
                    {r.name}
                  </motion.button>
                );
              })}
            </div>
          </Field>
          <div style={{ marginTop: 28 }}>
            <GreenButton type="submit">Continue</GreenButton>
          </div>
        </form>
      </LayoutGroup>
    </Page>
  );
}
