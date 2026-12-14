import { useEffect, useState, useSyncExternalStore } from "react";
import * as db from "./db";
import { deleteMedia, getMedia, isVideoFile, mediaKeys, putMedia, readVideo, videoPoster } from "./media";

// Sounds and motion: things for your apps that aren't screens.
// Motion is mostly a video of an animation you liked, with the link to the post or video where you
// saw it; a link alone is fine too. Sounds are short audio files (taps, swooshes, chimes), each
// with its waveform worked out once, so the list can draw it without opening the file.
// The files live in the same on-device video storage as the video components, under "clip-…" keys.

export type ClipKind = "motion" | "sound";

export interface ClipFile {
  name: string;
  mime: string;
  size: number;
  seconds: number;
  w?: number;
  h?: number;
}

/** The part of the video that's shown, as fractions of the frame (0–1). The file stays whole. */
export interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}
export const isCropped = (c?: Crop | null): c is Crop => !!c && (c.x > 0.002 || c.y > 0.002 || c.w < 0.998 || c.h < 0.998);

export interface Clip {
  id: string;
  kind: ClipKind;
  title: string;
  /** Where you saw it: a post, a video. */
  link?: string;
  file?: ClipFile;
  /** Motion: a still from the video, kept as its own small picture. */
  poster?: boolean;
  /** Motion: shown cropped to this. */
  crop?: Crop;
  /** Sound: its loudness in 48 bars, 0–1. */
  peaks?: number[];
  plays: number;
  createdAt: number;
  updatedAt: number;
}

export const fileKey = (id: string) => `clip-${id}`;
export const posterKey = (id: string) => `clip-${id}-poster`;

let clips: Clip[] = [];
const ls = new Set<() => void>();
const listen = (l: () => void) => {
  ls.add(l);
  return () => void ls.delete(l);
};
const save = () => db.setMeta("clips", clips).catch(() => {});
function set(next: Clip[]) {
  clips = next;
  ls.forEach((l) => l());
  save();
}
export const getClips = () => clips;
export const useAllClips = (): Clip[] => useSyncExternalStore(listen, () => clips);
export const useClip = (id: string | null) => useAllClips().find((c) => c.id === id);

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

export async function loadClips() {
  try {
    const got = await db.getMeta<Clip[]>("clips");
    if (Array.isArray(got)) clips = got.filter((c) => c && c.id && (c.kind === "motion" || c.kind === "sound"));
    ls.forEach((l) => l());
    // files whose clip was deleted in an earlier visit (an Undo can't bring those back now)
    setTimeout(async () => {
      const keep = new Set(clips.flatMap((c) => [fileKey(c.id), posterKey(c.id)]));
      await deleteMedia((await mediaKeys()).filter((k) => k.startsWith("clip-") && !keep.has(k)));
    }, 5000);
  } catch {
    /* none yet */
  }
}

// ---------- links ----------

/** "x.com/someone/status/1" → "https://x.com/someone/status/1"; anything that isn't a web address → null. */
export function cleanLink(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `https://${t}`);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
    return u.href;
  } catch {
    return null;
  }
}
/** The site, as people say it: "youtube.com", "x.com", "dribbble.com". */
export function hostOf(link: string) {
  try {
    return new URL(link).hostname.replace(/^(www|m|mobile)\./, "");
  } catch {
    return link;
  }
}

// ---------- files ----------

export const isAudioFile = (f: File) => /^audio\//.test(f.type) || /\.(mp3|wav|m4a|aac|ogg|oga|flac|caf|aiff?)$/i.test(f.name);
export { isVideoFile };

export const prettyName = (file: string) =>
  file
    .replace(/\.[a-z0-9]+$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());

const MAX_SOUND = 60 * 1024 * 1024;

export interface PickedSound {
  file: File;
  seconds: number;
  peaks?: number[];
}

