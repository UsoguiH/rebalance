import type { RoomId } from '../dungeon/plan';
import { links, type Spot, type Web } from '../dungeon/web';
import { NOISE } from './stage';
import { dice } from './plane';
import type { Place } from './places';

/** What she knows of the bathhouse, as the game tells it. */
export interface Plan { seed: number; web: Web; at: RoomId; seen: RoomId[]; knows(id: RoomId): boolean; rooms: Map<RoomId, { title: string; open: boolean; foes: number; finds: number }>; fare(id: RoomId): number; tide: number; you: [number, number, number] }

/** Where each room lies on the slab, 0 to 1: the hall at the top, the drain at the foot, where the sea comes in. */
const ROWS = [0.118, 0.292, 0.459, 0.626, 0.768, 0.899], W = 1024, H = 1520, SIDE = [0.262, 0.738];
export const seat = (s: Spot): [number, number] => [s.row === 0.5 ? 0.5 : SIDE[s.row]!, ROWS[s.col]!];
/** Half sizes of a room's picture in canvas points. */
const half = (s: Spot): [number, number] => (s.id === 'drain' ? [262, 116] : s.id === 'hall' ? [214, 122] : s.id === 'works' ? [176, 84] : [192, 106]);

type Ink = readonly [number, number, number];
const INK: Record<string, Ink> = { '.': [22, 52, 54], T: [68, 140, 134], B: [226, 214, 186], C: [205, 92, 66], O: [212, 158, 62], G: [98, 146, 96], D: [12, 30, 34], S: [122, 186, 178], M: [128, 114, 94] };
/** One picture to a room, a letter to a little stone. What it shows is what the room was for. */
const PICTURE: Partial<Record<RoomId, string[]>> = {
  long: ['...............', '.BBB.......BBB.', '..B.........B..', '..B..S...S..B..', '..B.S.S.S.S.B..', '..BS...S...SB..', '..B.........B..', '..B..T...T..B..', '..B.T.T.T.T.B..', '..BT...T...TB..', '..B.........B..', '.BBB.......BBB.', '...............'],
  cloak: ['......OOO......', '........O......', '.......O.......', '.....CCCCC.....', '....CCCBCCC....', '...CCCCBCCCC...', '..CCCCCBCCCCC..', '..CC.CCOCC.CC..', '..CC.CCBCC.CC..', '.....CCOCC.....', '.....CCBCC.....', '....CCCBCCC....', '....CCCBCCC....'],
  boiler: ['.......O.......', '......OO.......', '......OCO......', '...O.OCCO..O...', '..OO.OCCCOOO...', '..OCOCCCCCCO...', '..OCCCBBCCCO...', '..OCCBBBBCCO...', '...OCBBBBCO....', '....OCBBCO.....', '.BBBBBBBBBBBBB.', '.B.B.B.B.B.B.B.', '.B.B.B.B.B.B.B.'],
  cistern: ['....GGGGG......', '...GGGGGGG.....', '..GGG...GCG....', '..GG.....GGGB..', '..GGG....BB....', '...GGGGG.......', '.....GGGGG.....', '........GGG....', '.T..T....GG..T.', 'T.TT.T..GGG.T.T', '......GGGG.....', '..G.GGGGG......', '..GGG..........'],
  linen: ['...............', '..BBBBBBBBBBB..', '..BBBBBBBBBBS..', '..SBBBBBBBBSB..', '..CCCCCCCCCCC..', '.TTTTTTTTTTTT..', '.TTTTTTTTTTTS..', '.SSSSSSSSSSSS..', '..OOOOOOOOOOO..', '..OOOOOOOOOOB..', '..BBBBBBBBBBB..', '.CC.........CC.', '...............'],
  works: ['...............', '..BBBBBB.......', '.BBBBBBBB..CC..', '.BBBBBBBB.CCCC.', '....OO...CCSSCC', '....OO....CCCC.', '....OO.....CC..', '....OO.TT......', '....OOTTTT.BB..', '....OO.TT.BBBB.', '....OO.....BB..', '....OO.........', '...............'],
  drain: ['.....O...O...O.....', '.....O...O...O.....', '.....OO.OOO.OO.....', '.....OOOOOOOOO.....', '.....OCOOSOOCO.....', '.....OOOOOOOOO.....', '...................', '...GGG.GGGGG.GGG...', '..GG.GGG...GGG.GG..', '..G...GG.C.GG...G..', '..GG..G.....G..GG..', '...G..GG...GG..G...', '.....GG.....GG.....'],
};
function picture(id: RoomId, u: number, v: number): string {
  const p = PICTURE[id]; if (p) return p[Math.min(p.length - 1, Math.floor(v * p.length))]![Math.min(p[0]!.length - 1, Math.floor(u * p[0]!.length))]!;
  const x = u * 2 - 1, y = v * 2 - 1, r = Math.hypot(x, y), a = Math.atan2(y, x);
  if (id === 'hall') { if (r < 0.20) return 'B'; if (r < 0.30) return 'C'; const ray = Math.abs(((a / Math.PI) * 8 + 32) % 2 - 1); if (r < 0.40 + 0.52 * ray) return ray > 0.5 ? 'O' : 'B'; return r < 1.0 ? 'T' : '.'; }
  // The Plunge: rings of water round a dark that has no bottom.
  return r < 0.22 ? 'D' : r < 0.34 ? 'T' : r < 0.44 ? '.' : r < 0.58 ? 'S' : r < 0.70 ? 'T' : r < 0.80 ? 'S' : r < 0.97 ? 'B' : '.';
}
/** What comes through a door she has not yet gone through. */
const HINT: Record<RoomId, string> = { hall: '', long: 'Slow water, a lot of it. Something rings when it moves.', cloak: 'Dry air, old wool. Small feet on tiles.', boiler: 'Warm. It hisses.', cistern: 'Deep dripping. Speak softly here.', plunge: 'Cold comes up from it, a long way.', linen: 'Quiet, and it smells of soap. A place to rest.', works: 'Tap, tap, tap. Somebody is still at work.', drain: 'The whole sea, breathing in and out.' };

