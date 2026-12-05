// Particles (blood clouds, bubbles, sparks, splashes, ink), shock spheres, floating text.
import * as THREE from 'three';

class Particles {
  constructor(scene, max, additive) {
    this.max = max;
    this.n = 0;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.kind = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aKind', new THREE.BufferAttribute(this.kind, 1).setUsage(THREE.DynamicDrawUsage));
    this.u = { uPx: { value: 1 }, uFogColor: { value: new THREE.Color() }, uFogDensity: { value: 0.01 } };
    const m = new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: /* glsl */`
        attribute float aSize; attribute float aAlpha; attribute float aKind;
        uniform float uPx; varying vec3 vC; varying float vA; varying float vK; varying float vD;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vD = -mv.z; vC = color; vA = aAlpha; vK = aKind;
          gl_PointSize = aSize * uPx * 420.0 / max(vD, 0.5);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uFogColor; uniform float uFogDensity;
        varying vec3 vC; varying float vA; varying float vK; varying float vD;
        void main(){
          vec2 p = gl_PointCoord - 0.5; float d = length(p);
          float a;
          if (vK < 0.5) { // soft cloud
            float n = sin(p.x * 13.0 + vA * 7.0) * sin(p.y * 11.0 - vA * 5.0) * 0.12;
            a = smoothstep(0.5, 0.05, d + n);
          } else if (vK < 1.5) { // bubble ring
            a = smoothstep(0.5, 0.42, d) * (0.35 + smoothstep(0.3, 0.45, d)) + smoothstep(0.2, 0.0, length(p + vec2(0.15, 0.15))) * 0.8;
          } else { // hard glow dot
            a = smoothstep(0.5, 0.0, d); a *= a;
          }
          a *= vA;
          if (a < 0.003) discard;
          float f = 1.0 - exp(-pow(uFogDensity * vD, 2.0));
          vec3 c = mix(vC, uFogColor, f * 0.85);
          gl_FragColor = vec4(c, a * (1.0 - f * 0.6));
        }`,
      vertexColors: true,
    });
    this.points = new THREE.Points(g, m);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 8 : 7;
    scene.add(this.points);
    // sim state
    this.vel = new Float32Array(max * 3);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.s0 = new Float32Array(max); this.s1 = new Float32Array(max);
    this.a0 = new Float32Array(max);
    this.drag = new Float32Array(max);
    this.grav = new Float32Array(max);
  }
  spawn(x, y, z, vx, vy, vz, life, s0, s1, a0, r, g, b, kind = 0, drag = 1.5, grav = 0) {
    let i = this.n < this.max ? this.n++ : (Math.random() * this.max) | 0;
    const i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z;
    this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    this.col[i3] = r; this.col[i3 + 1] = g; this.col[i3 + 2] = b;
    this.life[i] = life; this.maxLife[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.a0[i] = a0;
    this.kind[i] = kind; this.drag[i] = drag; this.grav[i] = grav;
  }
  update(dt) {
    let i = 0;
    while (i < this.n) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        // swap-remove
        const j = --this.n;
        if (i !== j) {
          for (let k = 0; k < 3; k++) { this.pos[i * 3 + k] = this.pos[j * 3 + k]; this.vel[i * 3 + k] = this.vel[j * 3 + k]; this.col[i * 3 + k] = this.col[j * 3 + k]; }
          this.life[i] = this.life[j]; this.maxLife[i] = this.maxLife[j]; this.s0[i] = this.s0[j]; this.s1[i] = this.s1[j]; this.a0[i] = this.a0[j];
          this.kind[i] = this.kind[j]; this.drag[i] = this.drag[j]; this.grav[i] = this.grav[j];
        }
        continue;
      }
      const i3 = i * 3;
      const dk = Math.exp(-this.drag[i] * dt);
      this.vel[i3] *= dk; this.vel[i3 + 1] = this.vel[i3 + 1] * dk + this.grav[i] * dt; this.vel[i3 + 2] *= dk;
      this.pos[i3] += this.vel[i3] * dt; this.pos[i3 + 1] += this.vel[i3 + 1] * dt; this.pos[i3 + 2] += this.vel[i3 + 2] * dt;
      if (this.kind[i] === 1 && this.pos[i3 + 1] > -0.1) this.life[i] = 0; // bubbles pop at the surface
      const t = 1 - this.life[i] / this.maxLife[i];
      this.size[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * Math.sqrt(t);
      this.alpha[i] = this.a0[i] * (t < 0.1 ? t / 0.1 : 1 - Math.pow((t - 0.1) / 0.9, 1.5));
      i++;
    }
    const g = this.points.geometry;
    g.setDrawRange(0, this.n);
    for (const k of ['position', 'color', 'aSize', 'aAlpha', 'aKind']) g.getAttribute(k).needsUpdate = true;
  }
}

