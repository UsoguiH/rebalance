import art from './art/board.json';
import chartUrl from './art/chart.webp?url';
import plateUrl from './art/board.webp?url';
import maskUrl from './art/board-mask.webp?url';
import { NOISE, type Stage } from './stage';
import { dice, plane, quad, through } from './plane';
import { Mosaic, SLAB, type Plan } from './mosaic';
import { onChart, PLACES, type Place } from './places';

const FRAG = NOISE + `
uniform float uT;
uniform sampler2D uPlate,uMask,uChart; uniform mat3 uView,uH; uniform vec4 uC,uYou; uniform vec2 uCx,uTo; uniform float uNorth,uTrail,uLamp,uSeal;
const vec2 S=vec2(1536.,2280.);
float stroke(vec2 p,vec2 a,vec2 b){ vec2 q=p-a,e=b-a; return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.)); }
void main(){
  vec2 uv=(uView*vec3(vUv,1.)).xy; vec2 b=step(vec2(0.),uv)*step(uv,vec2(1.)); float in1=b.x*b.y; vec2 m=texture(uMask,uv).rg*in1; if(m.r<.004){ O=vec4(0.); return; }
  vec3 c=texture(uPlate,uv).rgb; vec3 h=uH*vec3(uv,1.); vec2 k=h.xy/h.z;
  if(m.g>.01){ vec2 w=k; vec3 s=textureLod(uChart,k,3.5).rgb; float sea=smoothstep(.03,.14,min(s.g,s.b*1.12)-s.r*.92); w+=(vec2(vnoise(k*vec2(46.,30.)+uT*vec2(.3,.55)),vnoise(k*vec2(30.,52.)-uT*vec2(.42,.3)))-.5)*.0085*sea;
    vec3 p=texture(uChart,w).rgb; p*=1.+sea*.16*(vnoise(k*vec2(60.,90.)+vec2(uT*.5,uT*1.1))-.5); vec2 P=k*S; vec3 red=vec3(.66,.105,.06);
    float gr=.62+.55*vnoise(P*.55);
    if(uTrail>0.){ vec2 A=uYou.xy*S,B=uTo*S,Q=mix(A,B,.5)+vec2(-(B.y-A.y),B.x-A.x)*.16; float best=1e4,bt=0.; vec2 l=A; for(int i=1;i<=18;i++){ float t=float(i)/18.; vec2 n=mix(mix(A,Q,t),mix(Q,B,t),t); vec2 e=n-l,o=P-l; float f=clamp(dot(o,e)/max(dot(e,e),1e-3),0.,1.),d=length(o-e*f); if(d<best){ best=d; bt=(float(i)-1.+f)/18.; } l=n; } float L=length(B-A)*1.06; float dash=smoothstep(.32,.40,abs(fract(bt*L/40.)-.5)*1.4+.05); float ink=smoothstep(6.6,4.2,best+vnoise(P*.12)*2.)*step(bt,uTrail)*max(1.-dash,0.)*step(34.,length(P-A))*step(54.,length(P-B)); p=mix(p,red,ink*gr*.95);
      // the place, ringed twice by hand
      vec2 o=P-B; float an=atan(o.y,o.x)/6.2831853+.5, rr=length(o*vec2(1.,1.06)); float r1=62.+5.*sin(an*9.)+an*7., r2=70.+4.*sin(an*7.+2.)-an*9.; float ring=max(smoothstep(4.4,2.4,abs(rr-r1))*step(an,uSeal*2.),smoothstep(3.8,2.,abs(rr-r2))*step(an,uSeal*2.-1.)); p=mix(p,red,ring*gr); p*=mix(vec3(1.),vec3(1.10,1.05,.94),uSeal*smoothstep(62.,40.,rr)); }
    // you are here
    vec2 y=(k-uYou.xy)*S; float cs=cos(uYou.z),sn=sin(uYou.z); vec2 f=-vec2(cs*y.x+sn*y.y,-sn*y.x+cs*y.y); float beat=fract(uT*.7), pul=smoothstep(3.6,1.4,abs(length(y)-(20.+46.*beat)))*(1.-beat); float arrow=max(abs(f.x)*1.75+f.y*.92-20.,-f.y*1.-15.+abs(f.x)*-.62); float edge=smoothstep(5.5,3.5,arrow), fill=smoothstep(1.,-1.,arrow); p=mix(p,red,pul*.8); p=mix(p,vec3(.95,.89,.74),edge); p=mix(p,red*(.95+.25*step(0.,f.x)),fill);
    c=mix(c,c*p*1.06,m.g); }
  // the needle in the little compass
  vec2 d=uv-uC.xy; float det=uC.z*uCx.y-uC.w*uCx.x; vec2 n=vec2(d.x*uCx.y-d.y*uCx.x,uC.z*d.y-uC.w*d.x)/det; float r=length(n); if(r<.95){ float a=uNorth; vec2 g=mat2(cos(a),sin(a),-sin(a),cos(a))*n, g2=mat2(cos(a),sin(a),-sin(a),cos(a))*(n-vec2(.05,-.06)); 
    #define DART(p) max(abs(p.x)-.115*(1.-abs(p.y)/.70),abs(p.y)-.70)
    c*=1.-.45*smoothstep(.05,-.04,DART(g2)); float w=fwidth(r); c=mix(c,(g.y>0.?vec3(.70,.13,.08):vec3(.23,.22,.20))*(g.x>0.?1.25:.8),smoothstep(w,-w,DART(g))); c=mix(c,vec3(.80,.62,.30),smoothstep(w,-w,r-.075)); }
  c*=uLamp*vec3(1.,.985,.96); c+=(h21(vUv*811.+fract(uT)*37.)-.5)*.030; float a=m.r; O=vec4(max(c,0.)*a,a);
}`;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), ease = (t: number) => 1 - (1 - t) ** 3;

