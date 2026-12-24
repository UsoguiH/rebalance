import type { RoomId } from '../dungeon/plan';
import { links, type Spot, type Web } from '../dungeon/web';
import { NOISE } from './stage';
import { dice } from './plane';
import type { Place } from './places';

/** What she knows of Old Marrow, as the game tells it. */
export interface Plan { seed: number; web: Web; at: RoomId; seen: RoomId[]; knows(id: RoomId): boolean; rooms: Map<RoomId, { title: string; open: boolean; foes: number; finds: number }>; fare(id: RoomId): number; tide: number; you: [number, number, number] }

/** Where each room lies on the hide, 0 to 1: the jaws at the top, the heart at the foot, where the sea comes in. */
const ROWS = [0.118, 0.292, 0.459, 0.626, 0.768, 0.899], W = 1024, H = 1520, SIDE = [0.262, 0.738];
export const seat = (s: Spot): [number, number] => [s.row === 0.5 ? 0.5 : SIDE[s.row]!, ROWS[s.col]!];
/** How big a room's medallion is, in canvas points. */
const size = (s: Spot) => (s.id === 'heart' ? 122 : s.id === 'jaws' ? 112 : s.id === 'nest' ? 90 : 97);

type G = CanvasRenderingContext2D; type P2 = [number, number];
const HIDE = '#c59d66', PALE = '#e3c797', INK = '#2a180e', RED = '#a3301c', GOLD = '#d59a2c', TEAL = '#3f7f78', BONE = '#f0e2bf', ROSE = '#c4705a', MOSS = '#667f42';
/** A line drawn by a hand with a brush: a curve through the points that swells and thins, a little unsure of itself. */
function brush(g: G, pts: P2[], w: number, ink = INK, taper = 0, seed = 1) {
  const at = (t: number): P2 => { const n = pts.length - 1, k = Math.min(n - 1, Math.floor(t * n)), f = t * n - k, p = (i: number) => pts[Math.min(n, Math.max(0, i))]!; return [0, 1].map((c) => { const [a, b, d, e] = [p(k - 1)[c]!, p(k)[c]!, p(k + 1)[c]!, p(k + 2)[c]!]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }) as unknown as P2; };
  let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]); const N = Math.max(6, Math.ceil(len / 5)); g.strokeStyle = ink; g.lineCap = 'round'; let l = at(0);
  for (let i = 1; i <= N; i++) { const t = i / N, p = at(t); g.lineWidth = w * (0.74 + 0.5 * dice(Math.floor(i / 3) * 5.1 + seed * 13.7)) * (1 - taper * t); g.beginPath(); g.moveTo(...l); g.lineTo(...p); g.stroke(); l = p; }
}
/** A washed shape with an inked edge. */
function shape(g: G, pts: P2[], fill: string, w = 3.4, seed = 1) { const mid = (a: P2, b: P2): P2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length; g.fillStyle = fill; g.beginPath(); g.moveTo(...mid(pts[n - 1]!, pts[0]!)); pts.forEach((p, i) => g.quadraticCurveTo(...p, ...mid(p, pts[(i + 1) % n]!))); g.closePath(); g.fill(); g.lineJoin = 'round'; g.lineWidth = w * (0.9 + 0.2 * dice(seed)); g.strokeStyle = INK; g.stroke(); }
const poly = (g: G, pts: P2[], fill: string, w = 3.2) => { g.fillStyle = fill; g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); if (w) g.stroke(); };
const dot = (g: G, x: number, y: number, r: number, fill: string, w = 0, ry = r) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } };

/** One drawing to a room, in a circle of radius 100. What it shows is what the room is. */
const DRAW: Record<RoomId, (g: G) => void> = {
  jaws: (g) => { dot(g, 0, 6, 62, '#4a2016', 0, 46); for (const s of [-1, 1]) { shape(g, [[-88, s * 8], [-70, s * 46], [-30, s * 74], [30, s * 74], [70, s * 46], [88, s * 8], [66, s * 26], [28, s * 46], [-28, s * 46], [-66, s * 26]], BONE, 4, s); for (let i = -3; i <= 3; i++) { const x = i * 18, y = s * (47 - Math.abs(i) * 6), l = 26 - Math.abs(i) * 3; poly(g, [[x - 8, y], [x + 8, y], [x, y - s * l]], '#fff6dc', 2.6); } } },
  ribs: (g) => { for (let i = 0; i < 5; i++) { const y = -50 + i * 25, r = 66 - Math.abs(i - 1.4) * 8; for (const s of [-1, 1]) { brush(g, [[0, y], [s * r * 0.7, y - 12], [s * r, y + 14], [s * r * 0.62, y + 36]], 13, INK, 0.35, i); brush(g, [[0, y], [s * r * 0.7, y - 12], [s * r, y + 14], [s * r * 0.62, y + 36]], 7.5, BONE, 0.35, i); } } for (let i = 0; i < 9; i++) shape(g, [[-11, -70 + i * 17], [11, -70 + i * 17], [8, -56 + i * 17], [-8, -56 + i * 17]], BONE, 2.6, i); },
  ship: (g) => { g.save(); g.rotate(-0.16); brush(g, [[2, 34], [0, -78]], 8, INK); shape(g, [[8, -72], [56, -44], [60, 2], [34, 10], [10, 14], [16, -20]], '#d9bf93', 3.2); brush(g, [[10, -40], [50, -26]], 2.4); brush(g, [[-2, -70], [-46, 20]], 2.4); shape(g, [[-78, 22], [-40, 30], [26, 30], [84, 14], [66, 62], [20, 76], [-44, 68]], '#8a5530', 4); for (const y of [44, 58]) brush(g, [[-62, y - 2], [0, y + 4], [62, y - 8]], 2.6); poly(g, [[-20, 40], [4, 36], [10, 60], [-8, 56], [-26, 66]], '#2a180e', 2); g.restore(); for (const y of [80]) brush(g, [[-80, y], [-50, y - 7], [-20, y], [10, y - 7], [40, y], [74, y - 7]], 4, TEAL); },
  vents: (g) => { for (const [x, h, w] of [[-44, 44, 20], [38, 56, 18], [-2, 84, 25]] as const) { shape(g, [[x - w * 1.35, 66], [x - w * 0.85, 66 - h * 0.6], [x - w * 0.7, 66 - h], [x + w * 0.7, 66 - h], [x + w * 0.85, 66 - h * 0.6], [x + w * 1.35, 66]], '#8c6a52', 3.6, x); dot(g, x, 64 - h, w * 0.6, '#4a2016', 2.6, w * 0.24); brush(g, [[x, 56 - h], [x - 12, 40 - h], [x + 10, 22 - h], [x - 4, 4 - h]], 6, BONE, 0.7, x); brush(g, [[x + 7, 52 - h], [x + 20, 34 - h], [x + 8, 16 - h]], 4, BONE, 0.7, x + 3); } brush(g, [[-84, 68], [-30, 72], [30, 68], [84, 72]], 5); },
  kelp: (g) => { for (const [x, l, s] of [[-52, 96, 1], [-20, 138, -1], [16, 124, 1], [50, 104, -1]] as const) { const p: P2[] = Array.from({ length: 7 }, (_, i) => [x + s * 13 * Math.sin(i * 1.15), 74 - (l * i) / 6]); p.forEach(([a, b], i) => { if (i > 0 && i < 6) { const q = i % 2 ? 1 : -1; shape(g, [[a, b], [a + q * 12, b - 16], [a + q * 27, b - 15], [a + q * 14, b - 2]], MOSS, 2.4, i + x); } }); brush(g, p, 6.5, INK, 0.4, x); } brush(g, [[-80, 76], [0, 80], [80, 74]], 5); },
  pearl: (g) => { shape(g, [[-80, 10], [-66, -46], [-24, -76], [24, -76], [66, -46], [80, 10], [30, 20], [-30, 20]], '#cfa184', 4); for (const x of [-46, -24, 0, 24, 46]) brush(g, [[x * 0.35, 10], [x, -40], [x * 1.12, -62]], 3); shape(g, [[-82, 14], [-40, 26], [40, 26], [82, 14], [62, 56], [20, 74], [-20, 74], [-62, 56]], '#b9836a', 4); for (const x of [-40, -14, 14, 40]) brush(g, [[x, 34], [x * 0.7, 64]], 2.6); dot(g, 0, 10, 22, '#fdf3e0', 3.4); dot(g, -7, 2, 6, '#ffffff'); },
  camp: (g) => { poly(g, [[-84, 58], [-34, -50], [22, 58]], '#d9bf93', 4); poly(g, [[-50, 58], [-34, -50], [-16, 58]], '#4a2016', 3); brush(g, [[-42, -62], [-24, -40]], 5); brush(g, [[-26, -62], [-44, -40]], 5); for (const [x, y, u, v] of [[34, 62, 84, 50], [36, 50, 82, 62]] as const) brush(g, [[x, y], [u, v]], 8); shape(g, [[44, 46], [46, 18], [58, -14], [66, 14], [76, 22], [76, 46], [60, 54]], '#d9691f', 3); shape(g, [[54, 46], [60, 20], [68, 46]], '#f3c04a', 0.1); },
  nest: (g) => { for (const [x, y, r] of [[-26, 6, 27], [28, 8, 26], [1, -28, 28]] as const) { dot(g, x, y, r, '#e6d3a8', 3.4, r * 1.25); for (const k of [0, 1, 2, 3]) dot(g, x - 9 + k * 6, y - 14 + ((k * 13) % 25), 2.8, ROSE); } for (let i = 0; i < 9; i++) { const a = -70 + i * 17; brush(g, [[a, 26 + (i % 3) * 7], [a * 0.5 + 20 - i * 4, 54 + (i % 2) * 9], [-a * 0.85, 34 + (i % 4) * 6]], 5.5, i % 2 ? '#6b4526' : INK, 0.3, i); } },
  heart: (g) => { shape(g, [[-10, -46], [30, -62], [70, -36], [72, 14], [38, 58], [-2, 84], [-42, 54], [-70, 8], [-60, -34], [-30, -52]], '#a83a26', 4.6); shape(g, [[-34, -40], [-44, -78], [-22, -88], [-12, -50]], ROSE, 3.6); shape(g, [[0, -46], [2, -92], [30, -94], [28, -50]], ROSE, 3.6); shape(g, [[34, -50], [54, -82], [72, -68], [52, -38]], ROSE, 3.6); brush(g, [[-6, -40], [6, 0], [-10, 40], [0, 72]], 4); brush(g, [[2, -4], [34, 10], [44, 34]], 3.4, INK, 0.5); brush(g, [[-4, 20], [-34, 18], [-48, 2]], 3.4, INK, 0.5); brush(g, [[30, -40], [56, -24], [58, 4]], 5, '#e9a184', 0.5); },
};
/** What comes through a door she has not yet gone through. */
const HINT: Record<RoomId, string> = { jaws: '', ribs: 'Slow water, a lot of it. Something long moves in it.', ship: 'Tar and old rope. Small claws on planks.', vents: 'Warm. It hisses.', kelp: 'Deep dripping. Go softly here.', pearl: 'Cold comes up from it, a long way.', camp: 'Quiet, and it smells of soup. A place to rest.', nest: 'Scratching, and something very large asleep.', heart: 'The whole sea, breathing in and out.' };