/** Read a sound: its length and its waveform. Null when this browser can't play it. */
export async function readSound(file: File): Promise<PickedSound | null> {
  if (!isAudioFile(file) || file.size > MAX_SOUND) return null;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    try {
      const buf = await ctx.decodeAudioData(await file.arrayBuffer());
      return { file, seconds: buf.duration, peaks: peaksOf(buf) };
    } finally {
      ctx.close?.();
    }
  } catch {
    // some formats only the <audio> element knows: keep it, with no waveform
    const seconds = await new Promise<number>((res) => {
      const a = new Audio();
      const url = URL.createObjectURL(file);
      a.preload = "metadata";
      a.onloadedmetadata = () => (res(a.duration || 0), URL.revokeObjectURL(url));
      a.onerror = () => (res(-1), URL.revokeObjectURL(url));
      a.src = url;
    });
    return seconds < 0 ? null : { file, seconds };
  }
}

function peaksOf(buf: AudioBuffer, bars = 48) {
  const data = buf.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / bars));
  const out: number[] = [];
  for (let b = 0; b < bars; b++) {
    let max = 0;
    const end = Math.min(data.length, (b + 1) * step);
    for (let i = b * step; i < end; i += 16) max = Math.max(max, Math.abs(data[i]));
    out.push(max);
  }
  const top = Math.max(...out, 0.0001);
  return out.map((v) => Math.round((v / top) * 100) / 100);
}

// ---------- add, change, remove ----------

export type ClipInput = { kind: ClipKind; title: string; link?: string | null; file?: File | null; sound?: PickedSound | null; crop?: Crop | null };

/** Keep a new clip (or give an old one a new file). Returns the clip, or an error to show. */
export async function saveClip(input: ClipInput, editId?: string): Promise<Clip | string> {
  const old = editId ? clips.find((c) => c.id === editId) : undefined;
  const id = old?.id ?? uid();
  const now = Date.now();
  let file = old?.file;
  let poster = old?.poster;
  let peaks = old?.peaks;
  if (input.file) {
    if (input.kind === "motion") {
      const v = await readVideo(input.file);
      if (!v) return "This video can't be played here. Try an MP4.";
      URL.revokeObjectURL(v.url);
      await putMedia(fileKey(id), input.file);
      file = { name: input.file.name, mime: input.file.type || "video/mp4", size: input.file.size, seconds: v.seconds, w: v.w, h: v.h };
      const still = await videoPoster(fileKey(id), v.w || 9, v.h || 16, 480);
      poster = !!still;
      if (still) await putMedia(posterKey(id), still);
    } else {
      const s = input.sound ?? (await readSound(input.file));
      if (!s) return "This sound can't be played here. Try an MP3 or WAV.";
      await putMedia(fileKey(id), input.file);
      file = { name: input.file.name, mime: input.file.type || "audio/mpeg", size: input.file.size, seconds: s.seconds };
      peaks = s.peaks;
    }
  }
  const link = input.link || undefined;
  if (!file && !link) return input.kind === "motion" ? "Add a video or a link." : "Add a sound file or a link.";
  const title = input.title.trim() || (file ? prettyName(file.name) : "") || (link ? hostOf(link) : "") || (input.kind === "motion" ? "Motion" : "Sound");
  // a new video starts uncropped unless a crop came with it
  const crop = input.crop !== undefined ? input.crop ?? undefined : input.file ? undefined : old?.crop;
  const clip: Clip = { id, kind: input.kind, title, link, file, poster, peaks, crop: isCropped(crop) ? crop : undefined, plays: old?.plays ?? 0, createdAt: old?.createdAt ?? now, updatedAt: now };
  set(old ? clips.map((c) => (c.id === id ? clip : c)) : [clip, ...clips]);
  if (old) bump(id);
  return clip;
}

export const setClipCrop = (id: string, crop: Crop | null) =>
  set(clips.map((c) => (c.id === id ? { ...c, crop: isCropped(crop) ? crop : undefined, updatedAt: Date.now() } : c)));

export function deleteClip(id: string) {
  const gone = clips.find((c) => c.id === id);
  set(clips.filter((c) => c.id !== id));
  if (player.id === id) stopSound();
  return gone;
}
export const restoreClip = (c: Clip) => set([c, ...clips.filter((x) => x.id !== c.id)].sort((a, b) => b.createdAt - a.createdAt));
export const markPlayed = (id: string) => set(clips.map((c) => (c.id === id ? { ...c, plays: c.plays + 1 } : c)));

// a new file under the same id: pictures and players that already loaded the old one load again
const versions = new Map<string, number>();
function bump(id: string) {
  versions.set(id, (versions.get(id) ?? 0) + 1);
  ls.forEach((l) => l());
}

