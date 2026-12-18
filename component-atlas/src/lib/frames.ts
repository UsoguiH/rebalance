// What Claude is given to look at: a picture as it is (cropped when it's shown cropped), and a video
// as the file itself, since Claude Code and Codex can take it apart frame by frame with ffmpeg.

type Box = { x: number; y: number; w: number; h: number }; // fractions of the source

const canvasBlob = (c: HTMLCanvasElement, type = "image/jpeg", q = 0.9) =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("no picture"))), type, q));

const safeName = (s: string) => s.replace(/[^\p{L}\p{N} _-]+/gu, "").trim().replace(/\s+/g, "-").slice(0, 60) || "screen";

/** The picture Claude gets: the shown crop of it, and never too big for a chat (≈ 5 MB, 8000 px). */
export async function stillFile(blob: Blob, name: string, crop?: Box | null): Promise<{ file: File; w: number; h: number }> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const W = img.naturalWidth, H = img.naturalHeight;
    const c = crop ?? { x: 0, y: 0, w: 1, h: 1 };
    const sw = Math.round(c.w * W), sh = Math.round(c.h * H);
    const plain = !crop && blob.size < 4.5e6 && Math.max(W, H) <= 7800;
    if (plain) {
      const ext = (blob.type.split("/")[1] || "png").replace("jpeg", "jpg");
      return { file: new File([blob], `${safeName(name)}.${ext}`, { type: blob.type || "image/png" }), w: W, h: H };
    }
    const k = Math.min(1, 7800 / Math.max(sw, sh));
    const cv = document.createElement("canvas");
    cv.width = Math.round(sw * k);
    cv.height = Math.round(sh * k);
    cv.getContext("2d")!.drawImage(img, Math.round(c.x * W), Math.round(c.y * H), sw, sh, 0, 0, cv.width, cv.height);
    let out = await canvasBlob(cv, "image/png");
    if (out.size > 4.5e6) out = await canvasBlob(cv, "image/jpeg", 0.9);
    const ext = out.type === "image/png" ? "png" : "jpg";
    return { file: new File([out], `${safeName(name)}.${ext}`, { type: out.type }), w: sw, h: sh };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export type VideoRef = { file: File; w: number; h: number; seconds: number; full: { w: number; h: number }; crop: { x: number; y: number; w: number; h: number } | null };

/** A video goes as it is (Claude Code and Codex take it apart with ffmpeg); the crop, in pixels, goes in the prompt. */
export async function videoFile(blob: Blob, name: string, crop?: Box | null): Promise<VideoRef> {
  const url = URL.createObjectURL(blob);
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "metadata";
  v.src = url;
  try {
    await new Promise<void>((res, rej) => {
      v.onloadedmetadata = () => res();
      v.onerror = () => rej(new Error("This video can't be read here."));
      setTimeout(() => rej(new Error("The video took too long to open.")), 15000);
    });
    const VW = v.videoWidth, VH = v.videoHeight;
    const seconds = isFinite(v.duration) && v.duration > 0 ? v.duration : 0;
    const px = crop && { x: Math.round(crop.x * VW), y: Math.round(crop.y * VH), w: Math.round(crop.w * VW), h: Math.round(crop.h * VH) };
    // even sizes: what ffmpeg's crop and most encoders want
    if (px) (px.w -= px.w % 2), (px.h -= px.h % 2);
    const type = blob.type || "video/mp4";
    const ext = /webm/.test(type) ? "webm" : /quicktime/.test(type) ? "mov" : "mp4";
    return { file: new File([blob], `${safeName(name)}.${ext}`, { type }), w: px?.w ?? VW, h: px?.h ?? VH, seconds, full: { w: VW, h: VH }, crop: px || null };
  } finally {
    v.removeAttribute("src");
    v.load();
    URL.revokeObjectURL(url);
  }
}