export class FX {
  constructor(scene, camera) {
    this.scene = scene; this.camera = camera;
    this.soft = new Particles(scene, 3500, false);
    this.glow = new Particles(scene, 3000, true);
    this.shocks = [];
    this.layer = document.getElementById('fx-layer');
    this.texts = [];
    this.v = new THREE.Vector3();
  }
  setFog(color, density, px) {
    for (const p of [this.soft, this.glow]) { p.u.uFogColor.value.copy(color); p.u.uFogDensity.value = density; p.u.uPx.value = px; }
  }
  blood(p, scale = 1, count = 14, dir = null) {
    for (let i = 0; i < count; i++) {
      const s = scale * (0.6 + Math.random() * 0.8);
      const vx = (Math.random() - 0.5) * 2.4 * scale + (dir ? dir.x * 2 * scale : 0);
      const vy = (Math.random() - 0.5) * 2.0 * scale + (dir ? dir.y * 2 * scale : 0);
      const vz = (Math.random() - 0.5) * 2.4 * scale + (dir ? dir.z * 2 * scale : 0);
      const dark = 0.55 + Math.random() * 0.35;
      this.soft.spawn(p.x + (Math.random() - 0.5) * scale * 0.5, p.y + (Math.random() - 0.5) * scale * 0.5, p.z + (Math.random() - 0.5) * scale * 0.5,
        vx, vy, vz, 2.2 + Math.random() * 2.5, s * 0.4, s * (2.2 + Math.random() * 1.6), 0.75, 0.42 * dark, 0.02, 0.03 * dark, 0, 1.2, 0.05);
    }
    // a few bright droplets
    for (let i = 0; i < count / 3; i++) {
      this.soft.spawn(p.x, p.y, p.z, (Math.random() - 0.5) * 6 * scale, (Math.random() - 0.3) * 5 * scale, (Math.random() - 0.5) * 6 * scale, 0.8 + Math.random() * 0.5, scale * 0.12, scale * 0.25, 0.9, 0.6, 0.03, 0.04, 2, 3, -2);
    }
  }
  ink(p, scale = 1) {
    for (let i = 0; i < 28; i++) {
      const s = scale * (1 + Math.random());
      this.soft.spawn(p.x, p.y, p.z, (Math.random() - 0.5) * 5 * scale, (Math.random() - 0.5) * 4 * scale, (Math.random() - 0.5) * 5 * scale, 4 + Math.random() * 3, s, s * 5, 0.95, 0.02, 0.02, 0.04, 0, 1.0, 0);
    }
  }
  bubbles(p, n = 6, spread = 0.5, scale = 1) {
    for (let i = 0; i < n; i++) {
      this.glow.spawn(p.x + (Math.random() - 0.5) * spread, p.y + (Math.random() - 0.5) * spread, p.z + (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 1.2, (Math.random() - 0.5) * 0.6, 1.5 + Math.random() * 2.5, 0.05 * scale, 0.12 * scale, 0.45, 0.75, 0.9, 1.0, 1, 0.4, 2.5);
    }
  }
  wake(p, dir, scale, n = 2) {
    for (let i = 0; i < n; i++) {
      this.glow.spawn(p.x + (Math.random() - 0.5) * scale * 0.3, p.y + (Math.random() - 0.5) * scale * 0.3, p.z + (Math.random() - 0.5) * scale * 0.3,
        -dir.x * 2 + (Math.random() - 0.5), -dir.y * 2 + Math.random() * 0.8, -dir.z * 2 + (Math.random() - 0.5), 0.8 + Math.random(), 0.03 * scale + 0.02, 0.09 * scale + 0.04, 0.4, 0.8, 0.92, 1, 1, 1.5, 2);
    }
  }
  sparks(p, color, n = 14, speed = 6, size = 0.15, life = 0.6) {
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(speed * (0.4 + Math.random() * 0.8));
      this.glow.spawn(p.x, p.y, p.z, v.x, v.y, v.z, life * (0.6 + Math.random() * 0.8), size, size * 0.3, 1, c.r, c.g, c.b, 2, 3, 0);
    }
  }
  pickupGlow(p, color, size = 0.6) {
    const c = new THREE.Color(color);
    this.glow.spawn(p.x, p.y, p.z, 0, 0.5, 0, 0.35, size, size * 2.5, 0.9, c.r, c.g, c.b, 2, 2, 0);
  }
  splash(p, scale = 1) {
    for (let i = 0; i < 40 * Math.min(2, scale); i++) {
      const a = Math.random() * Math.PI * 2, sp = (1 + Math.random() * 4) * scale;
      this.glow.spawn(p.x + Math.cos(a) * scale * 0.5, 0.2, p.z + Math.sin(a) * scale * 0.5, Math.cos(a) * sp, (4 + Math.random() * 7) * Math.sqrt(scale), Math.sin(a) * sp, 1 + Math.random() * 0.8, 0.15 * scale, 0.5 * scale, 0.85, 0.92, 0.97, 1, 2, 0.4, -14);
    }
    for (let i = 0; i < 18; i++) {
      this.soft.spawn(p.x + (Math.random() - 0.5) * scale * 2, 0.3, p.z + (Math.random() - 0.5) * scale * 2, (Math.random() - 0.5) * 2, 0.6 + Math.random(), (Math.random() - 0.5) * 2, 1.5 + Math.random(), scale * 0.6, scale * 2.4, 0.5, 0.9, 0.96, 1, 0, 1.5, 0);
    }
    this.bubbles(new THREE.Vector3(p.x, -1.5, p.z), 30, scale * 2.5, scale);
  }
  sand(p, scale = 1) {
    for (let i = 0; i < 10; i++) this.soft.spawn(p.x, p.y, p.z, (Math.random() - 0.5) * 3 * scale, Math.random() * 1.5 * scale, (Math.random() - 0.5) * 3 * scale, 2 + Math.random() * 2, scale * 0.5, scale * 2.5, 0.4, 0.75, 0.7, 0.55, 0, 1.4, 0);
  }

