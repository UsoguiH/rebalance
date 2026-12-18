import { RI } from "./reicon";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useDragControls, useIsPresent } from "framer-motion";
import { addItems, addRoom, allRooms, updateRoom, updateItem, findDuplicate, prepareItem, toast, useStore } from "../lib/store";
import { cleanLink } from "../lib/clips";
import { compileProblem } from "../lib/preview";
import { connected, eachOnItsOwn, genericName, kindOf, prettyLabel, orderFiles, readDrop, readPicked, sizeLabel, splitPaste, type Picked } from "../lib/files";
import { closeAlert, enterRoom, getUi, setUi, showAlert, useUi } from "../lib/ui";
import { ROOM_COLORS } from "../rooms";
import { Icon } from "../components/Icon";
import { FONT, Glyph, OUT, swallowTap, W_UI } from "./kit";
import { MdField } from "./MdField";
import { J } from "./icons";
import { isImage, isLogoRoom, readLogo, readLogos, type PickedLogo } from "../lib/logos";
import { isPictureFile, isVideoFile, readImage, readVideo, type PickedImage, type PickedVideo } from "../lib/media";
import { addImages, addVideos, pictureIsWeb } from "../lib/actions";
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
  // once it starts going away it lets every tap through: the page is usable at once
  const leaving = !useIsPresent();
  useEffect(() => {
    if (leaving) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && (e.stopPropagation(), onClose());
    window.addEventListener("keydown", k, true);
    return () => window.removeEventListener("keydown", k, true);
  }, [onClose, leaving]);
  return (
    <>
      <motion.div
        onPointerDown={leaving ? undefined : () => (swallowTap(), onClose())}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.14 } }}
        style={{ position: "fixed", inset: 0, zIndex: z, background: "rgba(0,0,0,0.32)", pointerEvents: leaving ? "none" : "auto" }}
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
          exit={{ y: "110%", transition: OUT }}
          transition={{ type: "spring", stiffness: 420, damping: 40 }}
          drag="y"
          dragListener={false}
          dragControls={drag}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && onClose()}
          style={{
            pointerEvents: leaving ? "none" : "auto",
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

/** The optional "where you saw it" link: one field, the same on every way to add. */
function useLinkField() {
  const [link, setLink] = useState("");
  const [err, setErr] = useState<string | null>(null);
  /** undefined: no link; false: not a link (the field says so); else the clean link */
  const read = (): string | undefined | false => {
    if (!link.trim()) return undefined;
    const c = cleanLink(link);
    if (!c) setErr("That doesn't look like a link.");
    return c ?? false;
  };
  const field = (
    <>
      {gap}
      <MdField label="Link (optional)" value={link} onChange={(v) => (setLink(v), setErr(null))} error={err} hint="Where you saw it, like a post on X" />
    </>
  );
  return { read, field };
}
const keepLink = (items: { id: string }[], link: string | undefined) => link && items.forEach((i) => updateItem(i.id, { link }));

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
      text={editing ? (viewport === "square" ? "Give it a new name." : "Change its name, or what it keeps.") : "A place to keep one kind of screen together."}
      primary={{ label: editing ? "Save" : "Create warehouse", run: submit }}
      onClose={close}
    >
      <div style={{ height: 22 }} />
      <MdField label="Warehouse name" value={name} onChange={setName} error={nameError} autoFocus={!touch && !editing} />
      {/* the logo warehouse only ever keeps logos: there is nothing to choose */}
      {viewport !== "square" && (
        <>
          <Label>What will you keep in it?</Label>
          <div style={{ display: "grid", gap: 8 }}>
            <Choice on={viewport === "mobile"} icon={<Glyph name="phone" size={22} />} label="Phone screens" onClick={() => setViewport("mobile")} />
            <Choice on={viewport === "desktop"} icon={<Glyph name="monitor" size={22} />} label="Website pieces" onClick={() => setViewport("desktop")} />
          </div>
        </>
      )}
    </BottomSheet>
  );
}

