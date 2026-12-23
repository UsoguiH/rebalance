import art from './art/menu.json';
import { NOISE, type Stage } from './stage';
import { UNDER } from './tide';
import { dice, held, plane, quad, through } from './plane';

const files = import.meta.glob<string>('./art/menu-*.webp', { eager: true, query: '?url', import: 'default' });
export type Order = 'wait' | 'ashore' | 'baths' | 'chart' | 'oda' | 'settings';
/** Clockwise round the dial, as painted by tools/intro/dial.py. */
export const ORDERS: { id: Order; name: string; tell: string }[] = [
  { id: 'wait', name: 'Stand by', tell: 'She is listening' }, { id: 'ashore', name: 'Ashore', tell: 'Saltside at dusk' }, { id: 'baths', name: 'Baths', tell: 'Below the tide' },
  { id: 'chart', name: 'Chart', tell: 'Hold the harbour in your hands' }, { id: 'oda', name: 'Oda Venn', tell: 'Come closer' }, { id: 'settings', name: 'Settings', tell: 'Sound and sight' }];
const FRAG = NOISE + UNDER + `
uniform sampler2D uA,uB; uniform mat3 uH; uniform vec4 uFit; uniform vec2 uGhost,uSlip; uniform float uHaunt,uTear,uSplit,uSeed,uStretch,uFlick,uLever,uNeedle,uLit,uDim,uAspect,uGone;
vec3 at(vec2 q){ return texture(uA,q*uFit.xy+uFit.zw).rgb; }
void main(){
  vec2 q=under(vUv); float band=floor(q.y*17.+uSeed*3.), hb=h21(vec2(band,uSeed)); q.x+=(hb-.5)*.30*uTear*step(.62,h21(vec2(band+4.,uSeed)));
  q=(q-.5)*vec2(1.,1./uStretch)+.5+uSlip; vec2 uv=q*uFit.xy+uFit.zw;
  // the water in the helmet never quite stands still
  vec3 soft=textureLod(uA,uv,4.).rgb; float sea=smoothstep(.015,.11,min(soft.g,soft.b)-soft.r); vec2 wob=vec2(vnoise(uv*vec2(26.,14.)+uT*vec2(.5,.9)),vnoise(uv*vec2(15.,30.)-uT*vec2(.7,.4)))-.5; vec2 e=q+wob*sea*.020;
  vec3 c=vec3(at(e+vec2(uSplit,0.)).r,at(e).g,at(e-vec2(uSplit,0.)).b); c*=1.+sea*(vnoise(uv*vec2(30.,12.)+vec2(uT*.8,uT*1.6))-.5)*.55;
  if(uHaunt>0.){ vec3 g=vec3(0.); for(int i=0;i<7;i++){ float k=float(i)/6.-.5; g+=texture(uB,(q+uGhost+vec2(0.,k*.20*uHaunt))*uFit.xy+uFit.zw).rgb; } c=c*(1.-.45*uHaunt)+g/7.*.85*uHaunt; }
  float lum=dot(c,vec3(.3,.55,.15)); c*=1.+uFlick*smoothstep(.10,.75,lum)*vec3(1.,.93,.82);
  // the dial: the chosen order warms up, and a red needle gives the answer
  vec3 hd=uH*vec3(uv,1.); vec2 d=hd.xy/hd.z; float r=length(d);
  if(r<1.02){ float a=atan(d.x,d.y), da=abs(mod(a-uLever*1.0471976+3.14159265,6.2831853)-3.14159265); float s=smoothstep(.54,.44,da)*smoothstep(.36,.44,r)*smoothstep(.97,.92,r); c*=mix(vec3(1.),vec3(1.65,1.36,.98),s*uLit); c*=1.-.22*uLit*(1.-s)*smoothstep(1.,.9,r);
    float na=uNeedle*6.2831853; mat2 m=mat2(cos(na),sin(na),-sin(na),cos(na)); vec2 n=m*d, sh=m*(d-vec2(.022,-.030)); float L=textureLod(uA,uv,5.).g;
    #define TOOTH(p) max(max(p.y-.57,-p.y),abs(p.x)-mix(.040,.006,smoothstep(-.1,.55,p.y))-.030*smoothstep(.10,.05,abs(p.y-.40)))
    float w=fwidth(r)*1.2; c*=1.-.45*smoothstep(.02,-.02,TOOTH(sh)); float k=smoothstep(w,-w,TOOTH(n))*smoothstep(.125,.15,length(d-vec2(.0,.01))); vec3 red=vec3(.74,.17,.11)*(.55+1.1*L)*(1.+.55*smoothstep(.0,.03,n.x)); c=mix(c,red,k); }
  // breath of the harbour going past the lamp
  vec3 far=textureLod(uA,uv,6.).rgb; float mist=fbm2(vec2(q.x*uAspect,q.y)*2.6+vec2(uT*.05,uT*.035))*fbm2(vec2(q.x*uAspect,q.y)*5.-vec2(uT*.07,-uT*.05)); c+=far*mist*1.25+vec3(.10,.075,.045)*mist*.6;
  vec2 v=vUv-.5; c*=1.-.75*dot(v,v); c+=(h21(vUv*917.+fract(uT)*61.)-.5)*.055*(.35+lum); c*=uDim; O=vec4(max(c,0.)*(1.-uGone),1.-uGone);
}`;

