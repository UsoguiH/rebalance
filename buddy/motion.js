// Mascot: drives a Buddy with the motion captured from the reference animation (motion-data.js).
//
//   enter(x, y)    the captured arrival, 1:1: smeared swoop in from the top-right, the face sphere
//                  rolling, hover, stretched drop, damped bounce
//   walkTo(x, y)   the same arrival retargeted from wherever it stands to any point: the swoop path is
//                  rotated / scaled (mirrored if needed so it always dips downward), the smear and the
//                  sphere roll follow the new direction, then the captured drop + bounce land it
//   jumpIn(x, y)   the "jumping entry": a crouch, a spring straight up, a round curl over the top
//                  into the walk's smeared swoop (eased in from half speed), then the captured landing
//   blink()        captured blink
//   catchIt()      captured "look up, float, fall, impact pop + squint, settle"
//   grab / drag / release   "give him a spin": his face rolls round him like a ball under your
//                  finger, springs back with a jelly wobble (a blink first if you pulled it far), and a
//                  hard flick spins it round and round: X X eyes, then ^ ^, X X, and his eyes pop back
//   spinDemo()     the reference clip, played on its own (drag right, blink, back; flick down, spin...)
//   popIn(x, y)    a first appearance in place: a tiny dot pops up, bounces twice, then inflates into
//                  him with an elastic overshoot, a ripple and a burst of little dots; his eyes open last
//   BuddyLoop(frame, el)  runs frame(t, dt) every animation frame on his clock, and stops (clock too)
//                  while the tab is hidden or `el` is off screen, so nothing jumps when he comes back
//
// Positions are in pixels of the page; `radius` is the body radius in pixels (the reference was 72px).
(function () {
  'use strict';
  const M = window.BUDDY_MOTION;
  const { clamp, lerp } = window.BuddyRig;
  const F = { t: 0, x: 1, y: 2, s: 3, c: 4, ang: 5, side: 6, qx: 7, qy: 8, qz: 9, qw: 10, open: 11 };
  const TAU = Math.PI * 2;
  const reducedMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const seg01 = (x, a, b) => clamp((x - a) / (b - a));
  const Ease = window.BuddyRig.Ease;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

  // ---- quaternions [x, y, z, w]
  const qmul = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  const qconj = (q) => [-q[0], -q[1], -q[2], q[3]];
  function slerp(a, b, t) {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    if (d < 0) { b = b.map((v) => -v); d = -d; }
    if (d > 0.9995) { const r = a.map((v, i) => v + (b[i] - v) * t); const n = Math.hypot(...r); return r.map((v) => v / n); }
    const th = Math.acos(d), s = Math.sin(th), wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
    return a.map((v, i) => v * wa + b[i] * wb);
  }
  const qz = (ang) => [0, 0, Math.sin(ang / 2), Math.cos(ang / 2)];
  // conjugating a sphere rotation by a mirror across the screen's vertical axis (x -> -x)
  const qmirrorX = (q) => [q[0], -q[1], -q[2], q[3]];
  const I = [0, 0, 0, 1];
  // rotation vector (axis * angle) <-> quaternion
  const qexp = (v) => {
    const a = Math.hypot(v[0], v[1], v[2]);
    if (a < 1e-9) return I;
    const s = Math.sin(a / 2) / a;
    return [v[0] * s, v[1] * s, v[2] * s, Math.cos(a / 2)];
  };
  const qlog = (q) => {
    let [x, y, z, w] = q;
    if (w < 0) { x = -x; y = -y; z = -z; w = -w; }
    const sn = Math.hypot(x, y, z);
    if (sn < 1e-9) return [0, 0, 0];
    const a = 2 * Math.atan2(sn, w);
    return [(x / sn) * a, (y / sn) * a, (z / sn) * a];
  };
  const qnorm = (q) => { const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return q.map((v) => v / n); };
  // the part of a face rotation that moves the eyes across the sphere (no roll about the view axis)
  const swingOf = (q) => {
    const n = Math.hypot(q[2], q[3]) || 1, tw = [0, 0, q[2] / n, q[3] / n];
    return qmul(q, qconj(tw));
  };

  // ---- clip sampling: Catmull-Rom on scalars, slerp on rotation
  function sampleClip(S, t) {
    const n = S.length;
    if (t <= S[0][0]) return frame(S[0]);
    if (t >= S[n - 1][0]) return frame(S[n - 1]);
    let i = 0;
    while (i < n - 2 && S[i + 1][0] <= t) i++;
    const p0 = S[Math.max(0, i - 1)], p1 = S[i], p2 = S[i + 1], p3 = S[Math.min(n - 1, i + 2)];
    const u = (t - p1[0]) / (p2[0] - p1[0] || 1);
    const cr = (k) => {
      const a = p0[k], b = p1[k], c = p2[k], d = p3[k];
      return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
    };
    return {
      x: cr(F.x), y: cr(F.y), s: cr(F.s), c: Math.max(0, cr(F.c)), ang: lerp(p1[F.ang], p2[F.ang], u),
      side: lerp(p1[F.side], p2[F.side], u),
      q: slerp(p1.slice(F.qx, F.qw + 1), p2.slice(F.qx, F.qw + 1), u),
      open: clamp(lerp(p1[F.open], p2[F.open], u)),
    };
  }
  const frame = (r) => ({ x: r[F.x], y: r[F.y], s: r[F.s], c: r[F.c], ang: r[F.ang], side: r[F.side], q: r.slice(F.qx, F.qw + 1), open: r[F.open] });
  const clipDur = (S) => S[S.length - 1][0];

  // ---- clean up the captured face rotation (the eyes)
  // The tracker read the eyes at 30 fps (every other sample is a held copy), misread a few frames
  // during the fast smeared start, and lets the face roll far onto the rim (squashed eyes) before
  // a hard drop at landing. Rebuilt once at load: held copies and misreads dropped, the rest
  // resampled, split into roll about the view axis + tilt of the face, each smoothed, and the tilt
  // softly limited so the eyes always stay well on his face. Body motion is left exactly as captured.
  // The eyes also ride on one end of the smear (capSide, +1 / -1 per frame in the capture); a flip
  // threw them across his whole stretched body in one frame, so that offset is smoothed too.
  const EYE = { sigmaRoll: 2, sigmaTilt: 3, sigmaCap: 2.5, maxTilt: rad(34) };
  function rad(d) { return (d * Math.PI) / 180; }
  function qangle(a, b) { const d = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]); return 2 * Math.acos(Math.min(1, d)); }
  function gauss(v, sigma) {
    const n = v.length, r = Math.ceil(sigma * 3), out = new Array(n);
    for (let i = 0; i < n; i++) {
      let acc = 0, w = 0;
      for (let j = -r; j <= r; j++) {
        const k = Math.min(n - 1, Math.max(0, i + j)), g = Math.exp(-(j * j) / (2 * sigma * sigma));
        acc += v[k] * g; w += g;
      }
      out[i] = acc / w;
    }
    return out;
  }
  function cleanEyes(S) {
    const n = S.length, Q = S.map((r) => [r[F.qx], r[F.qy], r[F.qz], r[F.qw]]);
    if (n < 4) return S;
    // 1. keyframes: drop held copies
    let K = [0];
    for (let i = 1; i < n; i++) if (qangle(Q[i], Q[K[K.length - 1]]) > rad(0.3) || i === n - 1) K.push(i);
    // 2. drop misreads: a keyframe far from both neighbours that are close to each other
    for (let pass = 0; pass < 2; pass++) {
      const keep = [K[0]];
      for (let j = 1; j < K.length - 1; j++) {
        const a = Q[keep[keep.length - 1]], b = Q[K[j]], c = Q[K[j + 1]];
        const ab = qangle(a, b), bc = qangle(b, c), ac = qangle(a, c);
        if (ab > rad(30) && bc > rad(30) && ac < 0.4 * Math.min(ab, bc)) continue;
        keep.push(K[j]);
      }
      keep.push(K[K.length - 1]); K = keep;
    }
    // 3. split each keyframe into roll (about the view axis, unwrapped) and tilt (a 2-vector)
    let prevRoll = null;
    const key = K.map((i) => {
      const q = Q[i], tn = Math.hypot(q[2], q[3]) || 1, tw = [0, 0, q[2] / tn, q[3] / tn];
      let roll = 2 * Math.atan2(tw[2], tw[3]);
      if (prevRoll !== null) { while (roll - prevRoll > Math.PI) roll -= 2 * Math.PI; while (roll - prevRoll < -Math.PI) roll += 2 * Math.PI; }
      prevRoll = roll;
      let sw = qmul(q, qconj(tw)); if (sw[3] < 0) sw = sw.map((v) => -v);
      const ang = 2 * Math.acos(Math.min(1, sw[3])), sn = Math.sqrt(Math.max(0, 1 - sw[3] * sw[3])) || 1;
      return { t: S[i][F.t], roll, tx: (sw[0] / sn) * ang, ty: (sw[1] / sn) * ang };
    });
    // 4. resample at every captured time, smooth, limit the tilt, and put it back together
    const roll = [], tx = [], ty = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const t = S[i][F.t];
      while (j < key.length - 2 && key[j + 1].t <= t) j++;
      const a = key[j], b = key[Math.min(j + 1, key.length - 1)], u = b.t > a.t ? clamp((t - a.t) / (b.t - a.t)) : 0;
      roll.push(lerp(a.roll, b.roll, u)); tx.push(lerp(a.tx, b.tx, u)); ty.push(lerp(a.ty, b.ty, u));
    }
    const R = gauss(roll, EYE.sigmaRoll), X = gauss(tx, EYE.sigmaTilt), Y = gauss(ty, EYE.sigmaTilt);
    const CAP = gauss(S.map((r) => r[F.side] * r[F.c]), EYE.sigmaCap);
    return S.map((row, i) => {
      const r = row.slice(), ang = Math.hypot(X[i], Y[i]);
      const lim = EYE.maxTilt * Math.tanh(ang / EYE.maxTilt), k = ang > 1e-9 ? lim / ang : 0;
      const h = lim / 2;
      const sw = ang > 1e-9 ? [(X[i] / ang) * Math.sin(h), (Y[i] / ang) * Math.sin(h), 0, Math.cos(h)] : [0, 0, 0, 1];
      const q = qmul(sw, qz(R[i]));
      r[F.qx] = q[0]; r[F.qy] = q[1]; r[F.qz] = q[2]; r[F.qw] = q[3];
      r[F.side] = r[F.c] > 1e-3 ? clamp(CAP[i] / r[F.c], -1, 1) : 0;
      return r;
    });
  }
  for (const c of Object.values(M.clips)) c.samples = cleanEyes(c.samples);

  const ARRIVE = M.clips.arrive.samples;
  // the arrival for the jumping entry, made very smooth: the capture holds each body position for two samples
  // (30 fps), so the held copies are dropped and what is left is softly smoothed (path, squash, smear)
  const FLOWCLIP = (() => {
    const keep = [];
    for (const r of ARRIVE) {
      const p = keep[keep.length - 1];
      if (p && Math.hypot(r[F.x] - p[F.x], r[F.y] - p[F.y]) < 0.006 && r !== ARRIVE[ARRIVE.length - 1]) continue;
      keep.push(r);
    }
    // a short gaussian in time (sigma 22 ms) over the real samples, read back at every sample time
    const sig = 0.022;
    return ARRIVE.map((r, i) => {
      if (i === 0 || i === ARRIVE.length - 1) return r.slice();
      const o = r.slice();
      for (const k of [F.x, F.y, F.s, F.c]) {
        let a = 0, w = 0;
        for (const q of keep) { const d = (q[0] - r[0]) / sig; if (Math.abs(d) > 3) continue; const g = Math.exp(-0.5 * d * d); a += q[k] * g; w += g; }
        o[k] = a / w;
      }
      return o;
    });
  })();
  const tAt = (f) => (f - M.clips.arrive.from) / 60;
  const T48 = tAt(48), T87 = tAt(M.clips.arrive.swoopEnd);
  const P87 = sampleClip(ARRIVE, T87), P48 = sampleClip(ARRIVE, T48);
  const VC = { x: P48.x - P87.x, y: P48.y - P87.y };
  // direction of travel and speed (radii/s) as the captured swoop begins
  const T0 = (() => { const a = sampleClip(ARRIVE, T48 - 1 / 60), b = sampleClip(ARRIVE, T48 + 1 / 60); const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); return { x: dx / l, y: dy / l, v: l * 30 }; })();
  const V48 = T0.v;
  // which side of its chord the captured swoop bulges to
  const BULGE = (() => {
    const vx = P48.x - P87.x, vy = P48.y - P87.y, L = Math.hypot(vx, vy), nx = -vy / L, ny = vx / L;
    let acc = 0;
    for (const r of ARRIVE) if (r[0] >= T48 && r[0] <= T87) acc += (r[F.x] - P87.x) * nx + (r[F.y] - P87.y) * ny;
    return acc < 0 ? [-nx, -ny] : [nx, ny];
  })();

  // the jumping entry joins the swoop at half its captured speed, easing up to full speed over SWT
  // seconds (lt = time on the walk's clock, returns clip time)
  const SW0 = 0.5, SWT = 0.36;
  const swoopWarp = (lt) => {
    if (lt <= T48) return lt;
    const tau = lt - T48, x = clamp(tau / SWT);
    return T48 + SW0 * tau + (1 - SW0) * (tau < SWT ? SWT * (x * x * x - (x * x * x * x) / 2) : tau - SWT / 2);
  };

  // where a walk's eyes look on the sphere at clip time lt (see walkTo)
  function walkEyes(a, f, lt) {
    let q = swingOf(f.q);
    let qr = a.mirror ? qmirrorX(q) : q;
    const z = qz(a.phi);
    qr = qmul(qmul(z, qr), qconj(z));
    // (a walk to the left keeps its mirrored look through the hover, so the eyes stay on his leading side)
    q = slerp(qr, a.mirror ? qmirrorX(q) : q, smooth(tAt(66), tAt(84), lt));
    return q;
  }

  class Mascot {
    constructor(host, opts = {}) {
      this.layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      // taps on him are found by distance, so the browser never has to hit-test his outline
      this.layer.style.pointerEvents = 'none';
      host.appendChild(this.layer);
      this.buddy = new window.Buddy(this.layer, opts);
      this.radius = opts.radius || 72;
      this.x = opts.x ?? 200; this.y = opts.y ?? 200;
      this.reach = 1; // how far the in-place moves (catch, the pop-in hops) carry him, in body radii
      this.scale = 1;
      this.act = null; // running clip
      this.onDone = null;
      this.buddy.wander = opts.wander ?? 0.35; // the reference holds its gaze steady between moves
      this.buddy.floating = opts.float ?? false;
      // a little breathing while he stands; it fades out while he moves
      this.breath = opts.breath ?? 0.01; this.breathMix = 1;
      this.sway = opts.sway ?? 1;
    }
    get busy() { return !!this.act || !!this.roll; }

    // ---- give him a spin
    // His face rolls round him like a ball under the finger (screen x right, y down, z out of the
    // screen: a drag right turns it about +y, a drag down about -x; angle = distance / radius).
    grab(x, y, t = now()) {
      if (this.act && this.act.kind !== 'blink') return false;
      const B = this.buddy;
      if (!this.roll) this.roll = { q: B.spin || I, w: [0, 0, 0], expr: B.expr.id, maxW: 0 };
      const r = this.roll;
      r.phase = 'drag'; r.w = [0, 0, 0]; r.at = t; r.react = null; r.holdUntil = 0; r.maxW = 0; r.dizzy = false;
      r.last = { x, y, t }; r.v = [0, 0, 0];
      return true;
    }
    drag(x, y, t = now()) {
      const r = this.roll;
      if (!r || r.phase !== 'drag') return;
      // (a big Buddy turns as much per finger distance as one of radius 130 px, so a flick still sends
      // him round and round like the ball in the reference)
      const R = Math.min(this.radius, 130) * 1.45, dx = x - r.last.x, dy = y - r.last.y, dt = Math.max(1 / 240, t - r.last.t);
      const v = [-dy / R, dx / R, 0];
      r.q = qnorm(qmul(qexp(v), r.q));
      // finger speed (rad/s), smoothed, for the flick
      const k = Math.min(1, dt / 0.03);
      r.v = r.v.map((o, i) => o + (v[i] / dt - o) * k);
      r.last = { x, y, t };
      this.dizzyCheck(Math.hypot(...r.v), t);
    }
    release(t = now()) {
      const r = this.roll;
      if (!r || r.phase !== 'drag') return;
      if (t - r.last.t > 0.1) r.v = [0, 0, 0]; // he was held still before letting go
      const sp = Math.hypot(...r.v);
      r.w = sp > 1.2 ? r.v.slice() : [0, 0, 0];
      // a jelly wobble: a little twist about the view axis as it lets go
      r.w[2] += clamp(-r.v[1] * 0.18, -2.5, 2.5);
      r.phase = 'free'; r.at = t;
      // pulled far and let go gently: he blinks first, then his face springs back
      if (sp < 4 && Math.hypot(...qlog(r.q)) > 0.45) { r.holdUntil = t + 0.26; this.buddy.blink(t + 0.02); }
    }
    dizzyCheck(speed, t) {
      const r = this.roll, B = this.buddy;
      r.maxW = Math.max(r.maxW, speed);
      if (speed > 6 && !r.dizzy) { r.dizzy = true; B.setExpression('dizzy', t, 0.1); }
    }
    updateRoll(t, dt) {
      const r = this.roll, B = this.buddy;
      if (!r) return;
      if (r.phase === 'free' && t >= r.holdUntil) {
        const sp = Math.hypot(...r.w);
        if (sp > 5.5) {
          // spinning freely, slowing down
          const f = Math.exp(-dt * 0.9);
          r.w = r.w.map((v) => v * f);
        } else {
          // spring home with a jelly wobble
          const L = qlog(r.q), K = 95, C = t < r.wobbleUntil ? 4.8 : 8.5; // looser while the eyes pop back: it rocks twice
          // woozy: while his eyes are X X the face drifts round in a little circle before it settles
          const Rc = r.react, wz = Rc && Rc.step === 2 && !Rc.done ? (0.13 + 0.07 * (this.dizzyExtra > 0)) : 0, ph = (t - (Rc ? Rc.at : t)) * 9;
          const home = [Math.sin(ph) * wz, Math.cos(ph) * wz, 0];
          r.w = r.w.map((v, i) => v + (-K * (L[i] - home[i]) - C * v) * dt);
          const ang = Math.hypot(...L);
          // the face is already coming round to the front: it arrives with ^ ^ (as in the reference)
          if (r.maxW > 6 && !r.react && ang < 1.0) r.react = { at: t };
          if (ang < 0.004 && Math.hypot(...r.w) < 0.03 && (!r.react || r.react.done) && !(t < r.wobbleUntil)) {
            this.roll = null; B.spin = null; B.spinGhosts = null; return;
          }
        }
        r.q = qnorm(qmul(qexp(r.w.map((v) => v * dt)), r.q));
        if (sp > 8) this.dizzyCheck(sp, t);
      }
      // after a hard spin (as in the reference): ^ ^ for a moment, X X, then his eyes pop back
      const R = r.react;
      if (R && !R.done) {
        const a = t - R.at;
        if (R.extra == null) R.extra = this.dizzyExtra || 0; // spun again and again: he stays dizzy longer
        if (a < 0.34) { if (R.step !== 1) { R.step = 1; B.setExpression('happy', t, 0.08); } }
        else if (a < 0.74 + R.extra) { if (R.step !== 2) { R.step = 2; B.setExpression('dizzy', t, 0.08); } }
        else {
          R.done = true; r.dizzy = false; B.setExpression(r.expr, t, 0.1); this.popEyes = t; B.kick(-35);
          // his eyes pop back with a jelly wobble: the face rocks and twists, then settles (~0.6 s)
          r.w = [r.w[0] + 0.7, r.w[1] - 1.9, r.w[2] + 3.4]; r.wobbleUntil = t + 0.6;
          if (this.onSpun) this.onSpun({ maxW: r.maxW, extra: R.extra, t });
        }
      } else if (r.dizzy && r.phase === 'free' && Math.hypot(...r.w) < 5 && !R) {
        r.dizzy = false; B.setExpression(r.expr, t, 0.12); this.popEyes = t;
      }
      B.spin = r.q;
      // speed trails: where the face was 1, 2 and 3 moments ago, fading, only when it moves fast
      const w = r.phase === 'drag' ? r.v : r.w, sp = Math.hypot(...w), g = clamp((sp - 5) / 7);
      if (g > 0.01 && !reducedMotion) {
        const step = Math.min(0.012, 0.16 / sp);
        B.spinGhosts = [0.42, 0.25, 0.12].map((o, k) => ({ q: qnorm(qmul(qexp(w.map((v) => -v * step * (k + 1))), r.q)), o: o * g }));
      } else B.spinGhosts = null;
    }
    // the reference clip on its own, as if a finger did it (positions in body radii from his centre)
    spinDemo(t = now()) {
      if (this.act && this.act.kind !== 'blink') return;
      this.demo = { t0: t, i: 0, keys: [
        [0.0, 'grab', 0, 0], [0.8, 'drag', 0.72, 0.2, 'inOut'], [1.05, 'release'],
        [1.65, 'grab', 0.1, -0.2], [1.89, 'drag', 0.5, 1.75, 'in'], [1.9, 'release'],
      ] };
    }
    runDemo(t) {
      const D = this.demo;
      if (!D) return;
      const lt = t - D.t0, R = Math.min(this.radius, 130), cx = this.x, cy = this.y; // (in the units drag() turns by)
      while (D.i < D.keys.length && lt >= D.keys[D.i][0]) {
        const k = D.keys[D.i++];
        if (k[1] === 'grab') { this.grab(cx + k[2] * R, cy + k[3] * R, t); D.from = [k[2], k[3], k[0]]; }
        else if (k[1] === 'drag') { const p = [k[2], k[3]]; this.drag(cx + p[0] * R, cy + p[1] * R, t); D.from = [p[0], p[1], k[0]]; }
        else if (k[1] === 'release') this.release(t);
      }
      const nx = D.keys[D.i];
      if (nx && nx[1] === 'drag' && D.from) {
        const u = clamp((lt - D.from[2]) / (nx[0] - D.from[2]));
        const e = nx[4] === 'in' ? u * u : Ease.inOutCubic(u);
        this.drag(cx + lerp(D.from[0], nx[2], e) * R, cy + lerp(D.from[1], nx[3], e) * R, t);
      }
      if (D.i >= D.keys.length) this.demo = null;
    }
    // the dot he spits: a little ball of himself that arcs out of his tail, bounces twice and fades
    updateSpit(t) {
      if (this.spitAt == null) return;
      if (!this.spitEl) {
        this.spitEl = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        this.spitEl.setAttribute('fill', this.buddy.colors.body);
        this.layer.appendChild(this.spitEl);
        this.tip = window.BuddyRig.tailTip();
      }
      const age = t - this.spitAt, [x0, y0] = this.tip, floor = 1.0, dir = x0 < 0 ? -1 : 1;
      let x, y, sq = 0, op = 1;
      const T1 = 0.4, T2 = 0.26, T3 = 0.16;
      if (age < T1) { const u = age / T1; x = x0 + dir * 0.75 * u; y = lerp(y0, floor, u) - 4 * 0.28 * u * (1 - u); }
      else if (age < T1 + T2) { const u = (age - T1) / T2; x = x0 + dir * (0.75 + 0.38 * u); y = floor - 4 * 0.11 * u * (1 - u); sq = u < 0.2 ? 1 - u / 0.2 : 0; }
      else if (age < T1 + T2 + T3) { const u = (age - T1 - T2) / T3; x = x0 + dir * (1.13 + 0.16 * u); y = floor - 4 * 0.035 * u * (1 - u); sq = u < 0.25 ? 0.6 * (1 - u / 0.25) : 0; }
      else { const u = Math.min(1, (age - T1 - T2 - T3) / 0.45); x = x0 + dir * (1.29 + 0.1 * Ease.outCubic(u)); y = floor; op = 1 - u; }
      const r = 0.12 * clamp(age / 0.08), U = 100;
      if (op <= 0) { this.spitAt = null; this.spitEl.setAttribute('rx', 0); this.spitEl.setAttribute('ry', 0); return; }
      this.spitEl.setAttribute('cx', (x * U).toFixed(1)); this.spitEl.setAttribute('cy', ((y - r * (1 - 0.35 * sq)) * U).toFixed(1));
      this.spitEl.setAttribute('rx', (r * (1 + 0.35 * sq) * U).toFixed(1)); this.spitEl.setAttribute('ry', (r * (1 - 0.35 * sq) * U).toFixed(1));
      this.spitEl.setAttribute('opacity', op.toFixed(3));
    }
    get moving() { return (!!this.act && this.act.kind !== 'blink') || !!this.roll; }

    // the captured arrival, played 1:1 so that it comes to rest at (x, y)
    enter(x, y, t = now()) {
      const R = this.radius;
      // the capture starts right at the top edge of the recording: add a lead-in from outside the view
      const a = sampleClip(ARRIVE, 0), b = sampleClip(ARRIVE, tAt(48));
      const dx = a.x - b.x, dy = a.y - b.y, L = Math.hypot(dx, dy);
      const sx = x + a.x * R, sy = y + a.y * R;
      let k = 0;
      while (k < 40 && sx + (dx / L) * k * R > -2 * R && sx + (dx / L) * k * R < innerWidth + 2 * R && sy + (dy / L) * k * R > -2 * R) k += 0.5;
      // the capture moves ~90 radii/s here: keep that speed for the lead-in
      this.act = { kind: 'enter', t0: t, ax: x, ay: y, lead: { x: (dx / L) * k, y: (dy / L) * k, dur: Math.max(0.017, k / 90) }, dur: clipDur(ARRIVE) };
      this.act.t0 += this.act.lead.dur;
      this.x = sx; this.y = sy;
      return this.promise();
    }

    // jumpIn = the "jumping entry": from wherever (and however big) he is, a quick crouch, then he
    // springs up, curls over like a wave and runs straight into the smeared swoop of his arrival
    // (the same "running" whip as his entrance), loops in past his place, rises to the hover, drops
    // stretched and bounces in at x, y, at radius R1. His path and its speed are continuous all the
    // way (no stop, no cut, never off screen): the jump arrives in the swoop on its line, at its speed.
    jumpIn(x, y, R1 = this.radius, t = now()) {
      if (this.roll) { this.roll = null; this.demo = null; }
      const R0 = this.radius, bw = this.bounds(), C = FLOWCLIP;
      const hx = x + P87.x * R1, hy = y + P87.y * R1; // hover point above the landing spot
      const air = R1 * 1.3 + 8;
      // the captured swoop, kept on screen: mirrored if that fits better, made smaller only if it must
      const fit = (m, k) => {
        let out = -1e9;
        for (const r of C) {
          if (r[0] < T48 || r[0] > T87) continue;
          const px = hx + m * (r[F.x] - P87.x) * k * R1, py = hy + (r[F.y] - P87.y) * k * R1;
          out = Math.max(out, -px, px - bw.w, -py, py - bw.h);
        }
        return out + air;
      };
      // where and how fast the swoop begins, in its own frame
      const f48 = sampleClip(C, T48), f2 = sampleClip(C, T48 + 0.02);
      const P0x = this.x, P0y = this.y;
      // the jump: he rises straight up out of where he is, then curls over in a round arc (a circle
      // of radius rc) that runs into the swoop's own line, so the path turns smoothly all the way
      const plan = (m, k, rc) => {
        const Sx = hx + m * (f48.x - P87.x) * k * R1, Sy = hy + (f48.y - P87.y) * k * R1;
        let vx = (m * (f2.x - f48.x) * k * R1) / 0.02, vy = ((f2.y - f48.y) * k * R1) / 0.02;
        const v1 = Math.hypot(vx, vy); vx /= v1; vy /= v1;
        const sg = m; // turning direction: over the top towards the swoop
        const cx = Sx - sg * rc * vy, cy = Sy + sg * rc * vx;
        const pe = Math.atan2(Sy - cy, Sx - cx), pa = sg > 0 ? -Math.PI : 0;
        let sweep = sg * (pe - pa); while (sweep <= 0) sweep += TAU; while (sweep > TAU) sweep -= TAU;
        const Ax = cx + rc * Math.cos(pa), Ay = cy + rc * Math.sin(pa);
        const dl = Math.max(R1, P0y - Ay) * 0.42;
        const pts = [];
        for (let i = 0; i <= 40; i++) {
          const u = i / 40, w = 1 - u, b0 = w * w * w, b1 = 3 * w * w * u, b2 = 3 * w * u * u, b3 = u * u * u;
          pts.push([b0 * P0x + b1 * P0x + b2 * Ax + b3 * Ax, b0 * P0y + b1 * (P0y - dl) + b2 * (Ay + dl) + b3 * Ay]);
        }
        const na = Math.max(12, Math.ceil(sweep / 0.08));
        for (let i = 1; i <= na; i++) { const ph = pa + sg * sweep * (i / na); pts.push([cx + rc * Math.cos(ph), cy + rc * Math.sin(ph)]); }
        pts[pts.length - 1] = [Sx, Sy];
        let out = fit(m, k);
        for (const [px, py] of pts) out = Math.max(out, -px + air, px - bw.w + air, -py + air, py - bw.h + air);
        if (Ay > P0y - R1 * 0.5) out = Math.max(out, 1); // it must rise before it curls
        return { m, k, rc, v1: v1 * SW0, pts, out };
      };
      // the roundest curl and the biggest swoop that fit (mirrored if that fits better)
      let pick = null;
      search: for (const rr of [1, 0.85, 0.7, 0.55]) {
        for (const kk of [1, 0.85, 0.72, 0.6, 0.5, 0.4, 0.3]) {
          for (const mm of x > bw.w * 0.62 ? [-1, 1] : [1, -1]) { const o = plan(mm, kk, rr * R1); if (o.out <= 0) { pick = o; break search; } }
        }
      }
      if (!pick) pick = plan(1, 0.3, 0.45 * R1);
      const { m, k, v1, pts } = pick;
      // arc-length table, and the direction of travel (unwrapped) along it
      const N = pts.length - 1, lut = [];
      let L = 0, ang = null;
      for (let i = 0; i <= N; i++) {
        const p = pts[i], q = pts[Math.min(N, i + 1)], r = pts[Math.max(0, i - 1)];
        if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
        let a = (Math.atan2(q[1] - r[1], q[0] - r[0]) * 180) / Math.PI;
        if (ang != null) { while (a - ang > 180) a -= 360; while (a - ang < -180) a += 360; }
        ang = a; lut.push({ s: L, x: p[0], y: p[1], a });
      }
      // fast off the ground, a little hang as it curls over, then the swoop's own speed
      const Tj = Math.min(0.5, (2.4 * L) / v1), m1 = v1 * Tj, m0 = Math.min(0.9 * L, m1);
      // the smear's axis at the hand-off, as the walk below draws it
      const endAng = m < 0 ? 180 - f48.ang : f48.ang;
      let dA = endAng - lut[N].a; while (dA > 180) dA -= 360; while (dA < -180) dA += 360;
      const tc = 0.13;
      const q0 = this.buddy.spin || I;
      this.act = {
        kind: 'walk', jump: { tc, Tj, L, m0, m1, lut, dA, R0, R1, v1 },
        t0: t + tc + Tj - T48, ax: x, ay: y, hx, hy, k, d: 0, phi: 0, mirror: m < 0,
        q0, leadDur: 0, ta: 0.09, v: V48, startT: T48 - 1, dur: clipDur(C) + ((1 - SW0) * SWT) / 2, clip: C,
      };
      return this.promise();
    }

    // walk = the captured arrival retargeted to start where it stands.
    // The captured swoop (the hook that overshoots past the spot and loops back up to hover) is kept at
    // the video's size in body radii. Longer walks add a straight, smeared fly-in along the captured
    // entry tangent at the captured speed, exactly like the reference flying in from off-screen.
    // Shorter walks shrink the swoop.
    walkTo(x, y, t = now()) {
      const R = this.radius;
      if (this.roll) { this.roll = null; this.demo = null; this.buddy.spin = null; }
      if (Math.hypot(this.x - x, this.y - y) < R * 0.25) return Promise.resolve();
      const hx = x + P87.x * R, hy = y + P87.y * R; // hover point above the landing spot
      const vax = (this.x - hx) / R, vay = (this.y - hy) / R, L = Math.hypot(vax, vay);
      const bw = this.bounds();
      const plan = (mirror, kmax) => {
        const m = mirror ? -1 : 1;
        const vcx = m * VC.x, vcy = VC.y, tx = m * T0.x, ty = T0.y, lc = Math.hypot(vcx, vcy);
        let k = 1, d = 0;
        if (L <= lc * kmax) k = L / lc;
        else { k = kmax; const b = vcx * tx + vcy * ty; const Lk = L / k; d = b + Math.sqrt(Math.max(0, b * b - lc * lc + Lk * Lk)); }
        // the start, seen from the hover point in the captured frame: swoop start pushed back along the tangent
        const ex = (vcx - d * tx) * k, ey = (vcy - d * ty) * k;
        const phi = Math.atan2(vay, vax) - Math.atan2(ey, ex);
        const c = Math.cos(phi), sn = Math.sin(phi);
        const bx = m * BULGE[0], by = BULGE[1];
        let score = sn * bx + c * by; // > 0: the loop dips downward like the reference
        // keep the loop on screen
        let out = -1e9;
        for (const r of ARRIVE) {
          if (r[0] < T48 || r[0] > T87) continue;
          const qx = m * (r[F.x] - P87.x) * k, qy = (r[F.y] - P87.y) * k;
          const px = hx + (qx * c - qy * sn) * R, py = hy + (qx * sn + qy * c) * R;
          out = Math.max(out, -px, px - bw.w, -py, py - bw.h);
        }
        out += R * 1.3 + 8; // keep the whole (smeared) body inside, with a little air
        return { mirror, phi, k, d, score: score - (10 * Math.max(0, out)) / R, out };
      };
      // prefer the captured size; shrink the loop only if it would leave the screen
      let opts;
      for (const kmax of [1, 0.85, 0.7, 0.55, 0.4, 0.28]) {
        opts = [plan(false, kmax), plan(true, kmax)];
        if (opts.some((o) => o.out <= 0)) break;
      }
      const pick = opts[0].score >= opts[1].score ? opts[0] : opts[1];
      // lead-in timing: accelerate to the captured entry speed, then cruise
      const v = V48, ta = 0.09, dd = pick.d * pick.k;
      const leadDur = dd <= 0 ? 0 : dd >= (v * ta) / 2 ? ta / 2 + dd / v : Math.sqrt((2 * dd * ta) / v);
      const q0 = this.buddy.spin || I;
      this.act = {
        kind: 'walk', t0: t - T48 + leadDur, ax: x, ay: y, hx, hy, k: pick.k, d: dd, phi: pick.phi, mirror: pick.mirror,
        q0, leadDur, ta, v, startT: T48 - leadDur, dur: clipDur(ARRIVE),
      };
      return this.promise();
    }

    bounds() {
      const svg = this.layer.ownerSVGElement;
      const r = svg && svg.getBoundingClientRect();
      return r && r.width ? { w: r.width, h: r.height } : { w: innerWidth, h: innerHeight };
    }

    blink(t = now()) {
      if (this.act && this.act.kind !== 'blink') { this.buddy.blink(t); return Promise.resolve(); }
      this.act = { kind: 'blink', t0: t, dur: clipDur(M.clips.blink.samples), ax: this.x, ay: this.y };
      return this.promise();
    }

    // ---- one-shot moves (round 2). Each owns the face sphere while it plays and hands it back at rest.
    // spin: a full 3D turn about his vertical axis: wind up the other way, whip round (his eyes slide
    // round the back of him and come back from the other side), then a wobbly settle
    spin(dir = 1, turns = 1, t = now()) {
      const turn = 0.5 + 0.22 * turns;
      this.act = { kind: 'spin', t0: t, dir: dir < 0 ? -1 : 1, turns, turn, dur: 0.2 + turn + 0.55, ax: this.x, ay: this.y };
      return this.promise();
    }
    // nod: "got it" - two quick dips of the face with the body, the second one smaller
    nod(t = now()) {
      this.act = { kind: 'nod', t0: t, dur: 0.95, ax: this.x, ay: this.y };
      return this.promise();
    }
    // no: he shakes his head (eyes swing side to side round his body, a little counter-sway)
    shakeNo(t = now()) {
      this.act = { kind: 'no', t0: t, dur: 1.0, ax: this.x, ay: this.y };
      return this.promise();
    }
    // leave: he crouches, springs up and shoots off the top of the screen; back(): called once he is
    // gone (e.g. to bring him back in), otherwise he stays away until set() / enter() / popIn()
    leave(back = null, t = now()) {
      this.act = { kind: 'leave', t0: t, dur: back ? 1.9 : 0.8, ax: this.x, ay: this.y, back };
      return this.promise();
    }
    // hop: a little jump in place (surprise, mischief); h in body radii
    hop(h = 0.32, t = now()) {
      this.act = { kind: 'hop', t0: t, h, dur: 0.95, ax: this.x, ay: this.y };
      return this.promise();
    }
    // spit: puff up, then pop a little dot out of his tail that bounces away and fades
    spit(t = now()) {
      this.act = { kind: 'spit', t0: t, dur: 1.0, ax: this.x, ay: this.y };
      return this.promise();
    }
    // swell: a slow deep breath in and out
    swell(t = now()) {
      this.act = { kind: 'swell', t0: t, dur: 1.3, ax: this.x, ay: this.y };
      return this.promise();
    }

    // pop-in: he appears out of a single dot right where he stands
    popIn(x = this.x, y = this.y, t = now()) {
      this.x = x; this.y = y;
      this.act = { kind: 'pop', t0: t, dur: 1.75, ax: x, ay: y };
      this.buddy.form.tail = 0; this.buddy.form.eyes = 0;
      return this.promise();
    }
    // the ripple and the little dots of the pop-in (drawn in his layer, sized in body units)
    updatePop(lt, s) {
      const NSv = 'http://www.w3.org/2000/svg';
      if (!this.popEls) {
        const g = document.createElementNS(NSv, 'g');
        this.layer.insertBefore(g, this.layer.firstChild);
        const ring = document.createElementNS(NSv, 'circle');
        ring.setAttribute('fill', 'none'); ring.setAttribute('stroke', this.buddy.colors.body);
        g.appendChild(ring);
        const dots = Array.from({ length: 7 }, (_, i) => {
          const c = document.createElementNS(NSv, 'circle');
          c.setAttribute('fill', this.buddy.colors.body); g.appendChild(c);
          return { c, a: -Math.PI / 2 + (i - 3) * 0.5 + (i % 2 ? 0.12 : -0.08), d: 1.45 + (i % 3) * 0.22, r: 0.055 + (i % 2) * 0.03 };
        });
        this.popEls = { g, ring, dots };
      }
      const E = this.popEls, k = 1 / Math.max(0.05, s); // undo his own scale: the burst keeps its size
      const u = seg01(lt, 0.86, 1.4);
      if (u <= 0 || u >= 1) { E.g.setAttribute('display', 'none'); return; }
      E.g.removeAttribute('display');
      const e = Ease.outCubic(u);
      E.ring.setAttribute('r', ((0.55 + 1.05 * e) * 100 * k).toFixed(1));
      E.ring.setAttribute('stroke-width', ((0.1 * (1 - e) + 0.005) * 100 * k).toFixed(1));
      E.ring.setAttribute('opacity', (0.9 * (1 - u)).toFixed(3));
      for (const d of E.dots) {
        const dd = (0.7 + (d.d - 0.7) * e) * 100 * k;
        d.c.setAttribute('cx', (Math.cos(d.a) * dd).toFixed(1));
        d.c.setAttribute('cy', (Math.sin(d.a) * dd + 40 * u * u * k).toFixed(1));
        d.c.setAttribute('r', (d.r * 100 * k * (1 - Ease.inQuad(u))).toFixed(1));
      }
    }

    catchIt(t = now()) {
      this.act = { kind: 'catch', t0: t, dur: clipDur(M.clips.catch.samples), ax: this.x, ay: this.y };
      return this.promise();
    }

    promise() {
      const prev = this.onDone;
      return new Promise((res) => { this.onDone = () => { if (prev) prev(); res(); }; });
    }

    // place without animation
    set(x, y) { this.x = x; this.y = y; this.act = null; }

    update(t, dt) {
      const B = this.buddy, D = B.deform;
      let R = this.radius;
      let s = 1, open = 1;
      const fx = { oy: 0, rot: 0, stretch: 1 };
      D.smear = 0; D.capSide = null;
      const a = this.act;
      if (a) {
        const lt = t - a.t0;
        if (a.kind === 'enter') {
          if (lt < 0) {
            // lead-in: straight line from off-screen into the first captured sample, already smeared
            const f = sampleClip(ARRIVE, 0), u = 1 + lt / a.lead.dur;
            this.x = a.ax + (f.x + a.lead.x * (1 - u)) * R; this.y = a.ay + (f.y + a.lead.y * (1 - u)) * R;
            s = f.s; D.smear = f.c; D.smearAngle = f.ang; D.capSide = f.side; B.spin = f.q;
          } else {
            const f = sampleClip(ARRIVE, lt);
            this.x = a.ax + f.x * R; this.y = a.ay + f.y * R;
            s = f.s; D.smear = f.c; D.smearAngle = f.ang; D.capSide = f.side; B.spin = f.q; open = f.open;
          }
        } else if (a.kind === 'walk' && a.jump && lt < T48) {
          // the jumping entry's jump (jumpIn): crouch, spring up, curl over into the swoop
          const J = a.jump, tau = lt - (T48 - J.tc - J.Tj), C = a.clip || ARRIVE;
          const f = sampleClip(C, T48);
          R = lerp(J.R0, J.R1, Ease.inOutSine(clamp(tau / (J.tc + J.Tj)))); this.radius = R;
          const kk = a.k < 1 ? Math.pow(a.k, 0.75) : 1;
          D.stretchAngle = 90;
          if (tau < J.tc) {
            // crouch: he sinks and spreads, eyes and all, winding up
            const e = Math.sin((Math.PI / 2) * clamp(tau / J.tc));
            fx.stretch = 1 - 0.16 * e * e; fx.oy = 12 * e * e;
            B.spin = a.q0;
          } else {
            const u = clamp((tau - J.tc) / J.Tj), u2 = u * u, u3 = u2 * u;
            // distance along the jump (a monotone cubic: launch speed m0, the swoop's speed m1 at the end)
            const sd = (u3 - 2 * u2 + u) * J.m0 + (-2 * u3 + 3 * u2) * J.L + (u3 - u2) * J.m1;
            const sp = ((3 * u2 - 4 * u + 1) * J.m0 + (-6 * u2 + 6 * u) * J.L + (3 * u2 - 2 * u) * J.m1) / J.Tj;
            const lut = J.lut; let i = 1; while (i < lut.length - 1 && lut[i].s < sd) i++;
            const p = lut[i - 1], n = lut[i], w = clamp((sd - p.s) / Math.max(1e-6, n.s - p.s));
            this.x = lerp(p.x, n.x, w); this.y = lerp(p.y, n.y, w);
            // the release: the crouch springs out as he leaves the ground
            const rel = smooth(0, 0.09, tau - J.tc);
            fx.stretch = 1 - 0.16 * (1 - rel); fx.oy = 12 * (1 - rel);
            // stretched and smeared along his way, as much as he is fast; the axis turns onto the swoop's
            const g = Math.pow(clamp(sp / J.v1), 1.15);
            s = 1 + (f.s - 1) * kk * g * smooth(0.5, 1, u); // (his size swells only as he joins the swoop)
            D.smear = f.c * kk * g;
            D.smearAngle = lerp(p.a, n.a, w) + J.dA * smooth(0.35, 1, u);
            D.capSide = f.side;
            B.spin = slerp(a.q0, walkEyes(a, f, T48), smooth(0, 1, u));
          }
          open = f.open;
        } else if (a.kind === 'walk') {
          const lt = a.jump ? swoopWarp(t - a.t0) : t - a.t0;
          const lead = lt < T48;
          const f = sampleClip(a.clip || ARRIVE, lead ? T48 : lt);
          const inSwoop = lt <= T87;
          const ramp = smooth(a.startT, a.startT + 0.1, lt); // take-off: grow into the smear
          // smaller swoops are slower, so they smear less (the straight fly-in keeps the full captured speed)
          let kk = a.k < 1 ? Math.pow(a.k, 0.75) : 1;
          if (a.d > 0) kk = lerp(1, kk, smooth(T48, T48 + 0.1, lt));
          const c = Math.cos(a.phi), sn = Math.sin(a.phi), m = a.mirror ? -1 : 1;
          if (inSwoop) {
            let qx = m * (f.x - P87.x), qy = f.y - P87.y;
            if (lead) {
              // straight fly-in along the entry tangent, distance still to go before the captured swoop
              const tau = lt - a.startT, ta = a.ta, v = a.v;
              const done = a.d >= (v * ta) / 2 ? (tau < ta ? (v * tau * tau) / (2 * ta) : (v * ta) / 2 + v * (tau - ta)) : (v * tau * tau) / (2 * ta);
              const rest = Math.max(0, a.d - done) / a.k;
              qx -= rest * m * T0.x; qy -= rest * T0.y;
            }
            const wx = (qx * c - qy * sn) * a.k, wy = (qx * sn + qy * c) * a.k;
            this.x = a.hx + wx * R; this.y = a.hy + wy * R;
            D.smearAngle = (a.mirror ? 180 - f.ang : f.ang) + (a.phi * 180) / Math.PI;
            D.smear = f.c * kk * ramp;
            D.capSide = f.side;
            s = 1 + (f.s - 1) * kk * ramp;
          } else {
            this.x = a.ax + f.x * R; this.y = a.ay + f.y * R;
            D.smear = f.c; D.smearAngle = f.ang; D.capSide = f.side; s = f.s;
          }
          // where the eyes look on the sphere, re-oriented to the new travel direction, handing back to
          // the captured landing during the hover. The capture also rolls the face ~200 degrees (it tumbles
          // in from off-screen); on a walk that flipped his eyes upside down at take-off, so walks keep
          // the eyes upright and use only the tilt.
          const q = walkEyes(a, f, lt);
          B.spin = slerp(a.q0, q, smooth(a.startT, a.startT + 0.12, lt));
          open = f.open;
        } else if (a.kind === 'blink') {
          const f = sampleClip(M.clips.blink.samples, lt);
          open = f.open;
        } else if (a.kind === 'spin') {
          const W = 0.2, T = a.turn, dir = a.dir, wind = rad(22);
          let ang;
          if (lt < W) { const e = Ease.inOutSine(lt / W); ang = -dir * wind * e; fx.rot = -dir * 4 * e; s = 1 - 0.035 * e; }
          else if (lt < W + T) {
            const u = (lt - W) / T, e = Ease.inOutCubic(u);
            ang = dir * (-wind + (TAU * a.turns + wind) * e);
            fx.rot = dir * (-4 + 10 * Math.sin(Math.PI * u)); fx.oy = -6 * Math.sin(Math.PI * u); s = 1 + 0.03 * Math.sin(Math.PI * u);
          } else {
            const u = lt - W - T; ang = 0;
            if (!a.kicked) { a.kicked = true; B.kick(-55); }
            fx.rot = -dir * 6 * Math.exp(-u * 7) * Math.sin(u * 22);
          }
          B.spin = [0, Math.sin(ang / 2), 0, Math.cos(ang / 2)];
        } else if (a.kind === 'nod') {
          const dip = (c, w, A) => { const u = (lt - c) / w; return Math.abs(u) < 1 ? A * Math.pow(Math.cos((u * Math.PI) / 2), 2) : 0; };
          const d = dip(0.2, 0.2, 1) + dip(0.56, 0.19, 0.6);
          const ang = -rad(22) * d;
          B.spin = [Math.sin(ang / 2), 0, 0, Math.cos(ang / 2)];
          fx.oy = 9 * d; s = 1 - 0.03 * d;
          if (!a.kicked && lt > 0.62) { a.kicked = true; B.kick(-25); }
        } else if (a.kind === 'no') {
          const env = Math.sin(Math.PI * clamp(lt / a.dur)), w = Math.sin(lt * TAU * 2.6);
          const ang = rad(24) * w * env;
          B.spin = [0, Math.sin(ang / 2), 0, Math.cos(ang / 2)];
          fx.rot = -2.5 * w * env;
          if (!a.kicked && lt > 0.85) { a.kicked = true; B.kick(-15); }
        } else if (a.kind === 'leave') {
          // crouch, then launch: accelerating up and out, stretched along the way
          const crouch = lt >= 0 && lt < 0.24 ? Math.sin(Math.PI * (lt / 0.24) * 0.5) : 0; // (lt < 0: still waving bye)
          const fly = seg01(lt, 0.22, 0.75);
          this.x = a.ax; this.y = a.ay - Ease.inCubic(fly) * (a.ay + R * 3);
          s = lt > 0.75 ? 0.001 : 1 - 0.06 * crouch;
          fx.oy = 14 * crouch * (fly > 0 ? 0 : 1);
          fx.stretch = 1 + 0.35 * Math.sin(Math.PI * Math.min(1, fly * 1.4)) * (fly > 0 ? 1 : 0); D.stretchAngle = 90;
          const look = rad(-14) * (fly > 0 ? 1 : crouch);
          B.spin = [Math.sin(look / 2), 0, 0, Math.cos(look / 2)];
          if (!a.kicked && lt > 0.22) { a.kicked = true; B.kick(55); }
        } else if (a.kind === 'hop') {
          // crouch, spring up, hang, land with a squash
          const crouch = Math.sin(Math.PI * seg01(lt, 0, 0.14)) * (lt < 0.14 ? 1 : 0);
          const air = seg01(lt, 0.12, 0.6), y = air > 0 && air < 1 ? 4 * air * (1 - air) : 0;
          fx.oy = 12 * crouch - a.h * 100 * y; s = 1 - 0.05 * crouch;
          fx.stretch = 1 + 0.07 * (air > 0 && air < 0.45 ? Math.sin((air / 0.45) * Math.PI) : 0);
          const look = air > 0 && air < 1 ? Math.sin(Math.PI * air) : 0, ang = rad(9) * look;
          B.spin = [Math.sin(ang / 2), 0, 0, Math.cos(ang / 2)];
          if (!a.kicked && air >= 1) { a.kicked = true; B.kick(-70); }
        } else if (a.kind === 'spit') {
          const puff = lt < 0.24 ? Ease.inOutSine(lt / 0.24) : Math.max(0, 1 - (lt - 0.24) / 0.08);
          s = 1 + 0.05 * puff; open = 1 - 0.55 * puff;
          if (lt >= 0.24 && !a.fired) { a.fired = true; this.spitAt = t; B.kick(-60); }
          if (a.fired) { const u = lt - 0.24; fx.rot = 6 * Math.exp(-u * 6) * Math.cos(u * 14); }
        } else if (a.kind === 'swell') {
          const u = lt / a.dur, e = Math.pow(Math.sin(Math.PI * u), 2);
          s = 1 + 0.045 * e; fx.oy = -3 * e; open = 1 - 0.18 * e;
        } else if (a.kind === 'pop') {
          // 1. a tiny dot pops up, 2. bounces twice, 3. crouches, 4. inflates into him (elastic),
          // 5. the tail grows out and his eyes blink open
          const DOT = 0.15, F = B.form;
          let hopY = 0;
          if (lt < 0.18) s = DOT * Ease.outBack(lt / 0.18, 3);
          else if (lt < 0.72) {
            s = DOT;
            const b1 = seg01(lt, 0.18, 0.46), b2 = seg01(lt, 0.48, 0.68);
            hopY = (b1 < 1 ? 4 * b1 * (1 - b1) * 0.55 : 4 * b2 * (1 - b2) * 0.26) * R * this.reach;
            const land = lt > 0.46 && lt < 0.52 ? Math.sin(Math.PI * seg01(lt, 0.46, 0.52)) : lt > 0.68 ? Math.sin(Math.PI * seg01(lt, 0.68, 0.74)) : 0;
            fx.stretch = 1 - 0.3 * land;
            D.stretchAngle = 90;
          } else if (lt < 0.86) {
            const u = seg01(lt, 0.72, 0.86); // crouch, about to burst
            s = DOT * (1 - 0.12 * Math.sin(Math.PI * u * 0.5)); fx.stretch = 1 - 0.28 * Math.sin(Math.PI * u * 0.5);
          } else {
            const u = seg01(lt, 0.86, 1.75);
            // elastic inflate: overshoots, rings back, settles
            const el = u >= 1 ? 1 : 1 - Math.exp(-6.5 * u) * Math.cos(u * 15.5);
            s = DOT + (1 - DOT) * el;
            fx.stretch = 1 + 0.12 * Math.exp(-5 * u) * Math.sin(u * 15.5);
          }
          F.tail = Ease.outBack(seg01(lt, 0.98, 1.3), 1.8);
          const eo = seg01(lt, 1.12, 1.3);
          F.eyes = eo > 0 ? 1 : 0;
          open = lt < 1.12 ? 0 : lt < 1.3 ? Ease.outBack(eo, 2.4) : lt > 1.48 && lt < 1.66 ? 1 - Math.sin(Math.PI * seg01(lt, 1.48, 1.66)) * 0.95 : 1; // eyes open, then a happy blink
          this.y = a.ay - hopY;
          if (!a.kicked && lt > 1.0) { a.kicked = true; B.kick(30); }
          this.updatePop(lt, s);
        } else if (a.kind === 'catch') {
          const f = sampleClip(M.clips.catch.samples, lt), Rr = R * this.reach;
          this.x = a.ax + f.x * Rr; this.y = a.ay + f.y * Rr;
          s = f.s; D.smear = f.c; D.smearAngle = f.ang; D.capSide = f.side; B.spin = f.q; open = f.open;
        }
        if (lt >= a.dur) {
          if (a.kind !== 'blink') { this.x = a.ax; this.y = a.ay; }
          B.spin = null; D.smear = 0; s = 1; open = 1;
          if (a.kind === 'pop') { B.form.tail = 1; B.form.eyes = 1; this.updatePop(9, 1); }
          this.act = null;
          if (a.kind === 'leave') { s = 0.001; this.away = !a.back; if (a.back) a.back(); } // (nothing shows the frame he is put back)
          const cb = this.onDone; this.onDone = null; if (cb) cb();
        }
      }
      this.breathMix += ((this.moving ? 0 : 1) - this.breathMix) * Math.min(1, dt * 4);
      B.breath = this.breath * this.breathMix;
      // standing still he also floats a little: a slow bob and a slight sway
      const sw = this.sway * this.breathMix;
      D.oy = Math.sin((t / 3.3) * TAU) * 2.4 * sw;
      D.rot = Math.sin((t / 5.1) * TAU + 1) * 1.8 * sw;
      D.oy += fx.oy; D.rot += fx.rot; D.stretch = fx.stretch;
      this.updateSpit(t);
      this.runDemo(t);
      if (!this.act || this.act.kind === 'blink') this.updateRoll(t, dt);
      // eyes popping back after the dizzy spell: squeezed, then a springy pop
      if (this.popEyes != null) {
        const u = (t - this.popEyes) / 0.32;
        if (u >= 1) this.popEyes = null; else open *= 0.55 + 0.45 * Ease.outBack(clamp(u), 3);
      }
      this.scale = s;
      B.eyeOpen = open;
      B.update(t, dt);
      const tf = `translate(${this.x.toFixed(2)} ${this.y.toFixed(2)}) scale(${((R * s) / 100).toFixed(5)})`;
      if (tf !== this._tf) { this._tf = tf; this.layer.setAttribute('transform', tf); }
    }
  }

  const now = () => window.BuddyRig.Clock.now();

  // the animation loop, paused while nobody can see him (hidden tab, or `el` scrolled off screen):
  // no frames are drawn, and his clock stops, so a walk or a pop-in resumes where it was
  function BuddyLoop(frame, el) {
    const C = window.BuddyRig.Clock;
    let raf = 0, last = C.now(), seen = true;
    const live = () => !document.hidden && seen;
    const tick = () => {
      raf = 0;
      const t = C.now(), dt = Math.min(0.05, Math.max(0, t - last));
      last = t;
      frame(t, dt);
      if (live()) raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      if (live()) { C.start(); if (!raf) { last = C.now(); raf = requestAnimationFrame(tick); } }
      else { C.stop(); if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    };
    document.addEventListener('visibilitychange', sync);
    if (el && 'IntersectionObserver' in window) {
      new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; sync(); }).observe(el);
    }
    sync();
    return { get running() { return !!raf; }, get paused() { return !live(); } };
  }
  window.BuddyLoop = BuddyLoop;
  window.Mascot = Mascot;
  window.BuddyMotion = { sampleClip, clipDur, ARRIVE };
})();