/**
 * The map below ground. Not paper: a slab of wet mortar on the same board, and she sets a picture of every room into it as she finds
 * it. What she has only heard through a door is scratched in with a nail. The tide is on it too, and rises from the foot.
 */
export class Mosaic {
  readonly paint = document.createElement('canvas'); /** Lie of each little stone, and whether there is one at all. */ readonly lie = document.createElement('canvas'); places: Place[] = []; plan!: Plan; private had = new Set<RoomId>(); private seed = -1; /** The room just being laid: middle, reach. */ fresh: [number, number, number] | null = null; private n = 0;
  constructor() { for (const c of [this.paint, this.lie]) { c.width = W; c.height = H; } }
  private stone(x: number, y: number, s: number, turn: number, ink: Ink, long = 1) {
    const P = this.paint.getContext('2d')!, L = this.lie.getContext('2d')!, i = this.n++, r = (k: number) => dice(i * 7.13 + k * 3.71), m = 0.82 + 0.30 * r(1), w = (s * long - 2.2) * (0.92 + 0.10 * r(2)) / 2, h = ((s - 2.2) * (0.92 + 0.10 * r(3))) / 2, a = turn + (r(4) - 0.5) * 0.16; if (r(9) < 0.012) return;
    const pts: [number, number][] = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([px, py], k) => { const u = px! + (r(10 + k) - 0.5) * s * 0.13, v = py! + (r(20 + k) - 0.5) * s * 0.13; return [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]; });
    for (const [c, style] of [[P, `rgb(${ink.map((q) => Math.min(255, q * m)).join()})`], [L, `rgb(${(128 + (r(5) - 0.5) * 120) | 0},${(128 + (r(6) - 0.5) * 120) | 0},255)`]] as const) { c.fillStyle = style; c.beginPath(); pts.forEach(([u, v], k) => (k ? c.lineTo(u, v) : c.moveTo(u, v))); c.closePath(); c.fill(); }
  }
  private line(a: [number, number], b: [number, number], s: number, ink: (i: number) => Ink) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / s)), t = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; this.stone(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, s, t, ink(i)); } }
  private room(s: Spot) {
    const [u, v] = seat(s), cx = u * W, cy = v * H, [hx, hy] = half(s), round = s.id === 'plunge' || s.id === 'hall' || s.id === 'drain', q = 15;
    // A dark bed for the picture, a border in two colours, then the picture itself.
    const ring = (gx: number, gy: number, ink: (i: number) => Ink) => { if (!round) { this.line([cx - gx, cy - gy], [cx + gx, cy - gy], q, ink); this.line([cx + gx, cy - gy + q], [cx + gx, cy + gy], q, ink); this.line([cx + gx - q, cy + gy], [cx - gx, cy + gy], q, ink); this.line([cx - gx, cy + gy - q], [cx - gx, cy - gy + q], q, ink); } else { let len = 0; const N = 240, at = (i: number): [number, number] => { const a = (i / N) * 6.2832; return [cx + Math.sin(a) * gx, cy - Math.cos(a) * gy]; }; for (let i = 0; i < N; i++) { const p = at(i), w = at(i + 1); len += Math.hypot(w[0] - p[0], w[1] - p[1]); } const c = Math.round(len / q); for (let i = 0; i < c; i++) { const k = ((i + 0.5) / c) * N, p = at(k - 0.5), w = at(k + 0.5); this.stone((p[0] + w[0]) / 2, (p[1] + w[1]) / 2, q, Math.atan2(w[1] - p[1], w[0] - p[0]), ink(i)); } } };
    ring(hx, hy, (i) => (i % 2 ? INK['C']! : INK['B']!)); ring(hx - q, hy - q, () => INK['T']!);
    const w = hx - q * 1.55, h = hy - q * 1.55, S = 12.4, nx = Math.floor((w * 2) / S), ny = Math.floor((h * 2) / S);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = (i + 0.5) / nx, b = (j + 0.5) / ny; if (round && Math.hypot(a * 2 - 1, b * 2 - 1) > 1.0) continue; const k = s.id === 'drain' || s.id === 'hall' || s.id === 'plunge' ? 0.98 : 0.94; let fx = 0.5 + (a - 0.5) / k, fy = 0.5 + (b - 0.5) / k; if (s.id === 'drain') { fx = 0.5 + (a - 0.5) * 1.12; fy = 0.5 + (b - 0.5) * 1.2; } const c = fx < 0 || fy < 0 || fx >= 1 || fy >= 1 ? '.' : picture(s.id, fx, fy), e = INK[c]!, m = c === '.' && dice(i * 3.1 + j * 17.7) < 0.12 ? INK['T']!.map((p) => p * 0.62) as unknown as Ink : e; this.stone(cx - w + (i + 0.5) * ((w * 2) / nx), cy - h + (j + 0.5) * ((h * 2) / ny), S, 0, m); }
  }
  /** Scratched in with a nail: she knows there is a room, and that is all. */
  private scratch(s: Spot) {
    const [u, v] = seat(s), cx = u * W, cy = v * H, [hx, hy] = half(s), P = this.paint.getContext('2d')!; for (const [dx, style, w] of [[2.2, 'rgba(214,200,170,.55)', 3], [0, 'rgba(52,42,32,.95)', 4.2]] as const) { P.strokeStyle = style; P.lineWidth = w; P.lineJoin = P.lineCap = 'round';
      for (let k = 0; k < 2; k++) { P.beginPath(); for (let i = 0; i <= 44; i++) { const a = (i / 44) * 6.4 - 0.4 + k * 0.9, sq = s.id === 'plunge' || s.id === 'drain' ? 1 : 1 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))) ** 0.86, r = 0.80 + (dice(i + k * 60 + s.col * 9) - 0.5) * 0.035 + k * 0.03, x = cx + dx + Math.sin(a) * hx * r * sq * 0.86, y = cy + dx - Math.cos(a) * hy * r * sq * 0.86; if (i) P.lineTo(x, y); else P.moveTo(x, y); } P.stroke(); }
      P.lineWidth = w * 1.7; P.beginPath(); P.moveTo(cx - 24 + dx, cy - 24 + dx); P.bezierCurveTo(cx - 20 + dx, cy - 60, cx + 34 + dx, cy - 54, cx + 24 + dx, cy - 18); P.bezierCurveTo(cx + 18 + dx, cy, cx - 1 + dx, cy + 2, cx + 1 + dx, cy + 22 + dx); P.stroke(); P.beginPath(); P.arc(cx + 1 + dx, cy + 44 + dx, 3.5, 0, 6.3); P.stroke(); }
  }
  /** Brings the slab up to date with what she knows. Returns a room laid since the last time she looked. */
  update(p: Plan) {
    this.plan = p; if (p.seed !== this.seed) { this.seed = p.seed; this.had.clear(); } this.n = 0; const P = this.paint.getContext('2d')!, L = this.lie.getContext('2d')!; P.fillStyle = `rgb(${INK['M']!.join()})`; P.fillRect(0, 0, W, H); L.fillStyle = 'rgb(128,128,0)'; L.fillRect(0, 0, W, H);
    // A border of waves, with a corner gone.
    const q = 17; for (const [inset, f] of [[20, (i: number) => (i % 6 < 3 ? INK['B']! : INK['T']!)], [38, () => INK['.']!]] as const) { const l = inset, r = W - inset, t = inset, b = H - inset; const some = (i: number): Ink => f(i); this.line([l, t], [r, t], q, some); this.line([r, t + q], [r, b], q, some); this.line([r - q, b], [l, b], q, some); this.line([l, b - q], [l, t + q], q, some); }
    const seen = (id: RoomId) => p.seen.includes(id), px = (id: RoomId): [number, number] => { const [u, v] = seat(p.web.get(id)!); return [u * W, v * H]; };
    for (const [a, b] of links(p.web)) {
      const sa = p.web.get(a)!, known = seen(a) || seen(b); if (!known) continue; const straight = sa.on === b, A = px(a), B = px(b), both = seen(a) && seen(b), d = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / d, ny = (B[0] - A[0]) / d;
      if (both) { if (straight) for (const o of [-8, 8]) this.line([A[0] + nx * o, A[1] + ny * o], [B[0] + nx * o, B[1] + ny * o], 15, () => INK['B']!); else this.line(A, B, 17, (i) => (i % 2 ? INK['O']! : INK['.']!)); }
      else { P.strokeStyle = 'rgba(52,42,32,.9)'; P.lineWidth = straight ? 5 : 4; P.setLineDash(straight ? [] : [4, 15]); P.lineCap = 'round'; P.beginPath(); P.moveTo(...A); P.lineTo(...B); P.stroke(); if (straight) { P.beginPath(); P.moveTo(A[0] + 11, A[1]); P.lineTo(B[0] + 11, B[1]); P.stroke(); } P.setLineDash([]); }
    }
    // Under each picture the mortar is cleaned off first, so that no way runs through it.
    let fresh: RoomId | null = null; for (const s of p.web.values()) if (p.knows(s.id)) { const [cx, cy] = px(s.id), [hx, hy] = half(s); P.fillStyle = `rgb(${INK['M']!.join()})`; L.fillStyle = 'rgb(128,128,0)'; for (const c of [P, L]) { c.beginPath(); if (['plunge', 'hall', 'drain'].includes(s.id)) c.ellipse(cx, cy, hx + 9, hy + 9, 0, 0, 7); else c.rect(cx - hx - 9, cy - hy - 9, hx * 2 + 18, hy * 2 + 18); c.fill(); } if (seen(s.id)) { this.room(s); if (!this.had.has(s.id)) { this.had.add(s.id); fresh = s.id; } } else this.scratch(s); }
    // What is still in a room, set under its picture: coral for what bites, brass for what is worth carrying.
    for (const id of p.seen) { const R = p.rooms.get(id)!, s = p.web.get(id)!, [cx, cy] = px(id), y = cy + half(s)[1] + 1, all = [...Array(R.foes).fill('C'), ...Array(R.finds).fill('O')] as string[]; all.forEach((c, i) => { const x = cx + (i - (all.length - 1) / 2) * 31; this.stone(x, y, 29, 0.785, INK['D']!); this.stone(x, y, 21, 0.785, INK[c]!.map((k) => k * 1.18) as unknown as Ink); }); }
    this.places = [...p.web.values()].filter((s) => p.knows(s.id)).map((s) => { const been = seen(s.id), R = p.rooms.get(s.id)!, fare = p.fare(s.id), left = [R.foes ? `${R.foes} still in there` : '', R.finds ? `${R.finds} find${R.finds > 1 ? 's' : ''} left behind` : ''].filter(Boolean).join(', '); const a: [number, number] = seat(s); return { id: s.id, name: been ? R.title : 'Not seen yet', short: been ? R.title.replace(/^The /, '') : '', tell: been ? (s.id === p.at ? `You are here. ${left ? left[0]!.toUpperCase() + left.slice(1) + '.' : 'Nothing left in it.'}` : `${left ? left[0]!.toUpperCase() + left.slice(1) + '.' : 'Nothing left in it.'} Walking there costs ${fare} seconds of tide.`) : HINT[s.id], at: [0, 0], look: [0, 0], seal: a, side: 1 }; });
    this.fresh = null; if (fresh) { const s = p.web.get(fresh)!, [u, v] = seat(s), [hx, hy] = half(s); this.fresh = [u, v, Math.hypot(hx, hy) / W]; }
  }
  /** Where she stands on it. */
  get you(): [number, number] { const s = this.plan.web.get(this.plan.at)!, [u, v] = seat(s), [hx, hy] = half(s); return [u + (this.plan.you[0] * hx * 0.62) / W, v + (this.plan.you[1] * hy * 0.62) / H]; }
}