  // expanding translucent sphere (shockwave / telegraph)
  shock(pos, radius, color, dur = 0.5, opts = {}) {
    let s = this.shocks.find((x) => !x.active);
    if (!s) {
      const m = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { uCol: { value: new THREE.Color() }, uA: { value: 1 } },
        vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
        fragmentShader: `uniform vec3 uCol; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(vN, vV)); f = pow(f, 2.5); gl_FragColor = vec4(uCol * (f + 0.05) * uA, 1.0); }`,
      });
      s = { mesh: new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m), active: false };
      s.mesh.renderOrder = 9;
      this.scene.add(s.mesh);
      this.shocks.push(s);
    }
    s.active = true; s.t = 0; s.dur = dur; s.r = radius; s.grow = opts.grow ?? true; s.follow = opts.follow || null; s.base = opts.alpha ?? 1;
    s.mesh.visible = true; s.mesh.position.copy(pos);
    s.mesh.material.uniforms.uCol.value.set(color);
    s.mesh.scale.setScalar(s.grow ? 0.01 : radius);
    return s;
  }

  text(pos, str, cls = '', life = 0.9) {
    let el = this.texts.find((t) => !t.active);
    if (!el) {
      const d = document.createElement('div'); d.className = 'ftext'; this.layer.appendChild(d);
      el = { el: d, active: false }; this.texts.push(el);
    }
    el.active = true; el.t = 0; el.life = life; el.pos = pos.clone(); el.el.textContent = str;
    el.el.className = 'ftext ' + cls; el.el.style.display = 'block';
    el.dx = (Math.random() - 0.5) * 40;
    return el;
  }

  update(dt) {
    this.soft.update(dt); this.glow.update(dt);
    for (const s of this.shocks) {
      if (!s.active) continue;
      s.t += dt;
      const k = s.t / s.dur;
      if (k >= 1) { s.active = false; s.mesh.visible = false; continue; }
      if (s.follow) s.mesh.position.copy(s.follow);
      if (s.grow) s.mesh.scale.setScalar(Math.max(0.01, s.r * (1 - Math.pow(1 - k, 3))));
      s.mesh.material.uniforms.uA.value = s.base * (s.grow ? (1 - k) : (0.5 + 0.5 * Math.sin(s.t * 18)) * (k < 0.9 ? 1 : (1 - k) * 10));
    }
    const w = innerWidth, h = innerHeight;
    for (const t of this.texts) {
      if (!t.active) continue;
      t.t += dt;
      if (t.t > t.life) { t.active = false; t.el.style.display = 'none'; continue; }
      this.v.copy(t.pos).project(this.camera);
      if (this.v.z > 1) { t.el.style.display = 'none'; continue; }
      t.el.style.display = 'block';
      const x = (this.v.x * 0.5 + 0.5) * w + t.dx * (t.t / t.life), y = (-this.v.y * 0.5 + 0.5) * h - 60 * (t.t / t.life);
      const k = t.t / t.life;
      t.el.style.transform = `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${k < 0.12 ? 0.6 + k * 4 : 1.08 - k * 0.15})`;
      t.el.style.opacity = k < 0.7 ? 1 : (1 - k) / 0.3;
    }
  }
}