// ---------- add a component ----------
// One sheet for every way code arrives: typed or pasted (one file, or many in Markdown blocks or
// under "// path" lines), chosen files, a folder, a .zip, or files dropped on it.
/** Where a video most likely belongs, from its file name; else the warehouse you're in, else Onboarding. */
function guessVideoRoom(file: string, preset: string | undefined, ids: string[]) {
  const n = file.toLowerCase();
  const hit = /splash|launch|intro|logo/.test(n) ? "splash" : /login|log-in|sign|auth|register|password/.test(n) ? "auth" : /onboard|welcome|walkthrough|tour/.test(n) ? "onboarding" : /paywall|subscri|premium|pro\b/.test(n) ? "paywall" : null;
  if (hit && ids.includes(hit)) return hit;
  if (preset && ids.includes(preset) && !isLogoRoom(preset)) return preset;
  return ids.includes("onboarding") ? "onboarding" : ids[0];
}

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
  const src = useLinkField();
  const [tried, setTried] = useState(false);
  const [dupe, setDupe] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const box = useRef<HTMLTextAreaElement | null>(null);
  const [editing, setEditing] = useState(false); // the Code tile was opened
  const pickFiles = useRef<HTMLInputElement>(null);
  const pickFolder = useRef<HTMLInputElement>(null);
  const pickVideo = useRef<HTMLInputElement>(null);
  const [video, setVideo] = useState<PickedVideo | null>(null);
  const [videoRoom, setVideoRoom] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => () => void (video && URL.revokeObjectURL(video.url)), [video]);
  const [pics, setPics] = useState<PickedImage[]>([]);
  const [picWeb, setPicWeb] = useState(false); // Mobile or Web: which tab of the library it shows under
  useEffect(() => () => pics.forEach((p) => URL.revokeObjectURL(p.url)), [pics]);
  /** Pictures arrived: each is kept as the screen it shows (a screenshot). */
  const takePictures = async (list: File[]) => {
    const got = (await Promise.all(list.map(readImage))).filter((x): x is PickedImage => !!x);
    if (!got.length) return oops("Can't show that picture", "Try a PNG, JPG or WebP.");
    if (got.length < list.length) toast(`Skipped ${list.length - got.length} file${list.length - got.length === 1 ? "" : "s"}`, "Only pictures this browser can show are kept.", "warn");
    setDupe(null);
    setPics(got);
    setPicWeb(got.every((g) => pictureIsWeb(g.w, g.h)));
    setVideoRoom(guessVideoRoom(got[0].file.name, preset, rooms.map((r) => r.id)));
  };
  /** Files chosen or dropped: pictures, a video, or code. */
  const takeAny = (list: File[], code: () => void) => {
    const vid = list.find(isVideoFile);
    if (vid) return void takeVideo(vid);
    const images = list.filter(isPictureFile);
    if (images.length) {
      if (images.length < list.length) toast("Pictures first", "Add the code files on their own.", "warn");
      return void takePictures(images);
    }
    code();
  };
  /** A video arrived: keep it as the screen it shows (onboarding, splash, login…). */
  const takeVideo = async (file: File) => {
    const v = await readVideo(file);
    if (!v) return oops("Can't play that video", file.size > 300 * 1024 * 1024 ? "It's over 300 MB. Try a shorter clip." : "Try an .mp4, .mov or .webm this browser can play.");
    setDupe(null);
    setVideo(v);
    setVideoRoom(guessVideoRoom(file.name, preset, rooms.map((r) => r.id)));
  };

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
      setEditing(true);
      setTimeout(() => box.current?.focus(), 250);
      oops("Paste it by hand", "Press and hold the Code box, then choose Paste.");
    }
  };

  const submitVideo = async () => {
    if (!video || !videoRoom || busy) return;
    const link = src.read();
    if (link === false) return;
    setBusy(true);
    try {
      const { added } = await addVideos([video], videoRoom, [name]);
      if (!added.length) return;
      keepLink(added, link);
      toast(`${added[0].name} added`, "Video", "ok");
      enterRoom(videoRoom, added[0].id);
    } catch {
      oops("Couldn't keep that video", "The device may be out of space.");
    } finally {
      setBusy(false);
    }
  };

  const submitPictures = async () => {
    if (!pics.length || !videoRoom || busy) return;
    const link = src.read();
    if (link === false) return;
    setBusy(true);
    try {
      const { added } = await addImages(pics, videoRoom, pics.length === 1 ? [name] : [], picWeb);
      if (!added.length) return;
      keepLink(added, link);
      toast(added.length === 1 ? `${added[0].name} added` : `${added.length} pictures added`, added.length === 1 ? "Picture" : undefined, "ok");
      enterRoom(videoRoom, added.length === 1 ? added[0].id : undefined);
    } catch {
      oops("Couldn't keep that picture", "The device may be out of space.");
    } finally {
      setBusy(false);
    }
  };

  const submit = () => {
    if (pics.length) return void submitPictures();
    if (video) return void submitVideo();
    setTried(true);
    if (empty || !room) return;
    const link = src.read();
    if (link === false) return;
    if (separate) {
      const { added, duplicates } = addItems(scripts.map((f) => ({ files: f, room, link })));
      if (!added.length) return setDupe(duplicates ? "this library" : null);
      toast(`${added.length} components added`, duplicates ? `${duplicates} were already saved` : undefined, "ok");
      return enterRoom(room);
    }
    if (codeProblem(current)) return;
    const { added, duplicates } = addItems([{ files: current, kind: kindOf(current), name: name.trim() || autoName, room, link }]);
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

  if (pics.length)
    return (
      <BottomSheet
        icon={<Badge><Glyph name="image" size={30} stroke={2.1} /></Badge>}
        title={pics.length === 1 ? "Add a picture" : `Add ${pics.length} pictures`}
        text={pics.length === 1 ? "Kept as the screen it shows. A long screenshot scrolls when you open it." : "Each one is kept as its own screen."}
        primary={{ label: busy ? "Adding…" : `Add to ${rooms.find((r) => r.id === videoRoom)?.name ?? "warehouse"}`, run: submit }}
        onClose={close}
      >
        <div style={{ marginTop: 22, display: "flex", gap: 10, overflowX: "auto", justifyContent: pics.length === 1 ? "center" : "flex-start", paddingBottom: 4 }}>
          {pics.map((p, i) => (
            <div key={p.url} style={{ position: "relative", flex: "none" }}>
              <img src={p.url} alt="" style={{ display: "block", height: pics.length === 1 ? 260 : 170, maxWidth: pics.length === 1 ? "100%" : 220, aspectRatio: `${p.w} / ${Math.min(p.h, p.w * 2.2)}`, objectFit: "cover", objectPosition: "top", borderRadius: 18, background: "#000" }} />
              {pics.length > 1 && (
                <button type="button" aria-label="Remove picture" onClick={() => setPics(pics.filter((_, j) => j !== i))} style={{ position: "absolute", top: 6, right: 6, width: 28, height: 28, borderRadius: 999, border: "none", background: "rgba(0,0,0,0.55)", color: "#fff", display: "grid", placeItems: "center", cursor: "pointer" }}>
                  <Glyph name="close" size={14} stroke={2.6} />
                </button>
              )}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 8, textAlign: "center", fontSize: 14, color: C.sub }}>
          {pics.length === 1 ? `${pics[0].w}×${pics[0].h} · ${pics[0].file.size > 1e6 ? `${(pics[0].file.size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(pics[0].file.size / 1e3))} KB`}` : `${pics.length} pictures`}
          {" · "}
          <button type="button" onClick={() => setPics([])} style={{ border: "none", background: "none", padding: 0, color: C.text, font: "inherit", textDecoration: "underline", cursor: "pointer" }}>
            Change
          </button>
        </div>
        <Label>Which warehouse?</Label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {rooms
            .filter((r) => r.viewport !== "square")
            .map((r) => (
              <motion.button
                key={r.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setVideoRoom(r.id)}
                aria-pressed={r.id === videoRoom}
                style={{ height: 40, padding: "0 14px", borderRadius: 999, border: "none", background: r.id === videoRoom ? "var(--inv)" : C.field, color: r.id === videoRoom ? "var(--on-inv)" : C.text, fontSize: 15, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer" }}
              >
                {r.name}
              </motion.button>
            ))}
        </div>
        <Label>Shows under</Label>
        <div style={{ display: "flex", gap: 8 }}>
          {[false, true].map((web) => (
            <motion.button
              key={String(web)}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setPicWeb(web)}
              aria-pressed={picWeb === web}
              style={{ height: 40, padding: "0 16px", borderRadius: 999, border: "none", background: picWeb === web ? "var(--inv)" : C.field, color: picWeb === web ? "var(--on-inv)" : C.text, fontSize: 15, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer" }}
            >
              {web ? "Web" : "Mobile"}
            </motion.button>
          ))}
        </div>
        {pics.length === 1 && (
          <>
            {gap}
            <MdField label="Name" value={name} onChange={setName} hint={`Leave empty to use “${pics[0].name}”`} />
          </>
        )}
        {src.field}
      </BottomSheet>
    );

  if (video)
    return (
      <BottomSheet
        icon={<Badge><Glyph name="video" size={30} stroke={2.1} /></Badge>}
        title="Add a video"
        text="Kept as the screen it shows. It plays on the card and when you open it."
        primary={{ label: busy ? "Adding…" : `Add to ${rooms.find((r) => r.id === videoRoom)?.name ?? "warehouse"}`, run: submit }}
        onClose={close}
      >
        <div style={{ marginTop: 22, display: "flex", justifyContent: "center" }}>
          <video
            src={video.url}
            muted
            loop
            autoPlay
            playsInline
            style={{ display: "block", maxWidth: "100%", maxHeight: 260, borderRadius: 18, background: "#000", aspectRatio: video.w && video.h ? `${video.w} / ${video.h}` : undefined }}
          />
        </div>
        <div style={{ marginTop: 8, textAlign: "center", fontSize: 14, color: C.sub }}>
          {video.w}×{video.h} · {video.seconds >= 1 ? `${Math.round(video.seconds)}s` : "short"} · {video.file.size > 1e6 ? `${(video.file.size / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(video.file.size / 1e3))} KB`}
          {" · "}
          <button type="button" onClick={() => setVideo(null)} style={{ border: "none", background: "none", padding: 0, color: C.text, font: "inherit", textDecoration: "underline", cursor: "pointer" }}>
            Change
          </button>
        </div>
        <Label>Which warehouse?</Label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {rooms
            .filter((r) => r.viewport !== "square")
            .map((r) => (
              <motion.button
                key={r.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setVideoRoom(r.id)}
                aria-pressed={r.id === videoRoom}
                style={{ height: 40, padding: "0 14px", borderRadius: 999, border: "none", background: r.id === videoRoom ? "var(--inv)" : C.field, color: r.id === videoRoom ? "var(--on-inv)" : C.text, fontSize: 15, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer" }}
              >
                {r.name}
              </motion.button>
            ))}
        </div>
        {gap}
        <MdField label="Name" value={name} onChange={setName} hint={`Leave empty to use “${video.name}”`} />
        {src.field}
      </BottomSheet>
    );

  return (
    <BottomSheet
      title="Add a component"
      text={multi ? "We keep the files together and run them as one." : "Code, files, or a video of the screen."}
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
          const dt = e.dataTransfer;
          takeAny([...dt.files], () => readDrop(dt).then(takeFiles, () => oops("Couldn't read that", "Try choosing the files instead.")));
        }}
        style={{ position: "relative", marginTop: 18, borderRadius: 18, outline: over ? `2px dashed ${C.green}` : "none", outlineOffset: 4 }}
      >
        {multi ? (
          <FileList files={files} error={codeError} onRemove={removeFile} onMain={makeMain} onClear={() => (setFiles([]), setCode(""), setPath(""))} />
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            {editing || code ? (
              <motion.div key="editor" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.16 }}>
                <CodeEditor
                  value={code}
                  file={path}
                  kind={code.trim() ? (kindOf(current) ?? null) : null}
                  onChange={(v) => {
                    // a paste that holds several files turns into the file list at once
                    if (v.length - code.length > 40 && splitPaste(v).length > 1) takeText(v);
                    else {
                      setCode(v);
                      setDupe(null);
                    }
                  }}
                  onPaste={paste}
                  onClose={() => (setCode(""), setPath(""), setDupe(null), setTried(false), setEditing(false))}
                  error={codeError}
                  autoFocus={!presetCode && !code}
                  inputRef={box}
                />
              </motion.div>
            ) : (
              <motion.div key="tiles" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <AddTile ri="code-square" glyph="code" label="Code" sub="Type or paste it" onClick={() => setEditing(true)} />
                  <AddTile ri="clipboard" glyph="paste" label="Paste" sub="From the clipboard" onClick={paste} />
                  <AddTile ri="folder" glyph="file" label="Files" sub="Code, a .zip or pictures" onClick={() => pickFiles.current?.click()} />
                  <AddTile ri="video-lib" glyph="video" label="Video" sub="A recording of a screen" onClick={() => pickVideo.current?.click()} />
                </div>
                {canPickFolder && (
                  <button type="button" onClick={() => pickFolder.current?.click()} style={{ display: "flex", alignItems: "center", gap: 6, margin: "12px auto 0", border: "none", background: "none", color: C.sub, fontSize: 14, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer" }}>
                    <Glyph name="folder" size={16} stroke={2.1} /> Or choose a folder
                  </button>
                )}
                {codeError && <div style={{ marginTop: 10, color: C.red, fontSize: 14, textAlign: "center" }}>{codeError}</div>}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>

      <input
        ref={pickFiles}
        type="file"
        multiple
        hidden
        accept=".tsx,.ts,.jsx,.js,.mjs,.css,.html,.htm,.json,.svg,.zip,.mp4,.mov,.m4v,.webm,.png,.jpg,.jpeg,.webp,.gif,.avif,.heic,text/*,image/*,application/zip,video/*"
        onChange={(e) => {
          const list = [...(e.target.files ?? [])];
          e.target.value = "";
          if (list.length) takeAny(list, () => readPicked(list).then(takeFiles, () => oops("Couldn't read that", "Try another file.")));
        }}
      />
      <input
        ref={pickVideo}
        type="file"
        hidden
        accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.m4v,.webm"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) takeVideo(f);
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
      {!separate && (multi || editing || !!code) && (
        <>
          {gap}
          <MdField label="Name" value={name} onChange={setName} hint={autoName ? `Leave empty to use “${autoName}”` : "You can leave this empty"} />
        </>
      )}
      {(multi || editing || !!code) && src.field}
    </BottomSheet>
  );
}

/** One of the four ways to add: a big tile with its picture, name and a short line. */
function AddTile({ ri, glyph, label, sub, onClick }: { ri?: string; glyph: string; label: string; sub: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 600, damping: 30 }}
      style={{ height: 104, borderRadius: 22, border: "none", background: C.field, color: C.text, fontFamily: FONT, cursor: "pointer", padding: "14px 16px", display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "space-between", textAlign: "left" }}
    >
      {ri ? <RI name={ri} size={24} /> : <Glyph name={glyph} size={26} stroke={2} />}
      <span style={{ display: "block", minWidth: 0, width: "100%" }}>
        <span style={{ display: "block", fontSize: 17, fontWeight: W_UI }}>{label}</span>
        <span style={{ display: "block", fontSize: 13, color: C.sub, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sub}</span>
      </span>
    </motion.button>
  );
}

/** The Code tile opened: a small editor with line numbers, the kind of code it found, and its size. */
function CodeEditor({
  value,
  file,
  kind,
  onChange,
  onPaste,
  onClose,
  error,
  autoFocus,
  inputRef,
}: {
  value: string;
  file: string;
  kind: "react" | "html" | null;
  onChange: (v: string) => void;
  onPaste: () => void;
  onClose: () => void;
  error: string | null;
  autoFocus?: boolean;
  inputRef: { current: HTMLTextAreaElement | null };
}) {
  const gutter = useRef<HTMLDivElement>(null);
  const lines = Math.max(1, value.split("\n").length);
  const LH = 21;
  useEffect(() => {
    if (autoFocus) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 220);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const chip = { height: 30, padding: "0 11px", borderRadius: 999, border: "none", background: C.field, color: C.text, fontSize: 13, fontWeight: W_UI, fontFamily: FONT, display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" } as const;
  return (
    <div>
      <div style={{ borderRadius: 20, background: "var(--editor)", overflow: "hidden", boxShadow: error ? `inset 0 0 0 1.5px ${C.red}` : "inset 0 0 0 1px var(--line)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 10px 8px 14px" }}>
          <Glyph name="code" size={17} stroke={2.2} style={{ color: C.sub }} />
          <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: W_UI, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {file ? file.split("/").pop() : kind === "html" ? "HTML" : kind === "react" ? "React" : "Code"}
          </span>
          {!value && (
            <button type="button" onClick={onPaste} style={chip}>
              <Glyph name="paste" size={14} stroke={2.2} /> Paste
            </button>
          )}
          {value && <span style={{ fontSize: 12, color: C.sub, fontVariantNumeric: "tabular-nums" }}>{lines} lines</span>}
          <button type="button" aria-label="Close the code" onClick={onClose} style={{ ...chip, width: 30, padding: 0, justifyContent: "center" }}>
            <Glyph name="close" size={14} stroke={2.4} />
          </button>
        </div>
        <div style={{ position: "relative", display: "flex", height: "clamp(116px, calc(88dvh - 405px), 232px)" }}>
          <div ref={gutter} aria-hidden style={{ width: 40, flex: "none", overflow: "hidden", padding: "6px 0 12px", textAlign: "right", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: 12.5, lineHeight: `${LH}px`, color: "var(--faint)", userSelect: "none", fontVariantNumeric: "tabular-nums" }}>
            {Array.from({ length: lines }, (_, i) => (
              <div key={i} style={{ paddingRight: 10 }}>{i + 1}</div>
            ))}
          </div>
          <textarea
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={(e) => gutter.current && (gutter.current.scrollTop = e.currentTarget.scrollTop)}
            placeholder={"Paste or type your component here…"}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="Code"
            wrap="off"
            style={{ flex: 1, minWidth: 0, resize: "none", border: "none", outline: "none", background: "transparent", color: C.text, caretColor: C.green, padding: "6px 14px 12px 4px", fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: 13.5, lineHeight: `${LH}px`, whiteSpace: "pre", overflow: "auto", tabSize: 2 }}
          />
        </div>
      </div>
      {error && <div style={{ marginTop: 8, padding: "0 6px", color: C.red, fontSize: 14 }}>{error}</div>}
    </div>
  );
}

/** Logos are pictures, not code: choose images (or paste or drop them) and each one becomes a logo. */
function LogoSheet({ room, code: presetCode }: { room: string; code?: string }) {
  const roomName = allRooms().map.get(room)?.name ?? "Logos";
  const [logos, setLogos] = useState<PickedLogo[]>([]);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const [name, setName] = useState(""); // one logo: its name; empty keeps the file's name
  const src = useLinkField();
  const pick = useRef<HTMLInputElement>(null);

  const take = async (files: (File | Blob)[]) => {
    setBusy(true);
    try {
      const { logos: got, skipped } = await readLogos(files);
      if (got.length) setLogos((l) => [...l, ...got]);
      if (skipped) toast(`Skipped ${skipped} file${skipped === 1 ? "" : "s"}`, "Only pictures can be logos: PNG, JPG, SVG or WebP.", "warn");
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    // SVG text pasted on the page arrives here as text
    if (presetCode && /<svg[\s>]/i.test(presetCode)) readLogo(new Blob([presetCode], { type: "image/svg+xml" }), "Pasted logo.svg").then((l) => l && setLogos([l]));
  }, [presetCode]);
  // a picture pasted while the sheet is open is added to the list
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input,textarea")) return;
      const files = [...(e.clipboardData?.files ?? [])].filter(isImage);
      if (files.length) {
        e.preventDefault();
        e.stopImmediatePropagation();
        take(files);
      }
    };
    window.addEventListener("paste", onPaste, true);
    return () => window.removeEventListener("paste", onPaste, true);
  }, []);

  const submit = () => {
    setTried(true);
    if (!logos.length) return;
    const link = src.read();
    if (link === false) return;
    const { added, duplicates } = addItems(logos.map((l) => ({ link, files: l.files, kind: "html" as const, name: (logos.length === 1 && name.trim() ? name : l.name).trim() || "Logo", room, viewport: "square" as const, layout: "center" as const, tags: [l.format] })));
    if (!added.length) return oops("Already saved", logos.length > 1 ? "These logos are already in your atlas." : "This logo is already in your atlas.");
    toast(added.length === 1 ? `${added[0].name} added` : `${added.length} logos added`, duplicates ? `${duplicates} were already saved` : undefined, "ok");
    enterRoom(room, added.length === 1 ? added[0].id : undefined);
  };

  const tile = 76;
  return (
    <BottomSheet
      icon={<Badge><Glyph name="logo" size={30} stroke={2.2} /></Badge>}
      title="Add logos"
      text="Choose pictures of your logos. PNG, JPG, SVG or WebP."
      primary={{ label: logos.length > 1 ? `Add ${logos.length} logos` : `Add to ${roomName}`, run: submit }}
      onClose={close}
    >
      <div
        onDragOver={(e) => {
          if (![...e.dataTransfer.types].includes("Files")) return;
          e.preventDefault();
          e.stopPropagation();
          setOver(true);
        }}
        onDragLeave={(e) => e.currentTarget === e.target && setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOver(false);
          take([...e.dataTransfer.files]);
        }}
        style={{ marginTop: 22 }}
      >
        {logos.length === 0 ? (
          <motion.button
            type="button"
            onClick={() => pick.current?.click()}
            whileTap={{ scale: 0.98 }}
            style={{ width: "100%", height: 168, borderRadius: 20, border: "none", background: C.field, color: C.text, fontFamily: FONT, cursor: "pointer", display: "grid", placeItems: "center", alignContent: "center", gap: 10, outline: over ? `2px dashed ${C.green}` : tried ? `2px solid ${C.red}` : "none", outlineOffset: over ? 4 : 0 }}
          >
            <span style={{ width: 52, height: 52, borderRadius: 16, background: C.sheet, display: "grid", placeItems: "center" }}>
              <J name="upload" size={26} />
            </span>
            <span style={{ fontSize: 17, fontWeight: W_UI }}>{busy ? "Reading…" : "Choose logos"}</span>
            <span style={{ fontSize: 13.5, color: C.sub }}>{touch ? "From your photos or files" : "Or drop them here"}</span>
          </motion.button>
        ) : (
          <div style={{ borderRadius: 20, background: C.field, padding: 10, outline: over ? `2px dashed ${C.green}` : "none", outlineOffset: 4 }}>
            <div style={{ maxHeight: 300, overflowY: "auto", overflowX: "hidden", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 6 }}>
              {logos.map((l, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: 6, borderRadius: 14, background: C.sheet }}>
                  <span style={{ width: tile, height: tile, flex: "none", borderRadius: 12, background: "repeating-conic-gradient(var(--raised) 0 25%, transparent 0 50%) 0 0/14px 14px", display: "grid", placeItems: "center", overflow: "hidden" }}>
                    <img src={l.thumb} alt="" style={{ maxWidth: "82%", maxHeight: "82%", objectFit: "contain" }} />
                  </span>
                  {logos.length === 1 ? (
                    <span style={{ flex: 1, minWidth: 0, fontSize: 15, color: C.sub }}>{l.format.toUpperCase()} logo</span>
                  ) : (
                  <input
                    value={l.name}
                    size={1}
                    aria-label="Logo name"
                    onChange={(e) => setLogos((all) => all.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                    style={{ flex: 1, minWidth: 0, height: 44, border: "none", borderRadius: 12, background: C.field, color: C.text, padding: "0 12px", fontSize: 16, fontFamily: FONT, outline: "none" }}
                  />
                  )}
                  <button type="button" aria-label={`Remove ${l.name}`} onClick={() => setLogos((all) => all.filter((_, j) => j !== i))} style={{ flex: "none", width: 40, height: 40, borderRadius: 12, border: "none", background: "transparent", color: C.sub, cursor: "pointer", display: "grid", placeItems: "center" }}>
                    <Glyph name="close" size={16} stroke={2.4} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        {tried && !logos.length && <div style={{ margin: "6px 14px 0", fontSize: 13.5, color: C.red }}>Choose a logo first, then press Add.</div>}
      </div>
      {logos.length > 0 && (
        <motion.button type="button" onClick={() => pick.current?.click()} whileTap={{ scale: 0.97 }} style={{ width: "100%", marginTop: 10, height: 52, borderRadius: 16, border: "none", background: C.field, color: C.text, fontSize: 16, fontWeight: W_UI, fontFamily: FONT, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <Glyph name="plus" size={19} stroke={2.1} /> Add more
        </motion.button>
      )}
      {logos.length < 2 && (
        <>
          {gap}
          <MdField label="Name" value={name} onChange={setName} hint={logos[0] ? `Leave empty to use “${logos[0].name}”` : "You can leave this empty"} />
        </>
      )}
      {logos.length > 0 && src.field}
      <input
        ref={pick}
        type="file"
        multiple
        hidden
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif,image/avif,.svg,.png,.jpg,.jpeg,.webp"
        onChange={(e) => {
          const list = [...(e.target.files ?? [])];
          e.target.value = "";
          if (list.length) take(list);
        }}
      />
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
        {sheet?.kind === "add" && (isLogoRoom(sheet.room) ? <LogoSheet key="logo" room={sheet.room!} code={sheet.code} /> : <AddSheet key="add" room={sheet.room} code={sheet.code} />)}
      </AnimatePresence>
      <AlertSheet />
    </>
  );
}
