// =====================================================================
// 11l. THE EMBER: a short dash that leaves a burning line of light.
//      The line lights what it passes, crosses gaps between two lamps, and wakes doors that once answered to fire.
// =====================================================================
const TRAIL_N = 26;
class Trail {                                                     // one burning line: a glow on the ground and a low hedge of flame above it
  constructor() {
    const g = this.g = new THREE.BufferGeometry(), n = TRAIL_N + 1; this.p = new Float32Array(n * 4 * 3); const q = new Float32Array(n * 4 * 3), I = [];
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const v = (i * 4 + k) * 3; q[v] = i / TRAIL_N; q[v + 1] = k & 1 ? 1 : -1; q[v + 2] = k > 1 ? 1 : 0; if (i < TRAIL_N && !(k & 1)) { const a = i * 4 + k; I.push(a, a + 1, a + 5, a, a + 5, a + 4); } }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aQ', new THREE.BufferAttribute(q, 3)); g.setIndex(I); this.u = { uAge: { value: 9 }, uL: { value: new THREE.Vector4(3, .23, FT.dash.burn, 0) } };
    this.m = new THREE.ShaderMaterial({ ...FXBASE, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, uniforms: { ...U, ...S, ...this.u },
      vertexShader: `attribute vec3 aQ; varying vec3 q; varying vec3 vP; void main(){ q=aQ; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      // uL = length, seconds it takes to be drawn, seconds it burns, seed
      fragmentShader: `varying vec3 q; varying vec3 vP; uniform float uAge; uniform vec4 uL;` + GLSL_COMMON + GLSL_SCREEN + GLSL_SOFT + /* glsl */`
      void main(){ float s=q.x*uL.x, age=uAge-q.x*uL.y; if(age<0.) discard; float t=uTime, n=texture(tNoise,vec2(s*.13+uL.w,t*.05)).r, n2=texture(tNoise,vec2(s*.42+uL.w,t*.13)).g;
        float left=1.-smoothstep(uL.z*.45,uL.z,age+(n-.5)*1.3), heat=left*(1.+1.6*exp(-age*9.)), ends=smoothstep(0.,.05,q.x)*smoothstep(1.,.97,q.x); vec3 c=vec3(0.); float a=0.;
        if(q.z<.5){ float x=q.y*.42+(n-.5)*.05; float core=exp(-x*x*mix(5200.,1500.,exp(-age*7.))), bed=exp(-x*x*150.), wide=exp(-x*x*22.); float coal=smoothstep(.30,.62,n2+left*.18);
          c=vec3(1.,.62,.25)*core*9.*heat*(.35+.9*coal)+vec3(1.,.40,.10)*bed*.85*heat*(.4+.8*coal)+vec3(1.,.44,.13)*wide*.16*heat; a=bed*.35*left; c*=ends*softDepth(vP,.10); a*=ends; }
        else { float h=q.y*.5+.5, f=texture(tNoise,vec2(s*.55+uL.w,h*.16-t*.40)).r-.5, f2=texture(tNoise,vec2(s*1.5+uL.w,h*.30-t*.75)).r-.5; float top=(.16+.80*smoothstep(.25,.75,n2+f*.6))*mix(.45,1.,exp(-age*3.))*sqrt(max(left,0.)); float d=top-h+(f*.9+f2*.5)*h;
          float b=smoothstep(0.,.20,d)*smoothstep(0.,.04,h); c=mix(vec3(1.,.17,.02)*2.6,mix(vec3(1.,.46,.12)*5.5,vec3(1.,.82,.50)*10.,smoothstep(.35,.75,d)),smoothstep(.04,.30,d))*b*ends*heat; a=b*.55*ends*left; float k=softDepth(vP,.05); c*=k; a*=k; }
        gl_FragColor=vec4(c,sat(a)); }` });
    this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 4; this.o.visible = false; this.age = 99; this.a = V3(); this.b = V3();
  }
  lay(ax, ay, az, bx, by, bz, floor, time, burn, seed) {
    const p = this.p, L = Math.hypot(bx - ax, bz - az) || 1, rx = (bz - az) / L, rz = -(bx - ax) / L; for (let i = 0; i <= TRAIL_N; i++) { const t = i / TRAIL_N, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = Math.max(floor(x, z, lerp(ay, by, t)), U.uWaterY.value + .015) + .022, w = .42; const k = i * 12; p.set([x - rx * w, y, z - rz * w, x + rx * w, y, z + rz * w, x, y - .01, z, x, y + .46, z], k); }
    this.g.attributes.position.needsUpdate = true; this.u.uL.value.set(L, time, burn, seed); this.age = 0; this.burn = burn; this.time = time; this.a.set(ax, ay, az); this.b.set(bx, by, bz);
  }
  get power() { return this.age > this.burn ? 0 : Math.min(1, this.age * 12) * (1 - sstep(this.burn * .40, this.burn, this.age)); }
}
class Ember {
  constructor(D, world) {
    this.D = D; this.w = world; this.lines = Array.from({ length: 4 }, () => new Trail()); this.n = 0; this.R = RNG(77); this.sparkT = 0; this.t = 0; this.had = 0; this.vowT = -1; D.ember = false; D.leaps = () => { const z = world.z[world.at]; return [...(z && z.data.leaps || []), ...(this.more || [])]; }; D.dash = F => this.start(F);
    this.haloP = V3(0, -99, 0); this.halo = makeHalo(this.haloP, 1.9, V3(1, .56, .19), .5); for (const l of this.lines) fx.add(l.o); fx.add(this.halo); U.uTrA.value.forEach(v => v.set(0, -999, 0, 0));
  }
  // the courier has just leapt: the line is laid along the whole way it will take
  start(F) {
    const m = this.D.m, nav = m.nav, l = this.lines[this.n++ % this.lines.length]; let bx, bz, by; if (F.leap) { bx = F.leap.x1; bz = F.leap.z1; by = F.leap.y1; } else { const p = { x: m.p.x, z: m.p.z }, k = 32; for (let i = 0; i < k; i++) { const x = p.x, z = p.z; p.x += F.ax * F.dashD / k; p.z += F.az * F.dashD / k; if (nav.resolve(p) && Math.hypot(p.x - x, p.z - z) < .4 * F.dashD / k) break; } bx = p.x; bz = p.z; by = nav.bil(nav.body, bx, bz); }
    const X = F.leap, floor = X ? (x, z, y) => y - .02 : (x, z, y) => { const i = nav.idx(x, z); return nav.ok[i] ? nav.bil(nav.body, x, z) : y; }; l.lay(m.p.x, m.y, m.p.z, bx, by, bz, floor, F.dashK, FT.dash.burn, this.R() * 9); this.w.ignite(m.p.x, m.p.z, bx, bz, F.ax, F.az, m.y);
  }
  give(o, n, gold = true) { for (let i = 0; i < n; i++) { const a = i / n * TAU; this.D.embers.push({ x: o.x + Math.cos(a) * .10, y: o.y, z: o.z + Math.sin(a) * .10, vx: Math.cos(a) * 1.5, vy: 1.4 + this.R(), vz: Math.sin(a) * 1.5, t: -i * .05, w: .5 + this.R() * .4, give: .34 }); } }
  step(dt, m) {
    this.t += dt; const w = this.w, D = this.D, R = this.R, bits = traces.bits; for (const l of this.lines) { l.age += dt; if (l.power > .2 && R() < .5 * l.power) { const t = R(); bits.add(2, lerp(l.a.x, l.b.x, t), lerp(l.a.y, l.b.y, t) + .15, lerp(l.a.z, l.b.z, t), (R() - .5) * .3, .5 + R() * .8, (R() - .5) * .3, .016, .5 + R() * .6, 1); } }
    // the ember in its bronze hand
    const C = w.z.C, e = C && C.data.ember; this.wait = 0; if (e && !D.ember && 'BC'.includes(w.at)) { const d = Math.hypot(m.p.x - e.x, m.p.z - e.z); this.wait = 1; if (R() < .16) bits.add(2, e.x + (R() - .5) * .2, e.y + .1, e.z + (R() - .5) * .2, (R() - .5) * .3, .4 + R() * .5, (R() - .5) * .3, .014, .9, 1); if (d < 1.12 && Math.abs(m.y - e.foot) < .6 && !D.down) { D.ember = true; this.had = this.t; this.give(e, 9); D.lamp.warm = 1; D.kick(0, 0, 0, .35); D.flash(e.x, e.y, e.z, HOT, 5, .3, 5); w.ev.push({ type: 'ember', x: e.x, y: e.y, z: e.z }); } }
    // the light that was never let go
    const Dz = w.z.D, v = Dz && Dz.data.vow; if (v && !w.vow && w.room && Math.hypot(m.p.x - v.x, m.p.z - v.z) < 1.25 && !D.down) { w.vow = true; w.vowT = 0; D.lamp.max = FT.light + 1; this.give(v, 12); D.lamp.warm = 1; D.kick(0, 0, 0, .3); w.ev.push({ type: 'vow', x: v.x, y: v.y, z: v.z }); }
    // where a gap can be crossed, sparks already drift from lamp to lamp
    if (D.ember) for (const l of D.leaps()) { const d = Math.min(Math.hypot(l.a[0] - m.p.x, l.a[1] - m.p.z), Math.hypot(l.b[0] - m.p.x, l.b[1] - m.p.z)); if (d < 6 && R() < .45) { const f = Math.hypot(l.a[0] - m.p.x, l.a[1] - m.p.z) < Math.hypot(l.b[0] - m.p.x, l.b[1] - m.p.z), p = f ? l.a : l.b, q = f ? l.b : l.a, t = R() * .8, L = Math.hypot(q[0] - p[0], q[1] - p[1]); bits.add(2, lerp(p[0], q[0], t) + (R() - .5) * .22, l.y + .16 + .3 * Math.sin(Math.PI * t) + R() * .1, lerp(p[1], q[1], t) + (R() - .5) * .22, (q[0] - p[0]) / L * 1.5, .25, (q[1] - p[1]) / L * 1.5, .017, .8, 1); } }
    // the dash burns what it passes through
    const F = m.ft; if (F.act === 'dash') for (const f of D.marks()) { if (f.dead || F.hits.has(f) || Math.abs(f.y - m.y) > .9) continue; const dx = f.p.x - m.p.x, dz = f.p.z - m.p.z, d = Math.hypot(dx, dz) || 1; if (d < f.k.r + .34) { F.hits.add(f); D.land(f, 0, F.ax, F.az, dx / d, dz / d); } }
  }
  show() {
    const A = U.uTrA.value, B = U.uTrB.value, L = [...this.lines].sort((a, b) => a.age - b.age); for (const l of this.lines) { l.o.visible = l.age < l.burn + .3; l.u.uAge.value = l.age; } for (let i = 0; i < 2; i++) { const l = L[i], k = l.power; if (k <= 0) { A[i].set(0, -999, 0, 0); continue; } const h = clamp(l.age / l.time), f = .9 + .1 * Math.sin(this.t * 17 + i); A[i].set(l.a.x, l.a.y + .20, l.a.z, k * f); B[i].set(lerp(l.a.x, l.b.x, h), lerp(l.a.y, l.b.y, h) + .20, lerp(l.a.z, l.b.z, h), 3.4); }
    const C = this.w.z.C, e = C && C.data.ember; this.D.aux = null; if (this.wait && e) { const p = .85 + .15 * Math.sin(this.t * 2.1); this.haloP.set(e.x, e.y + .05, e.z); this.halo.material.uniforms.uK.value = .55 * p; this.D.aux = { x: e.x, y: e.y + .12, z: e.z, r: 3.6, k: 1.5 * p }; } else this.haloP.set(0, -99, 0); if (this.w.vow && this.w.room) this.D.aux = { x: 34.75, y: 2.75, z: -30.6, r: 4.6, k: 1.3 * sstep(.5, 3, this.w.vowT) * (.92 + .08 * Math.sin(this.t * 5.1)) }; this.halo.visible = !!this.wait;
  }
}