/** The main menu: an engine-order telegraph at the end of the quay, and a diver who answers it. */
export class Menu {
  lever = 0; /** Where the red needle points, in turns. */ private needle = 0; private speed = 0; answer = 0; dim = 1; steam = 0; calm = false; busy = false; haunt = 0; private t = 0; private jolt = 0; private hit = 0; private shown = ''; private was = ''; private idle = 0; private turned = false; private wide: boolean | null = null; private pics = new Map<string, WebGLTexture>(); private toDial: number[] = []; private fit = [1, 1, 0, 0]; private beatWas = -1; ready = false;
  constructor(private st: Stage) {}
  private get set() { return this.st.aspect > 0.82 ? 'wide' : 'tall'; }
  private async plate(set: 'wide' | 'tall', i: number) { const k = `${set}-${i}`; if (!this.pics.has(k)) this.pics.set(k, await this.st.picture(files[`./art/menu-${k}.webp`]!)); }
  /** The first plate, then the rest while nobody is waiting for them. */
  async load() { const set = this.set; await this.plate(set, 0); this.frame(); this.shown = this.was = `${set}-0`; this.ready = true; for (const i of [1, 2, 3, 4, 5, 6]) await this.plate(set, i); }
  private frame() {
    const set = this.set; if (this.wide === (set === 'wide') && Math.abs(this.aspect - this.st.aspect) < 1e-4) return; if (this.wide !== null && this.wide !== (set === 'wide')) { void this.load().catch(() => {}); if (!this.pics.has(`${set}-0`)) return; this.shown = this.was = `${set}-${this.pics.has(`${set}-${this.lever}`) ? this.lever : 0}`; } this.wide = set === 'wide'; this.aspect = this.st.aspect;
    const a = art[set], pa = a.w / a.h, sa = this.aspect; let x = 1, y = 1; if (sa > pa) y = pa / sa; else x = sa / pa; this.fit = [x, y, (1 - x) * a.keep[0]!, (1 - y) * a.keep[1]!]; this.toDial = plane(quad(a.dial), [[-1, 1], [1, 1], [1, -1], [-1, -1]]);
  }
  private aspect = 0;
  /** The station under a point of the screen (0 to 1), or -1. */
  station(x: number, y: number) { const [u, v] = through(this.toDial, x * this.fit[0]! + this.fit[2]!, y * this.fit[1]! + this.fit[3]!), r = Math.hypot(u, v); if (r > 1.45 || r < 0.12) return -1; return Math.round((Math.atan2(u, v) / (Math.PI * 2)) * 6 + 6) % 6; }
  /** Throws the lever. Says whether it moved. */
  set to(i: number) { this.idle = 0; this.turned = false; if (i === this.lever) { this.jolt = Math.max(this.jolt, 0.4); return; } this.lever = i; this.jolt = 1; this.show(i); }
  private show(i: number) { const k = `${this.set}-${i}`; if (this.pics.has(k)) { this.was = this.shown; this.shown = k; this.hit = 1; } else void this.plate(this.set, i).then(() => { if (this.lever === i || i === 6) this.show(i); }).catch(() => {}); }
  wakeUp() { this.idle = 0; if (this.turned) { this.turned = false; this.show(this.lever); } }
  draw(dt: number, beat: number, tide = 0, gone = 0) {
    this.frame(); if (!this.pics.has(this.shown)) return; this.t += dt; const t = this.t, step = Math.floor(t * 13);
    // Left alone, she turns round to see who is there.
    if (this.lever === 0 && !this.busy && tide === 0 && this.dim === 1) { this.idle += dt; if (!this.turned && this.idle > 13) { this.turned = true; this.jolt = 1; this.show(6); } else if (this.turned && this.idle > 19) { this.turned = false; this.idle = 0; this.jolt = 0.7; this.show(0); } }
    const want = this.answer; let d = want - this.needle; d -= Math.round(d); this.speed += (d * 150 - this.speed * 13) * Math.min(dt, 0.033); this.needle += this.speed * Math.min(dt, 0.033); if (dt > 0.09) { this.needle += d * 0.5; this.speed = 0; }
    const q = Math.floor(beat * 4); if (q !== this.beatWas) { const s = q % 32; if (beat >= 0 && !this.calm) { if (s % 16 === 0 || s % 16 === 10) this.jolt = Math.max(this.jolt, 0.16); if (s === 28 || s === 14) this.jolt = Math.max(this.jolt, 0.55); } this.beatWas = q; }
    this.jolt = Math.max(0, this.jolt - dt * 2.9); this.hit = Math.max(0, this.hit - dt * 2.6); const j = this.calm ? 0 : this.jolt, on = j > 0.12, r = (n: number) => dice(step * 7 + n) - 0.5, back = this.hit > 0.55 && r(9) > 0.05 && !this.calm, u = held(t, 13);
    const z = 1.035 + 0.012 * Math.sin(u * 0.31), sx = 0.004 * Math.sin(u * 0.43) + (on ? r(1) * 0.05 * j : 0), sy = 0.004 * Math.sin(u * 0.57) + (on ? r(2) * 0.045 * j : 0), f = this.fit, lamp = 0.05 * Math.sin(t * 9.1) * Math.sin(t * 3.7) + (dice(Math.floor(t * 11)) > 0.93 ? -0.16 : 0) + this.hit * this.hit * 1.1 + (beat >= 0 ? 0.13 * Math.exp(-(beat % 1) * 5) : 0);
    this.st.draw('menu', FRAG, { uA: this.pics.get(back ? this.was : this.shown)!, uB: this.pics.get(back ? this.shown : this.was) ?? this.pics.get(this.shown)!, uH: this.toDial, uFit: [f[0]! / z, f[1]! / z, f[2]! + f[0]! * (0.5 - 0.5 / z), f[3]! + f[1]! * (0.5 - 0.5 / z)], uGhost: [r(3) * 0.16 * j, r(4) * 0.12 * j], uSlip: [sx, sy], uHaunt: on ? Math.min(1, j * 1.1) : 0, uTear: on ? j : 0, uSplit: this.calm ? 0 : 0.0007 + 0.010 * j, uSeed: step % 97, uStretch: on && r(5) > 0.2 ? 1 + 0.5 * j : 1, uFlick: lamp, uLever: this.lever, uNeedle: this.needle, uLit: this.lever === 0 ? 0 : 0.95, uDim: this.dim, uAspect: this.st.aspect, uT: t, uTide: tide, uGone: gone });
  }
}