export const SLAB = NOISE + `
uniform float uT,uTide,uLamp,uSeal,uGrow; uniform sampler2D uPlate,uMask,uPaint,uLie; uniform mat3 uView,uH; uniform vec4 uYou,uFresh; uniform vec2 uTo,uLight; uniform vec4 uC;
const vec2 S=vec2(1024.,1520.);
void main(){
  vec2 uv=(uView*vec3(vUv,1.)).xy; vec2 b=step(vec2(0.),uv)*step(uv,vec2(1.)); float in1=b.x*b.y; vec2 m=texture(uMask,uv).rg*in1; if(m.r<.004){ O=vec4(0.); return; }
  vec3 c=texture(uPlate,uv).rgb; vec3 h=uH*vec3(uv,1.); vec2 k=h.xy/h.z;
  if(m.g>.01){
    // How high the sea stands on the slab, and how it bends what lies under it.
    float line=mix(.985,.085,uTide)+.0035*sin(k.x*21.+uT*1.3)+.0025*sin(k.x*47.-uT*1.9), deep=k.y-line, wet=smoothstep(0.,.004,deep); vec2 w=k; w+=wet*(vec2(vnoise(k*vec2(34.,26.)+uT*vec2(.4,.7)),vnoise(k*vec2(24.,40.)-uT*vec2(.5,.35)))-.5)*.010;
    vec3 p=texture(uPaint,w).rgb, l=texture(uLie,w).rgb; p=pow(p,vec3(2.2))*1.25; float set=l.b;
    vec2 P=w*S; vec3 mud=pow(vec3(.50,.445,.37),vec3(2.2))*1.25;
    // The room just found is laid stone by stone, from the middle out.
    float ring=0.; if(uFresh.z>0.&&uGrow<1.){ vec2 q=(w-uFresh.xy)*vec2(1.,S.y/S.x); float r=length(q)/uFresh.z; if(r<1.08){ float d=h21(floor(P/13.))*.35+r*.65, on=smoothstep(d,d+.03,uGrow*1.05); ring=smoothstep(.10,.0,abs(uGrow*1.05-d-.03))*on; p=mix(mud,p,on); set*=on; } }
    vec2 G=mat2(.82,.57,-.57,.82)*P; float e=vnoise(P*.09)*.45+vnoise(G*.27)*.33+vnoise(G.yx*.61+3.7)*.22, trowel=vnoise(vec2(P.x*.016+P.y*.004,P.y*.10)); p*=mix(.66+.46*e+.25*trowel,.90+.16*vnoise(P*.4),set);
    vec2 g=vec2(texture(uLie,w+vec2(1.6/S.x,0.)).b-texture(uLie,w-vec2(1.6/S.x,0.)).b,texture(uLie,w+vec2(0.,1.6/S.y)).b-texture(uLie,w-vec2(0.,1.6/S.y)).b);
    vec3 n=normalize(vec3(mix((vec2(vnoise(P*.16),vnoise(P*.16+9.))-.5)*.9,(l.rg-.5)*.85,set)-g*.55,1.)); vec3 L=vec3(uLight-k*vec2(1.,1.48),.42); float far=dot(L,L); L=normalize(L); float dif=.42+.92*max(dot(n,L),0.)/(1.+far*.55); vec3 H=normalize(L+vec3(0.,0.,1.));
    float gloss=pow(max(dot(n,H),0.),mix(14.,70.,set))*mix(.05,.85,set)/(1.+far*.9);
    vec2 E=min(k,1.-k)*S; float brim=min(E.x,E.y)+10.*(vnoise(P*.03)-.5)+7.*(vnoise(P*.13)-.5); p=mix(mud*.55,p,smoothstep(6.,15.,brim)); dif*=mix(.45,1.,smoothstep(0.,22.,brim));
    p=p*dif*vec3(1.05,.98,.88)+gloss*vec3(1.,.90,.70)+ring*vec3(1.,.72,.34)*.55;
    // Sea water, green and clear at its edge, dark where it has stood longest.
    float ca=pow(1.-abs(vnoise(k*vec2(26.,38.)+uT*vec2(.25,.4))-vnoise(k*vec2(31.,33.)-uT*vec2(.3,.22))),7.); vec3 under=p*mix(vec3(.62,.86,.80),vec3(.16,.36,.36),smoothstep(0.,.42,deep))+ca*vec3(.10,.17,.15)*(1.-smoothstep(0.,.6,deep)); float foam=smoothstep(.006,.001,abs(deep-.002))*(.35+.65*vnoise(vec2(k.x*90.,uT*.8)));
    p=mix(p,under,wet); p+=foam*vec3(.60,.66,.58); p*=1.-.35*smoothstep(-.03,.0,deep)*(1.-wet);
    p=pow(max(p,0.),vec3(1./2.2)); vec2 y=(k-uYou.xy)*S; vec3 red=vec3(.80,.16,.09);
    if(uSeal>0.){ vec2 o=(k-uTo)*S; float an=atan(o.y,o.x)/6.2831853+.5, rr=length(o*vec2(1.,1.62)); float r1=214.+6.*sin(an*9.)+an*8., on=smoothstep(6.,3.4,abs(rr-r1))*step(an,uSeal*1.02)*(.7+.4*vnoise(o*.4)); p=mix(p,vec3(.96,.92,.80),on*.92); }
    float cs=cos(uYou.z),sn=sin(uYou.z); vec2 f=-vec2(cs*y.x+sn*y.y,-sn*y.x+cs*y.y)*.80; float beat=fract(uT*.7), pul=smoothstep(4.,1.6,abs(length(y)-(24.+52.*beat)))*(1.-beat), arrow=max(abs(f.x)*1.75+f.y*.92-20.,-f.y-15.+abs(f.x)*-.62), edge=smoothstep(7.5,5.,arrow), fill=smoothstep(1.,-1.,arrow); p=mix(p,vec3(1.,.93,.78),pul*.9); p*=1.-.5*smoothstep(16.,4.,arrow)*(1.-edge); p=mix(p,vec3(.97,.92,.80),edge); p=mix(p,red*(.9+.28*step(0.,f.x)),fill);
    c=mix(c,c*0.+p*(.55+.5*dot(c,vec3(.36,.42,.22))),m.g); }
  c*=uLamp*vec3(1.,.985,.96); c+=(h21(vUv*811.+fract(uT)*37.)-.5)*.026; float a=m.r; O=vec4(max(c,0.)*a,a);
}`;
