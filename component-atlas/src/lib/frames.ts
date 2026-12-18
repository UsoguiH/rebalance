// What Claude is given to look at. Claude reads pictures, not videos, so a video becomes one sheet
// of numbered frames with their times; a picture goes as it is (cropped when it's shown cropped).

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

export type FrameSheet = { file: File; times: number[]; cols: number; seconds: number; w: number; h: number; step: number };

/** A video as one picture: up to 20 frames in reading order, each labelled with its number and time. */
export async function frameSheet(blob: Blob, name: string, crop?: Box | null): Promise<FrameSheet> {
  const url = URL.createObjectURL(blob);
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  v.src = url;
  try {
    await new Promise<void>((res, rej) => {
      v.onloadeddata = () => res();
      v.onerror = () => rej(new Error("This video can't be read here."));
      setTimeout(() => rej(new Error("The video took too long to open.")), 15000);
    });
    const seconds = isFinite(v.duration) && v.duration > 0 ? v.duration : 1;
    const n = Math.max(8, Math.min(20, Math.ceil(seconds / 0.25)));
    const times = Array.from({ length: n }, (_, i) => Math.min(Math.max(0, seconds - 0.04), (i * seconds) / (n - 1)));
    const c = crop ?? { x: 0, y: 0, w: 1, h: 1 };
    const VW = v.videoWidth, VH = v.videoHeight;
    const sx = c.x * VW, sy = c.y * VH, sw = c.w * VW, sh = c.h * VH;
    const tall = sh >= sw;
    const cols = tall ? 4 : 3;
    const fw = tall ? 340 : 480;
    const fh = Math.round((fw * sh) / sw);
    const gap = 12, label = 34;
    const rows = Math.ceil(n / cols);
    const cv = document.createElement("canvas");
    cv.width = cols * fw + (cols + 1) * gap;
    cv.height = rows * (fh + label) + (rows + 1) * gap;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#111";
    g.fillRect(0, 0, cv.width, cv.height);
    g.font = "600 20px system-ui, sans-serif";
    g.textBaseline = "middle";
    for (let i = 0; i < n; i++) {
      await new Promise<void>((res) => {
        const done = () => (v.removeEventListener("seeked", done), res());
        v.addEventListener("seeked", done);
        setTimeout(done, 3000);
        v.currentTime = times[i];
      });
      const col = i % cols, row = Math.floor(i / cols);
      const x = gap + col * (fw + gap), y = gap + row * (fh + label + gap);
      g.drawImage(v, sx, sy, sw, sh, x, y, fw, fh);
      g.fillStyle = "#fff";
      g.fillText(`${i + 1}  ·  ${times[i].toFixed(2)}s`, x + 4, y + fh + label / 2);
    }
    const out = await canvasBlob(cv, "image/jpeg", 0.9);
    return { file: new File([out], `${safeName(name)}-frames.jpg`, { type: "image/jpeg" }), times, cols, seconds, w: Math.round(sw), h: Math.round(sh), step: seconds / (n - 1) };
  } finally {
    v.removeAttribute("src");
    v.load();
    URL.revokeObjectURL(url);
  }
}