/** The harbour chart on its board, in her two hands. */
export class Chart {
  /** What is on the board: the harbour on paper, or the baths in little stones. */
  slab = false; readonly mosaic = new Mosaic(); private stones: WebGLTexture[] = []; private grow = 1; private tide = 0;
  zoom = 1; cx = 0.5; cy = 0.5; pick: Place | null = null; you = { s: 0, t: 0, yaw: 0, below: false }; calm = false; up = 0; private z = 1; private x = 0.5; private y = 0.5; private want: 0 | 1 = 0; private t = 0; private trail = 0; private north = 0.6; private spin = 0; private tex: WebGLTexture[] = []; private toChart: number[]; private toPlate: number[]; private view = [1, 0, 0, 0, 1, 0, 0, 0, 1]; ready = false;
  constructor(private st: Stage) { const c: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]]; this.toChart = plane(quad(art.paper), c); this.toPlate = plane(c, quad(art.paper)); }
  async load() { this.tex = await Promise.all([this.st.picture(plateUrl), this.st.picture(maskUrl), this.st.picture(chartUrl)]); this.ready = true; }
  open() { this.want = 1; this.pick = null; this.zoom = 1; this.trail = 0; this.home(); this.x = this.cx; this.y = this.cy; this.z = 1; this.spin = 9; this.north = 1.4; }
  get places(): Place[] { return this.slab ? this.mosaic.places : PLACES; }
  /** Puts the baths on the board, or with nothing the harbour again. */
  lay(p: Plan | null) { this.slab = !!p; if (!p) return; const was = this.mosaic.plan; this.mosaic.update(p); this.grow = this.mosaic.fresh && !this.calm ? 0 : 1; if (was?.seed !== p.seed) this.tide = 0; this.stones = [this.mosaic.paint, this.mosaic.lie].map((c, i) => this.st.texture(c, this.stones[i])); }
  close() { this.want = 0; this.pick = null; }
  get gone() { return this.want === 0 && this.up <= 0; }
  /** Screen heights the plate covers at rest: the paper fills a phone's width, or a wide screen's height. */
  private get size() { return Math.max(0.75 / 0.489 * this.st.aspect < 1.2 ? (0.75 / 0.489) * this.st.aspect : 0, this.st.aspect > 0.62 ? 1.2 : 0); }
  private home() { const k = 1 / this.size; this.cx = 0.5; this.cy = this.st.aspect > 0.75 ? 0.045 + 0.5 * k : Math.min(0.5, 1 - 0.5 * k); }
  choose(p: Place | null) { this.pick = p; this.trail = 0; if (!p) { this.zoom = 1; this.home(); return; } const [u, v] = through(this.toPlate, ...p.seal), tall = this.st.aspect < 0.75; this.zoom = tall ? 1.72 : 1.3; const k = 1 / (this.size * this.zoom); this.cx = tall ? 0.5 + (u - 0.5) * 0.55 : u + 0.16 * this.st.aspect * k; this.cy = v + (tall ? 0.10 : 0.02) * k; }
  drag(dx: number, dy: number) { const k = 1 / (this.size * this.zoom); this.cx = clamp(this.cx - dx * this.st.aspect * k, 0.25, 0.75); this.cy = clamp(this.cy - dy * k, 0.08, 0.80); }
  pinch(f: number) { this.zoom = clamp(this.zoom * f, 1, 3); if (this.zoom === 1) this.home(); }
  /** Chart point (0 to 1) to screen point (0 to 1). */
  screen(p: readonly [number, number]): [number, number] { const [u, v] = through(this.toPlate, p[0], p[1]), m = this.view, a = m[0]!, b = m[3]!, c = m[1]!, d = m[4]!, x = u - m[6]!, y = v - m[7]!, det = a * d - b * c; return [(x * d - b * y) / det, (a * y - c * x) / det]; }
  get here(): [number, number] { return this.slab ? this.mosaic.you : onChart(this.you.s, this.you.t); }
  draw(dt: number) {
    if (!this.ready) return; this.t += dt; this.up = clamp(this.up + (this.want ? dt / 0.62 : -dt / 0.36), 0, 1); const t = this.t, f = 1 - Math.exp(-dt * 7), u = t; this.z += (this.zoom - this.z) * f; this.x += (this.cx - this.x) * f; this.y += (this.cy - this.y) * f; if (this.pick) this.trail = Math.min(1, this.trail + dt / 0.75);
    const e = this.calm ? (this.want || this.up > 0 ? 1 : 0) : this.want ? ease(this.up) : this.up * this.up, rot = (1 - e) * -0.34 + 0.0055 * Math.sin(u * 0.83), k = 1 / (this.size * this.z), ca = Math.cos(rot), sa = Math.sin(rot), A = this.st.aspect, X = this.x + 0.0022 * Math.sin(u * 0.61), Y = this.y + 0.0030 * Math.sin(u * 0.97) - (1 - e) * 1.05 * k * this.size;
    this.view = [A * ca * k, A * sa * k, 0, -sa * k, ca * k, 0, X - (0.5 * A * ca - 0.5 * sa) * k, Y - (0.5 * A * sa + 0.5 * ca) * k, 1];
    this.spin += (-this.north * 16 - this.spin * 1.5) * Math.min(dt, 0.03) + (dice(Math.floor(t * 3)) - 0.5) * 0.10; this.north += this.spin * Math.min(dt, 0.03);
    const { gl } = this.st, c = art.compass, h = this.here; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (this.slab) {
      const p = this.mosaic.plan, F = this.mosaic.fresh; if (this.up > 0.7) { this.grow = Math.min(1, this.grow + dt / 1.5); this.tide += (Math.min(1, p.tide) - this.tide) * Math.min(1, dt * 1.6); } else if (this.calm) this.tide = p.tide;
      this.st.draw('slab', SLAB, { uPlate: this.tex[0]!, uMask: this.tex[1]!, uPaint: this.stones[0]!, uLie: this.stones[1]!, uView: this.view, uH: this.toChart, uYou: [h[0], h[1], this.you.yaw, 0], uTo: this.pick ? [...this.pick.seal] : [0, 0], uSeal: this.pick ? ease(this.trail) : 0, uFresh: F ? [...F, 0] : [0, 0, 0, 0], uGrow: this.grow, uTide: this.tide, uLight: [0.42 + 0.34 * Math.sin(t * 0.43), 0.55 + 0.42 * Math.sin(t * 0.29 + 1)], uLamp: 1.03 + 0.03 * Math.sin(t * 7.3) * Math.sin(t * 2.9), uT: t }); gl.disable(gl.BLEND); return;
    }
    this.st.draw('chart', FRAG, { uPlate: this.tex[0]!, uMask: this.tex[1]!, uChart: this.tex[2]!, uView: this.view, uH: this.toChart, uC: [c[0]!, c[1]!, c[4]! - c[0]!, c[5]! - c[1]!], uCx: [c[2]! - c[0]!, c[3]! - c[1]!], uNorth: this.north, uYou: [h[0], h[1], this.you.yaw, 0], uTo: this.pick ? [...this.pick.seal] : [0, 0], uTrail: this.pick ? ease(this.trail) : 0, uSeal: this.pick ? clamp(this.trail * 2 - 0.7, 0, 1) : 0, uLamp: 1.03 + 0.03 * Math.sin(t * 7.3) * Math.sin(t * 2.9), uT: t }); gl.disable(gl.BLEND);
  }
  /** The place nearest a point of the screen, if a fingertip could mean it. */
  under(x: number, y: number, reach: number): Place | null { let best: Place | null = null, d = reach; for (const p of this.places) { const [a, b] = this.screen(p.seal), e = Math.hypot((a - x) * innerWidth, (b - y) * innerHeight); if (e < d) { d = e; best = p; } } return best; }
}