/**
 * The map below ground. Not paper: a hunter's chart on tanned hide, stretched on the same board. The bones of the beast are drawn on it
 * from jaw to tail, and she inks a medallion on them for every room she finds. The tide is on it too, and rises from the foot.
 */
export class Hide {
  readonly paint = document.createElement('canvas'); /** The same without the room she has only just found. */ readonly bare = document.createElement('canvas'); private bones = document.createElement('canvas'); places: Place[] = []; plan!: Plan; private had = new Set<RoomId>(); private seed = -1; /** The room just being inked: middle, reach. */ fresh: [number, number, number] | null = null;
  constructor() { for (const c of [this.paint, this.bare, this.bones]) { c.width = W; c.height = H; } this.beast(this.bones.getContext('2d')!); }
  /** Skull at the top with its mouth to the reader, a long back, ribs, and the tail curling away at the foot. */
  private beast(g: G) {
    g.fillStyle = HIDE; g.fillRect(0, 0, W, H); const spine = (t: number): P2 => [512 + 26 * Math.sin(t * 5.2), 235 + t * 1130], bone = '#d8b985', line = '#7b5532';
    const limb = (p: P2[], w: number, k: number) => { brush(g, p, w + 7, line, k, p[0]![1]); brush(g, p, w, bone, k, p[0]![1]); };
    for (let i = 0; i < 12; i++) { const t = 0.05 + i * 0.068, [x, y] = spine(t), r = 420 * Math.sin(0.55 + i * 0.20) ** 0.8; for (const s of [-1, 1]) limb([[x, y], [x + s * r * 0.55, y - 44], [x + s * r, y + 26], [x + s * r * 1.02, y + 118], [x + s * r * 0.84, y + 190]], 21 - i * 0.7, 0.55); }
    for (const s of [-1, 1]) limb([[512 + s * 60, 1290], [512 + s * 190, 1330], [512 + s * 330, 1300], [512 + s * 440, 1380]], 22, 0.7);
    for (let i = 0; i < 34; i++) { const [x, y] = spine(i / 33), w = 36 - i * 0.55; shape(g, [[x - w, y - 3], [x - w * 0.45, y - 14], [x + w * 0.45, y - 14], [x + w, y - 3], [x + w * 0.5, y + 14], [x - w * 0.5, y + 14]], bone, 0.1, i); g.strokeStyle = line; g.lineWidth = 3.2; g.stroke(); }
    const skull: P2[] = [[512, 268], [410, 262], [352, 206], [366, 120], [430, 40], [512, 22], [594, 40], [658, 120], [672, 206], [614, 262]]; g.save(); shape(g, skull, bone, 0.1); g.strokeStyle = line; g.lineWidth = 5; g.stroke(); g.restore();
    for (const s of [-1, 1]) { limb([[512 + s * 140, 190], [512 + s * 236, 150], [512 + s * 300, 60], [512 + s * 286, 30]], 24, 0.75); limb([[512 + s * 150, 230], [512 + s * 250, 238], [512 + s * 340, 190]], 18, 0.75); }
  }
  private room(g: G, s: Spot) {
    const [u, v] = seat(s), cx = u * W, cy = v * H, R = size(s); g.save(); g.translate(cx, cy);
    g.fillStyle = 'rgba(42,24,14,.35)'; g.beginPath(); g.arc(3, 7, R + 3, 0, 7); g.fill(); const wash = g.createRadialGradient(-R * 0.2, -R * 0.3, R * 0.1, 0, 0, R); wash.addColorStop(0, '#f2dfb4'); wash.addColorStop(0.7, PALE); wash.addColorStop(1, '#c79c60'); g.fillStyle = wash; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
    const ring = (r: number, w: number, ink: string) => brush(g, Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.2832 + s.col; return [Math.sin(a) * r, -Math.cos(a) * r] as P2; }), w, ink, 0, s.col * 3 + r); ring(R - 3, 9, INK); ring(R - 13, 2.6, '#7b4a26');
    // Teeth round the ones that matter.
    if (s.id === 'heart' || s.id === 'jaws') for (let i = 0; i < 20; i++) { g.save(); g.rotate((i / 20) * 6.2832); poly(g, [[-9, -R - 1], [9, -R - 1], [0, -R - 20]], BONE, 3); g.restore(); }
    g.scale(R * 0.0076, R * 0.0076); DRAW[s.id](g); g.restore();
  }
  /** Only a ring and a question: she knows there is a room, and that is all. */
  private guess(g: G, s: Spot) {
    const [u, v] = seat(s), cx = u * W, cy = v * H, R = size(s) * 0.74; g.fillStyle = 'rgba(227,199,151,.62)'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    for (const k of [0, 1]) brush(g, Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * 6.6 + k * 2.1 + s.col, r = R * (0.97 + k * 0.05 + 0.03 * Math.sin(a * 2 + k)); return [cx + Math.sin(a) * r, cy - Math.cos(a) * r] as P2; }), 3.6 - k, '#5c3a20', 0.3, k + s.col);
    brush(g, [[cx - 24, cy - 20], [cx - 12, cy - 46], [cx + 20, cy - 44], [cx + 26, cy - 18], [cx + 6, cy - 2], [cx, cy + 18]], 9, INK, 0.2, s.col); dot(g, cx, cy + 38, 6, INK);
  }
  /** Brings the chart up to date with what she knows. Remembers a room found since the last time she looked. */
  update(p: Plan) {
    this.plan = p; if (p.seed !== this.seed) { this.seed = p.seed; this.had.clear(); } const seen = (id: RoomId) => p.seen.includes(id), px = (id: RoomId): P2 => { const [u, v] = seat(p.web.get(id)!); return [u * W, v * H]; };
    let fresh: RoomId | null = null; for (const s of p.web.values()) if (seen(s.id) && !this.had.has(s.id)) { this.had.add(s.id); fresh = s.id; }
    for (const c of [this.paint, this.bare]) {
      const g = c.getContext('2d')!; g.drawImage(this.bones, 0, 0);
      for (const [a, b] of links(p.web)) { if (!seen(a) && !seen(b)) continue; const straight = p.web.get(a)!.on === b, A = px(a), B = px(b), both = seen(a) && seen(b), m: P2 = [(A[0] + B[0]) / 2 + (B[1] - A[1]) * 0.06, (A[1] + B[1]) / 2 - (B[0] - A[0]) * 0.06]; if (both && straight) { brush(g, [A, m, B], 17, INK, 0, a.length); brush(g, [A, m, B], 9, '#e8b04a', 0, a.length); } else { g.strokeStyle = both ? RED : INK; g.lineWidth = both ? 9 : straight ? 6 : 4.5; g.lineCap = 'round'; g.setLineDash(both ? [16, 17] : straight ? [12, 14] : [1, 14]); g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...m, ...B); g.stroke(); g.setLineDash([]); } }
      for (const s of p.web.values()) if (p.knows(s.id)) { if (seen(s.id) && !(c === this.bare && s.id === fresh)) this.room(g, s); else if (!seen(s.id)) this.guess(g, s); }
      // What is still in a room, set on the rim of its ring: three red scratches for what bites, a gold piece for what is worth carrying.
      for (const id of p.seen) { if (c === this.bare && id === fresh) continue; const R = p.rooms.get(id)!, s = p.web.get(id)!, [cx, cy] = px(id), r = size(s), n = R.foes + R.finds; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.40, x = cx + Math.sin(a) * r, y = cy + Math.cos(a) * r; dot(g, x, y, 17, i < R.foes ? RED : GOLD, 4); if (i < R.foes) for (const k of [-6, 0, 6]) brush(g, [[x + k + 3, y - 9], [x + k, y], [x + k - 4, y + 9]], 3.2, BONE, 0.6); else poly(g, [[x, y - 9], [x + 8, y], [x, y + 9], [x - 8, y]], '#fbe3a0', 2); } }
    }
    this.places = [...p.web.values()].filter((s) => p.knows(s.id)).map((s) => { const been = seen(s.id), R = p.rooms.get(s.id)!, fare = p.fare(s.id), left = [R.foes ? `${R.foes} still in there` : '', R.finds ? `${R.finds} find${R.finds > 1 ? 's' : ''} left behind` : ''].filter(Boolean).join(', '); const a: [number, number] = seat(s); return { id: s.id, name: been ? R.title : 'Not seen yet', short: been ? R.title.replace(/^The /, '') : '', tell: been ? (s.id === p.at ? `You are here. ${left ? left[0]!.toUpperCase() + left.slice(1) + '.' : 'Nothing left in it.'}` : `${left ? left[0]!.toUpperCase() + left.slice(1) + '.' : 'Nothing left in it.'} Walking there costs ${fare} seconds of tide.`) : HINT[s.id], at: [0, 0], look: [0, 0], seal: a, side: 1 }; });
    this.fresh = null; if (fresh) { const s = p.web.get(fresh)!; this.fresh = [...seat(s), (size(s) + 24) / W]; }
  }
  /** Where she stands on it. */
  get you(): [number, number] { const s = this.plan.web.get(this.plan.at)!, [u, v] = seat(s), r = size(s) * 0.62; return [u + (this.plan.you[0] * r) / W, v + (this.plan.you[1] * r) / H]; }
}