/** An address for a clip's file (or its still) while `on`; let go of it after. */
export function useMediaUrl(key: string | null, on = true) {
  const v = useSyncExternalStore(listen, () => versions.get(key?.replace(/^clip-|-poster$/g, "") ?? "") ?? 0);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!key || !on) return;
    let u: string | null = null;
    let live = true;
    getMedia(key).then((b) => {
      if (!b || !live) return;
      u = URL.createObjectURL(b);
      setUrl(u);
    });
    return () => {
      live = false;
      if (u) URL.revokeObjectURL(u);
      setUrl(null);
    };
  }, [key, on, v]);
  return url;
}

/** Save the file itself to the device. */
export async function downloadClip(c: Clip) {
  const blob = c.file ? await getMedia(fileKey(c.id)) : null;
  if (!blob || !c.file) return false;
  const ext = c.file.name.match(/\.([a-z0-9]+)$/i)?.[1] ?? (c.kind === "motion" ? "mp4" : "mp3");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${c.title.replace(/[\\/:*?"<>|]+/g, " ").trim() || c.kind}.${ext}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}

export const timeOf = (s: number) => {
  if (!isFinite(s) || s <= 0) return "0:00";
  if (s < 10) return `${s.toFixed(1)}s`;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

// ---------- one sound plays at a time ----------

let audio: HTMLAudioElement | null = null;
let audioUrl: string | null = null;
let player = { id: null as string | null, playing: false, at: 0 };
const pls = new Set<() => void>();
const tell = (next: Partial<typeof player>) => {
  player = { ...player, ...next };
  pls.forEach((l) => l());
};
export const usePlayer = () =>
  useSyncExternalStore(
    (l) => {
      pls.add(l);
      return () => void pls.delete(l);
    },
    () => player,
  );

let raf = 0;
function tick() {
  if (!audio) return;
  tell({ at: audio.duration ? audio.currentTime / audio.duration : 0 });
  if (!audio.paused) raf = requestAnimationFrame(tick);
}

export function stopSound() {
  cancelAnimationFrame(raf);
  audio?.pause();
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  audio = null;
  audioUrl = null;
  tell({ id: null, playing: false, at: 0 });
}

/** Open a sound in the player (not playing yet). */
async function load(c: Clip) {
  stopSound();
  const blob = await getMedia(fileKey(c.id));
  if (!blob) return null;
  audioUrl = URL.createObjectURL(blob);
  const a = new Audio(audioUrl);
  audio = a;
  a.onplay = () => (tell({ playing: true }), tick());
  a.onpause = () => (tell({ playing: false }), tick());
  a.onended = () => tell({ playing: false, at: 1 });
  a.onseeked = () => tick();
  tell({ id: c.id, playing: false, at: 0 });
  return a;
}

/** Play a sound; the same one again pauses it (or plays it again from the start once it ended). */
export async function toggleSound(c: Clip) {
  if (!c.file) return false;
  if (player.id === c.id && audio) {
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      await audio.play().catch(() => {});
    } else audio.pause();
    return true;
  }
  const a = await load(c);
  if (!a) return false;
  try {
    await a.play();
    markPlayed(c.id);
  } catch {
    stopSound();
    return false;
  }
  return true;
}

/** Jump to a point in a sound (0–1): forward or back. A sound that isn't open starts playing from there. */
export async function seekSound(c: Clip, at: number) {
  if (!c.file) return;
  const to = Math.max(0, Math.min(1, at));
  let a = player.id === c.id ? audio : null;
  const fresh = !a;
  if (!a) a = await load(c);
  if (!a) return;
  const go = () => {
    if (!a || !a.duration) return;
    a.currentTime = Math.min(a.duration - 0.01, to * a.duration);
    tell({ at: to });
  };
  if (a.duration) go();
  else a.addEventListener("loadedmetadata", go, { once: true });
  if (fresh) a.play().then(() => markPlayed(c.id)).catch(() => {});
}

/** Back or forward a few seconds in the sound that's open. */
export function skipSound(seconds: number) {
  if (!audio || !audio.duration) return;
  audio.currentTime = Math.max(0, Math.min(audio.duration - 0.01, audio.currentTime + seconds));
  tell({ at: audio.currentTime / audio.duration });
}
