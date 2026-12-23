import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, type Texture } from 'three';

export interface SignRect { u: number; v: number; w: number; h: number; mw: number; mh: number }
interface SignDef { text: string; sub?: string; w: number; h: number; fg: string; bg: string | null; vertical?: boolean; rule?: boolean; face?: 'wide' | 'thin' }

const BONE = '#e6d8b8', OCHRE = '#d0a052';
/** Every painted sign in the street. Sizes in metres. */
const DEFS = {
  venn: { text: 'VENN & DAUGHTER', w: 3.6, h: 0.52, fg: BONE, bg: '#2f5b50', rule: true },
  vennSub: { text: 'SALVAGE CLEANED, MENDED & SOLD', w: 2.9, h: 0.2, fg: '#d9c79f', bg: '#24463e', face: 'thin' },
  vennHang: { text: 'V&D', sub: 'EST. ON THE EBB', w: 0.72, h: 0.6, fg: OCHRE, bg: '#24423b', rule: true },
  knot: { text: 'KNOTWRIGHT', sub: 'ROPES · SPLICES · RIGGING', w: 2.5, h: 0.56, fg: OCHRE, bg: '#3a2a20', rule: true },
  netloft: { text: 'THE NET LOFT', w: 4.4, h: 0.85, fg: '#d8c49c', bg: null },
  eel: { text: 'EEL PIES', w: 1.15, h: 0.46, fg: '#ead9b4', bg: '#8d3a28', rule: true },
  glass: { text: 'LANTERN GLASS', w: 0.42, h: 2.1, fg: BONE, bg: '#7f3324', vertical: true },
  tide: { text: 'TIDE TABLES', sub: 'CORRECTED DAILY', w: 1.4, h: 0.52, fg: '#2a211a', bg: '#c4a874' },
  oilskin: { text: 'OILSKINS', w: 1.35, h: 0.4, fg: '#e4cf9b', bg: '#5b4a2a', rule: true },
  rooms: { text: 'ROOMS', w: 0.4, h: 1.25, fg: '#e8dabc', bg: '#35564f', vertical: true },
  bells: { text: 'ORRIN BELLFOUNDER', w: 2.7, h: 0.42, fg: '#dcb768', bg: '#2d2420', face: 'thin' },
  salt: { text: 'SALT & SMOKE', w: 1.9, h: 0.44, fg: '#efe2c4', bg: '#6d2f22', rule: true },
  wick: { text: 'WICKS TRIMMED', w: 1.3, h: 0.34, fg: '#33261b', bg: '#b9955a', face: 'thin' },
  cooper: { text: 'COOPER', w: 0.42, h: 1.3, fg: '#dcc489', bg: '#40302a', vertical: true },
  ebb: { text: 'EBB 7.10', sub: 'BACK BY THE THIRD BELL', w: 0.5, h: 0.62, fg: '#ddd3bd', bg: '#29322f' },
  stair: { text: 'BASIN STAIR', w: 1.2, h: 0.28, fg: BONE, bg: '#46605c', face: 'thin' },
  baths: { text: 'OLD BATHS', sub: 'SHUT SINCE THE HIGH TIDE', w: 1.42, h: 0.5, fg: '#dfe0cb', bg: '#28504d', rule: true },
  gauge: { text: 'HIGH WATER', w: 1.0, h: 0.24, fg: '#8d3a28', bg: null, face: 'thin' },
  sailmaker: { text: 'SAILS CUT & PATCHED', w: 3.1, h: 0.5, fg: '#d9c69c', bg: null },
} satisfies Record<string, SignDef>;
export type SignName = keyof typeof DEFS;
export const SIGNS = {} as Record<SignName, SignRect>;

const S = 2048, PPM = 290;

/** Must run after the web fonts are ready, and before any geometry that uses a sign. */
export function buildSignAtlas(anisotropy: number): Texture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d')!;
  g.textBaseline = 'middle';
  g.textAlign = 'center';
  let x = 4, y = 4, rowH = 0;
  const entries = Object.entries(DEFS) as [SignName, SignDef][];
  entries.sort((a, b) => b[1].h - a[1].h);
  for (const [name, d] of entries) {
    const w = Math.min(S - 8, Math.round(d.w * PPM)), h = Math.round(d.h * PPM);
    if (x + w + 4 > S) { x = 4; y += rowH + 8; rowH = 0; }
    if (y + h > S) throw new Error('sign atlas full');
    draw(g, d, x, y, w, h);
    SIGNS[name] = { u: x / S, v: 1 - (y + h) / S, w: w / S, h: h / S, mw: d.w, mh: d.h };
    x += w + 8;
    rowH = Math.max(rowH, h);
  }
  const t = new CanvasTexture(cv);
  t.colorSpace = SRGBColorSpace;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.anisotropy = anisotropy;
  return t;
}

function draw(g: CanvasRenderingContext2D, d: SignDef, x: number, y: number, w: number, h: number) {
  g.save();
  g.beginPath();
  g.rect(x - 2, y - 2, w + 4, h + 4);
  g.clip();
  if (d.bg) { g.fillStyle = d.bg; g.fillRect(x - 2, y - 2, w + 4, h + 4); }
  else { g.fillStyle = d.fg + '03'; g.fillRect(x, y, w, h); }
  if (d.rule) { g.strokeStyle = d.fg; g.lineWidth = Math.max(2, h * 0.016); g.globalAlpha = 0.85; const m = Math.min(w, h) * 0.07; g.strokeRect(x + m, y + m, w - m * 2, h - m * 2); g.globalAlpha = 1; }
  const face = d.face === 'thin' ? '700 {}px "Barlow Condensed"' : '800 {}px "Big Shoulders Display"';
  const fit = (text: string, maxW: number, maxH: number) => { let s = maxH; g.font = face.replace('{}', String(s)); const m = g.measureText(text).width; if (m > maxW) s *= maxW / m; g.font = face.replace('{}', s.toFixed(1)); return s; };
  // Hand lettering: every glyph sits slightly off its line.
  const line = (text: string, cx: number, cy: number, maxW: number, maxH: number) => {
    g.fillStyle = d.fg;
    const s = fit(text, maxW * 0.94, maxH), widths = [...text].map((c) => g.measureText(c).width + s * 0.022), total = widths.reduce((a, b) => a + b, 0);
    let px = cx - total / 2;
    [...text].forEach((c, i) => { const j = Math.sin(i * 12.9898 + text.length * 3.1); g.save(); g.translate(px + widths[i]! / 2, cy + j * s * 0.012); g.rotate(j * 0.012); g.fillText(c, 0, 0); g.restore(); px += widths[i]!; });
  };
  if (d.vertical) {
    const n = d.text.length, m = h * 0.04, step = (h - m * 2) / n;
    [...d.text].forEach((c, i) => { if (c !== ' ') { fit(c, w * 0.62, step * 1.12); g.fillStyle = d.fg; g.fillText(c, x + w / 2, y + m + step * (i + 0.5)); } });
  } else if (d.sub) {
    line(d.text, x + w / 2, y + h * 0.43, w * 0.84, h * 0.62);
    line(d.sub, x + w / 2, y + h * 0.79, w * 0.78, h * 0.17);
  } else line(d.text, x + w / 2, y + h * 0.53, w * 0.9, h * 0.8);
  g.restore();
}