export const SLAB = NOISE + `
uniform float uT,uTide,uLamp,uSeal,uGrow; uniform sampler2D uPlate,uMask,uPaint,uBare; uniform mat3 uView,uH; uniform vec4 uYou,uFresh; uniform vec2 uTo,uLight; uniform vec4 uC;
const vec2 S=vec2(1024.,1520.);
float skin(vec2 p){ float a=vnoise(p*.11), b=vnoise(p*.31+a*3.), c=vnoise(p*vec2(.74,.70)+b*2.); return a*.45+b*.33+c*.22; }
void main(){
  vec2 uv=(uView*vec3(vUv,1.)).xy; vec2 b=step(vec2(0.),uv)*step(uv,vec2(1.)); float in1=b.x*b.y; vec2 m=texture(uMask,uv).rg*in1; if(m.r<.004){ O=vec4(0.); return; }
  vec3 c=texture(uPlate,uv).rgb; vec3 h=uH*vec3(uv,1.); vec2 k=h.xy/h.z;
  if(m.g>.01){
    // How high the sea stands on the hide, and how it bends what lies under it.
    float line=mix(.985,.085,uTide)+.0035*sin(k.x*21.+uT*1.3)+.0025*sin(k.x*47.-uT*1.9), deep=k.y-line, wet=smoothstep(0.,.004,deep); vec2 w=k; w+=wet*(vec2(vnoise(k*vec2(34.,26.)+uT*vec2(.4,.7)),vnoise(k*vec2(24.,40.)-uT*vec2(.5,.35)))-.5)*.010; vec2 P=w*S;
    vec3 p=texture(uPaint,w).rgb; float ring=0.;
    // The room just found is inked while she watches, from the middle out.
    if(uFresh.z>0.&&uGrow<1.){ vec2 q=(w-uFresh.xy)*vec2(1.,S.y/S.x); float r=length(q)/uFresh.z; if(r<1.15){ float d=.30*vnoise(P*.05)+.10*vnoise(P*.21)+r*.62, on=smoothstep(d,d+.04,uGrow*1.08); ring=smoothstep(.09,.0,abs(uGrow*1.08-d-.03))*on; p=mix(texture(uBare,w).rgb,p,on); } }
    p=pow(p,vec3(2.2))*1.12;
    // Grain of the skin, where it was stretched, where it was held in wet hands; ink sits in the hollows.
    float g0=skin(P), gx=skin(P+vec2(2.2,0.))-g0, gy=skin(P+vec2(0.,2.2))-g0, vein=pow(1.-abs(vnoise(P*.011+3.)-vnoise(P*.013+vec2(9.,4.)))*1.,9.), blot=smoothstep(.55,.8,vnoise(P*.0052+7.)), fold=vnoise(vec2(P.x*.004+P.y*.002,P.y*.021));
    p*=.70+.52*g0; p*=mix(vec3(1.),vec3(.74,.62,.50),blot*.55); p*=1.-.16*vein; p*=.90+.20*fold;
    vec3 n=normalize(vec3(-vec2(gx,gy)*1.5+(vec2(vnoise(P*.010),vnoise(P*.010+9.))-.5)*.55,1.)); vec3 L=vec3(uLight-k*vec2(1.,1.48),.42); float far=dot(L,L); L=normalize(L); float dif=.45+.86*max(dot(n,L),0.)/(1.+far*.5); vec3 Hh=normalize(L+vec3(0.,0.,1.)); float gloss=pow(max(dot(n,Hh),0.),22.)*.10/(1.+far*.9);
    // Cut rough, scorched at the edge and laced to the board.
    vec2 E=min(k,1.-k)*S; float near=min(E.x,E.y), brim=near+16.*(vnoise(P*.022)-.5)+9.*(vnoise(P*.11)-.5); float along=E.x<E.y?P.y:P.x, st=abs(fract(along/64.)-.5)*64., hole=length(vec2(st,near-31.)), lace=smoothstep(4.4,3.,abs(st+ (near-14.)*.18))*step(near,31.);
    p*=mix(.34,1.,smoothstep(8.,62.,brim)); p=mix(p,vec3(.012,.008,.005),smoothstep(8.,6.,hole)); p=mix(p,vec3(.30,.19,.09)*(.6+.8*vnoise(P*vec2(.6,.6))),lace); p=mix(vec3(.030,.020,.013),p,max(smoothstep(6.,10.,brim),lace)); dif*=mix(.6,1.,smoothstep(4.,20.,brim));
    p=p*dif*vec3(1.05,.98,.88)+gloss*vec3(1.,.86,.62)+ring*vec3(1.,.60,.22)*.50;
    // Sea water, green and clear at its edge, dark where it has stood longest.
    float ca=pow(1.-abs(vnoise(k*vec2(26.,38.)+uT*vec2(.25,.4))-vnoise(k*vec2(31.,33.)-uT*vec2(.3,.22))),7.); vec3 under=p*mix(vec3(.50,.80,.74),vec3(.14,.36,.36),smoothstep(0.,.42,deep))+ca*vec3(.08,.15,.13)*(1.-smoothstep(0.,.6,deep)); float foam=smoothstep(.006,.001,abs(deep-.002))*(.35+.65*vnoise(vec2(k.x*90.,uT*.8)));
    p=mix(p,under,wet); p+=foam*vec3(.60,.66,.58); p*=1.-.45*smoothstep(-.035,.0,deep)*(1.-wet);
    p=pow(max(p,0.),vec3(1./2.2)); vec2 y=(k-uYou.xy)*S; vec3 red=vec3(.80,.16,.09);
    if(uSeal>0.){ vec2 o=(k-uTo)*S; float an=atan(o.y,o.x)/6.2831853+.5, rr=length(o); float r1=128.+5.*sin(an*9.)+an*7., on=smoothstep(6.,3.4,abs(rr-r1))*step(an,uSeal*1.02)*(.7+.4*vnoise(o*.4)); p=mix(p,vec3(.98,.80,.36),on*.95); }
    float cs=cos(uYou.z),sn=sin(uYou.z); vec2 f=-vec2(cs*y.x+sn*y.y,-sn*y.x+cs*y.y)*.80; float beat=fract(uT*.7), pul=smoothstep(4.,1.6,abs(length(y)-(24.+52.*beat)))*(1.-beat), arrow=max(abs(f.x)*1.75+f.y*.92-20.,-f.y-15.+abs(f.x)*-.62), edge=smoothstep(7.5,5.,arrow), fill=smoothstep(1.,-1.,arrow); p=mix(p,vec3(1.,.93,.78),pul*.9); p*=1.-.5*smoothstep(16.,4.,arrow)*(1.-edge); p=mix(p,vec3(.97,.92,.80),edge); p=mix(p,red*(.9+.28*step(0.,f.x)),fill);
    c=mix(c,c*0.+p*(.55+.5*dot(c,vec3(.36,.42,.22))),m.g); }
  c*=uLamp*vec3(1.,.985,.96); c+=(h21(vUv*811.+fract(uT)*37.)-.5)*.026; float a=m.r; O=vec4(max(c,0.)*a,a);
}`;
