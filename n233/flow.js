// The stream of orbs: a chain of images spaced evenly along one curve that bows out
// from the top-left corner, swings toward the right edge and tucks back into the
// bottom-left corner. A 2D canvas paints the chain; a WebGL pass then bends it
// through a liquid-glass lens around the screen edge, which stretches anything near
// the edge into rainbow-fringed goo and magnifies orbs entering or leaving at the corners.
//
// Query parameters:  ?t=4.5     freeze the animation at 4.5 s (for comparing stills)
//                   ?capture   stop the clock; call renderFlowAt(t) to draw any moment
//
// Clicking (not dragging) an orb sends a Distortion Waves "vertical" wave out from that
// orb (waves.js, MIT, Jakub Antalik): the orb squeezes while the wave gathers, then the
// rainbow front leaves it and bends the moving chain as it crosses the screen.
(function () {
  const screen = document.getElementById("screen");
  const device = document.getElementById("device");
  const out = document.getElementById("flow");
  const menu = document.querySelector(".menu");
  const flowLayer = document.getElementById("flowLayer");

  const params = new URLSearchParams(location.search);
  const frozenT = params.has("t") ? parseFloat(params.get("t")) : null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const items = window.ART.build();
  const N = Math.max(1, items.length);

  // ---------- layout ----------
  let W = 390, H = 844, DPR = 1;
  const scene = document.createElement("canvas");
  const sctx = scene.getContext("2d");

  function fitDevice() {
    // scale the mockup down on short desktop windows; the phone layout is untouched
    if (window.innerWidth <= 520) {
      device.style.removeProperty("--fit");
      return;
    }
    const s = Math.min(1, (window.innerHeight - 40) / device.offsetHeight, (window.innerWidth - 40) / device.offsetWidth);
    device.style.setProperty("--fit", s.toFixed(4));
  }

  function resize() {
    fitDevice();
    W = screen.clientWidth;
    H = screen.clientHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(W * DPR), ph = Math.round(H * DPR);
    scene.width = out.width = pw;
    scene.height = out.height = ph;
    if (gl) gl.viewport(0, 0, pw, ph);
  }

  // ---------- the curve ----------
  // v runs 0..1 from above the top edge to below the bottom edge.
  // Shape fitted to the recording: the bulge peaks near the vertical middle at ~73% width.
  function pathParams(t) {
    return {
      A: 0.725 + 0.035 * Math.sin(t * 0.31 + 0.6) + 0.015 * Math.sin(t * 0.83),
      c: 0.475 + 0.02 * Math.sin(t * 0.23 + 1.9),
      r: 0.43 + 0.012 * Math.sin(t * 0.41 + 0.3),
      x0: 0.008 + 0.01 * Math.sin(t * 0.5),
    };
  }

  const SAMPLES = 240;
  const px = new Float32Array(SAMPLES + 1);
  const py = new Float32Array(SAMPLES + 1);
  const pv = new Float32Array(SAMPLES + 1);
  const len = new Float32Array(SAMPLES + 1);

  function buildPath(P) {
    let acc = 0;
    for (let i = 0; i <= SAMPLES; i++) {
      const v = i / SAMPLES;
      const yn = -0.13 + v * 1.25;
      const y = yn * H;
      // the lower half of the bow is a little fuller than the upper half
      const lower = yn > P.c;
      const q = (yn - P.c) / (lower ? P.r * 1.07 : P.r);
      const bump = q * q < 1 ? Math.pow(1 - q * q, lower ? 0.8 : 0.7) : 0;
      const x = (P.x0 + P.A * bump) * W;
      px[i] = x;
      py[i] = y;
      pv[i] = v;
      if (i) acc += Math.hypot(x - px[i - 1], y - py[i - 1]);
      len[i] = acc;
    }
    return acc;
  }

  // point at arc length s (binary search over the sampled polyline)
  function at(s) {
    let lo = 0, hi = SAMPLES;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (len[m] < s) lo = m;
      else hi = m;
    }
    const span = len[hi] - len[lo] || 1;
    const f = (s - len[lo]) / span;
    return {
      x: px[lo] + (px[hi] - px[lo]) * f,
      y: py[lo] + (py[hi] - py[lo]) * f,
      v: pv[lo] + (pv[hi] - pv[lo]) * f,
      a: Math.atan2(py[hi] - py[lo], px[hi] - px[lo]),
    };
  }

  // ---------- motion ----------
  // Orbs drift down the curve at ~81 px/s on average (on a 390 px screen), easing between
  // ~46 and ~116 px/s. This is a least-squares fit to orb positions tracked through the
  // recording, integrated in closed form so any moment can be rendered exactly (?t=).
  function autoFlow(t) {
    return (W / 390) * (80.9 * t - 57.6 * Math.sin(0.6 * t) + 7 * Math.cos(0.6 * t) - 752);
  }

  // user input adds momentum, like scrolling the page
  let userFlow = 0, userVel = 0;
  let dragging = false, lastY = 0, lastT = 0;
  // a press that has not moved far yet may still be a click on an orb
  let press = null;

  screen.addEventListener("wheel", (e) => {
    // the calendar scrolls itself; the stream sleeps behind it
    if (calendarOpen || e.target.closest(".book")) return;
    e.preventDefault();
    userVel += e.deltaY * 2.2;
  }, { passive: false });

  screen.addEventListener("pointerdown", (e) => {
    if (calendarOpen || e.target.closest("a,button,.credits,.book")) return;
    dragging = true;
    lastY = e.clientY;
    lastT = performance.now();
    // the orb under the press, taken now: the chain keeps moving until release
    press = { x: e.clientX, y: e.clientY, t: e.timeStamp, flow: userFlow, orb: orbAt(e.clientX, e.clientY) };
    screen.setPointerCapture(e.pointerId);
  });
  screen.addEventListener("pointermove", (e) => {
    if (!dragging) {
      // an inline style, not a class: the wave ignores its views' style changes
      if (e.pointerType === "mouse") flowLayer.style.cursor = !calendarOpen && orbAt(e.clientX, e.clientY) ? "pointer" : "";
      return;
    }
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) press = null;
    const now = performance.now();
    const dy = (lastY - e.clientY) / (parseFloat(device.style.getPropertyValue("--fit")) || 1);
    userFlow += dy;
    userVel = (dy / Math.max(1, now - lastT)) * 1000;
    lastY = e.clientY;
    lastT = now;
  });
  screen.addEventListener("pointerup", (e) => {
    dragging = false;
    const p = press;
    press = null;
    if (!p || !p.orb || calendarOpen || e.timeStamp - p.t > 600) return;
    // a click on an orb, not a drag: give back the few pixels it scrolled and fire
    userFlow = p.flow;
    userVel = 0;
    burst(nearest(p.orb));
  });
  screen.addEventListener("pointercancel", () => {
    dragging = false;
    press = null;
  });

  window.addEventListener("keydown", (e) => {
    if (calendarOpen || e.target.closest("input,textarea,select,button,a")) return;
    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") userVel += 900;
    if (e.key === "ArrowUp" || e.key === "PageUp") userVel -= 900;
  });

  const credits = document.getElementById("credits");
  function setMenu(open) {
    menu.setAttribute("aria-expanded", open ? "true" : "false");
    if (credits) credits.hidden = !open;
  }
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (menu.getAttribute("aria-expanded") === "true") setMenu(false);
    else if (calendarOpen) closeCalendar();
  });
  menu.setAttribute("aria-expanded", "false");

  // ---------- painting the chain ----------
  // where each orb was drawn this frame, in the screen's own CSS px
  let orbs = [];
  // the orb that was clicked: squeezes while the wave gathers, then pops back
  let pressed = null;

  function squeeze(j, t) {
    if (!pressed || pressed.j !== j) return 1;
    const e = t - pressed.t0;
    const down = pressed.down;
    if (e < 0) return 1;
    if (e < down) {
      // ease out to 90%
      const x = e / down;
      return 1 - 0.1 * (1 - Math.pow(1 - x, 3));
    }
    // and back up with a small overshoot
    const x = (e - down) / 0.5;
    if (x >= 1) {
      pressed = null;
      return 1;
    }
    return 1 - 0.1 * Math.exp(-6 * x) * Math.cos(x * 9.5);
  }

  function drawScene(t, flow) {
    orbs = [];
    const P = pathParams(t);
    const L = buildPath(P);
    const spacing = 0.38 * W; // ~148 px between centres along the curve
    const base = 0.2385 * W; // ~93 px orb diameter
    // the whole chain breathes on a ~12 s cycle
    const breathe = 1 + 0.12 * Math.sin(0.52 * t - 3.11);

    sctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    sctx.fillStyle = "#000";
    sctx.fillRect(0, 0, W, H);

    const j0 = Math.floor(-flow / spacing) - 1;
    const j1 = Math.ceil((L - flow) / spacing) + 1;
    for (let j = j0; j <= j1; j++) {
      const s = j * spacing + flow;
      if (s < -spacing * 0.5 || s > L + spacing * 0.5) continue;
      const p = at(Math.max(0, Math.min(L, s)));
      const item = items[((j % N) + N) % N];
      if (!window.ART.ready(item)) continue;
      // and a swell rolls down the screen every ~4.6 s, so each orb grows and shrinks
      // (~70 px to ~125 px) as it travels
      const yn = p.y / H;
      const swell = breathe * (1 + 0.2 * Math.cos(5.46 * yn - 1.365 * t + 3.276)) + 0.03 * Math.sin(j * 2.1);
      const d = base * swell * squeeze(j, t);
      orbs.push({ x: p.x, y: p.y, r: d / 2, j });

      if (item.kind === "disc") {
        sctx.save();
        sctx.beginPath();
        sctx.arc(p.x, p.y, d / 2, 0, Math.PI * 2);
        sctx.clip();
        const spin = Math.sin(t * 0.4 + j) * 0.05;
        sctx.translate(p.x, p.y);
        sctx.rotate(spin);
        sctx.drawImage(item.img, -d / 2 - 1, -d / 2 - 1, d + 2, d + 2);
        sctx.restore();
      } else {
        // cutouts tumble gently instead of sitting in a disc
        const size = d * 1.18;
        sctx.save();
        sctx.translate(p.x, p.y);
        sctx.rotate((p.a - Math.PI / 2) * 0.55 + Math.sin(t * 0.55 + j * 1.3) * 0.25);
        sctx.drawImage(item.img, -size / 2, -size / 2, size, size);
        sctx.restore();
      }
    }
  }

  // ---------- the click wave ----------
  // The screen is the wave's element; the orb canvas inside #flowLayer is its one view.
  // By default this is the library demo's Vertical wave as its playground runs it, with
  // no lean toward the press and the wave's own colourful palette. Timing sits between
  // the demo's "Fast" (1.6) and "Original" (1): a 0.22 s gather, then every time divided
  // by the speed. ?wave=center|vertical and ?speed=1.6 (or window.WAVE_CONFIG, or
  // window.setWave(type, speed) at any time) pick another wave or pace.
  const WAVE_TYPES = ["vertical", "center"];
  const config = window.WAVE_CONFIG || {};
  let waveType = WAVE_TYPES.includes(params.get("wave")) ? params.get("wave") : WAVE_TYPES.includes(config.type) ? config.type : "vertical";
  let waveSpeed = parseFloat(params.get("speed")) || config.speed || 1.15;
  let wave = null;
  let waveStyle = null;
  const DW = window.DistortionWaves;

  function styleFor(type, speed) {
    const style = { ...DW.defaultStyle(type), anticipation: 0.22 };
    if (type === "vertical") style.orientation = 0;
    ["anticipation", "travel", "launchGap", "linger", "rimFade", "hairlineLinger", "hairlineFade", "particleLife"].forEach(
      (k) => (style[k] = style[k] / speed),
    );
    const input = {};
    for (const k in style) if (k !== "type" && k !== "palette" && k !== "cornerRadius" && typeof style[k] === "number") input[k] = style[k];
    return input;
  }

  // ---------- "Let's Talk": the wave carries the page into the booking calendar ----------
  // The same controller runs both waves. For an orb it has one view (the orbs) and the
  // wave passes over them; for "Let's Talk" the calendar (#book, book.js) is set as its
  // second view, and the wave leaves from the button and leaves the calendar behind it.
  // The calendar is set as that second view whenever the page is idle, and pictured
  // ahead of time, so the press starts the wave at once.
  const book = document.getElementById("book");
  const talk = document.querySelector(".talk");
  const intro = document.querySelector(".intro");
  // the copy and the button sit above the wave (data-dw-skip), so they fade out as the
  // front reaches them and back in as it returns
  const fading = [intro, talk];
  fading.forEach((el) => (el.style.transition = "opacity .14s ease"));
  let calendarOpen = false; // where the last "Let's Talk" wave was headed
  let armed = false; // the calendar is the wave's second view
  let mode = null; // "orb" or "talk": which wave ran last
  let prepared = null;

  const running = () => !!(wave && wave.run);

  function opts(extra) {
    return { type: waveType, waveStyle, revealed: calendarOpen, onFinish: finished, ...extra };
  }

  function arm() {
    if (!wave || armed || running()) return;
    wave.reset();
    wave.setRevealedLayer(book);
    armed = true;
    prepared = wave.prepare().catch(() => {});
  }
  function disarm() {
    if (!wave || !armed || calendarOpen) return;
    wave.reset();
    wave.setRevealedLayer(null);
    armed = false;
  }
  const idle = (fn, ms) => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 800 }) : fn()), ms);

  function finished(revealed) {
    if (mode === "orb") {
      idle(arm, 300);
      return;
    }
    settleFades();
    if (!revealed) {
      window.Booking && window.Booking.reset();
    }
  }

  async function openCalendar(e) {
    if (calendarOpen) return;
    setMenu(false);
    if (!wave) return showCalendar(true);
    if (running()) wave.reset();
    if (!armed) arm();
    mode = "talk";
    calendarOpen = true;
    // wait briefly for the pictures, so the lens is there from the first frame
    await Promise.race([prepared, new Promise((r) => setTimeout(r, 450))]);
    if (!calendarOpen) return;
    const at = e && e.detail ? local(e.clientX, e.clientY) : null;
    wave.update(opts({ source: talk, focus: at }));
  }

  function closeCalendar() {
    if (!calendarOpen) return;
    calendarOpen = false;
    if (!wave) return showCalendar(false);
    mode = "talk";
    wave.update(opts({ source: talk }));
  }

  // without the wave (no WebGL or no waves.js), the views simply swap
  function showCalendar(open) {
    calendarOpen = open;
    book.style.opacity = open ? "" : "0";
    book.style.pointerEvents = open ? "" : "none";
    book.toggleAttribute("inert", !open);
    book.setAttribute("aria-hidden", String(!open));
    flowLayer.style.visibility = open ? "hidden" : "";
    settleFades();
    if (!open && window.Booking) window.Booking.reset();
  }

  // where the front is, in CSS px: is this element's middle behind it yet?
  function covered(el) {
    const f = wave.front;
    const g = wave.geom;
    if (!f || !g) return false;
    const r = el.getBoundingClientRect();
    const c = local(r.left + r.width / 2, r.top + r.height / 2);
    const dx = c.x / g.k - f.ox;
    const dy = c.y / g.k - f.oy;
    const cs = Math.cos(f.tilt), sn = Math.sin(f.tilt);
    const u = Math.max(Math.abs(cs * dx + sn * dy) - f.spine, 0);
    const v = -sn * dx + cs * dy;
    // a little ahead of the front, so the fade has finished as it arrives
    return Math.hypot(u * f.squash, v) < f.radius + 36;
  }

  function syncFades() {
    if (mode !== "talk" || !(running() || wave.scrubbing) || !(wave.p > 0 && wave.p < 1)) return;
    for (const el of fading) el.style.opacity = covered(el) ? "0" : "";
  }

  function settleFades() {
    for (const el of fading) {
      el.style.opacity = calendarOpen ? "0" : "";
      el.style.visibility = calendarOpen ? "hidden" : "";
    }
    talk.tabIndex = calendarOpen ? -1 : 0;
  }

  talk.addEventListener("click", (e) => {
    e.preventDefault();
    openCalendar(e);
  });
  if (window.Booking) window.Booking.onClose(closeCalendar);

  if (DW) {
    try {
      waveStyle = styleFor(waveType, waveSpeed);
      wave = new DW.WaveController(screen, flowLayer, null);
      wave.update(opts());
      idle(arm, 600);
    } catch (e) {
      console.warn("distortion wave unavailable", e);
      wave = null;
    }
  }

  window.setWave = (type, speed) => {
    if (!wave) return;
    if (WAVE_TYPES.includes(type)) waveType = type;
    if (speed > 0) waveSpeed = speed;
    waveStyle = styleFor(waveType, waveSpeed);
    wave.update(opts());
    if (armed && !running() && !calendarOpen) prepared = wave.prepare().catch(() => {});
  };

  // the screen's CSS px from a pointer's client position (the mockup may be scaled)
  function local(cx, cy) {
    const b = screen.getBoundingClientRect();
    const k = b.width / (screen.clientWidth || 1) || 1;
    return { x: (cx - b.left) / k, y: (cy - b.top) / k };
  }

  function orbAt(cx, cy) {
    const q = local(cx, cy);
    let best = null;
    for (const o of orbs) {
      const d = Math.hypot(q.x - o.x, q.y - o.y);
      if (d <= o.r + 4 && (!best || d - o.r < best.dist - best.r)) best = { ...o, dist: d };
    }
    return best;
  }

  // the same orb as it is drawn now
  function nearest(orb) {
    return orbs.find((o) => o.j === orb.j) || orb;
  }

  function burst(orb) {
    if (!wave || calendarOpen) return;
    // an orb's wave has the orbs alone as its view
    disarm();
    mode = "orb";
    const r = orb.r;
    pressed = { j: orb.j, t0: currentT, down: waveStyle.anticipation + waveStyle.travel * 0.03 };
    wave.play({ source: { x: orb.x - r, y: orb.y - r, w: r * 2, h: r * 2 }, focus: { x: orb.x, y: orb.y } });
  }
  // for tests: fire from the i-th orb on screen, or reach the controller and orbs
  window.waveFromOrb = (i) => {
    const o = orbs[i ?? 0];
    if (o) burst(o);
    return o;
  };
  // fire from the orb nearest the middle of the screen (the comparison page's "Fire both")
  window.waveFromMiddle = () => {
    let best = null;
    for (const o of orbs) {
      const d = Math.hypot(o.x - W * 0.5, o.y - H * 0.45);
      if (!best || d < best.d) best = { o, d };
    }
    if (best) burst(best.o);
  };
  window.orbWave = {
    get controller() { return wave; },
    get orbs() { return orbs; },
    style: () => waveStyle,
    type: () => waveType,
    get calendarOpen() { return calendarOpen; },
    openCalendar: () => openCalendar(null),
    closeCalendar,
    // for frame-by-frame recording: hold the "Let's Talk" wave at s (0..1)
    scrubTalk(s) {
      if (!wave) return;
      arm();
      mode = "talk";
      wave.update(opts({ source: talk, focus: null, scrub: s }));
      syncFades();
    },
  };

  // ---------- the liquid-glass edge lens ----------
  const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

  const FRAG = `
precision highp float;
uniform sampler2D u_tex;
uniform vec2 u_res;    // screen size in CSS px
uniform float u_rad;   // corner radius of the lens
uniform float u_band;  // how far in from the edge the glass bends light
uniform float u_depth; // how far in the edge pixel looks
uniform float u_refl;  // how far in the glass picks up its soft internal reflection
varying vec2 v_uv;

float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

// where a pixel at p (CSS px) looks into the scene, for one colour channel
vec2 edgeNormal(vec2 c, vec2 hb) {
  vec2 e = vec2(0.75, 0.0);
  return normalize(vec2(box(c + e.xy, hb, u_rad) - box(c - e.xy, hb, u_rad),
                        box(c + e.yx, hb, u_rad) - box(c - e.yx, hb, u_rad)) + 1e-6);
}

vec2 bend(vec2 p, float depth, out float k) {
  vec2 c = p - u_res * 0.5;
  vec2 hb = u_res * 0.5;
  float d = -box(c, hb, u_rad);
  k = 1.0 - clamp(d / u_band, 0.0, 1.0);
  if (k <= 0.0) return p;
  vec2 n = edgeNormal(c, hb);
  float x = clamp(d / u_band, 0.0, 1.0);
  // monotonic remap: the rim samples 'depth' px in, the inner border samples itself
  float ex = u_band / max(u_band - depth, 1.0);
  float f = depth + (u_band - depth) * pow(x, ex);
  return p - n * (f - d);
}

vec4 tap(vec2 p) {
  return texture2D(u_tex, clamp(p / u_res, vec2(0.001), vec2(0.999)));
}

void main() {
  vec2 p = v_uv * u_res;
  float k;
  vec2 g = bend(p, u_depth, k);
  if (k <= 0.0) {
    gl_FragColor = vec4(tap(p).rgb, 1.0);
    return;
  }
  vec2 r = bend(p, u_depth * 0.95, k);
  vec2 b = bend(p, u_depth * 1.06, k);
  // the glass gets softer toward the rim
  float blur = k * k * 7.0;
  vec3 col = vec3(0.0);
  float wsum = 0.0;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    vec2 o = i == 0 ? vec2(0.0) : vec2(cos(fi * 1.0472), sin(fi * 1.0472)) * blur;
    float w = i == 0 ? 2.0 : 1.0;
    col.r += tap(r + o).r * w;
    col.g += tap(g + o).g * w;
    col.b += tap(b + o).b * w;
    wsum += w;
  }
  col /= wsum;
  // a whisper of lift where the glass is thickest
  col *= 1.0 + k * k * 0.18;

  // the rim also catches a blurred, warm reflection of whatever floats further in on
  // the same line: the soft orange bokeh that hugs the edges in the recording
  vec2 n = edgeNormal(p - u_res * 0.5, u_res * 0.5);
  vec2 t = vec2(-n.y, n.x);
  vec2 rp = p - n * u_refl * (0.75 + 0.25 * k);
  vec3 refl = vec3(0.0);
  for (int i = 0; i < 9; i++) {
    float fi = float(i) - 4.0;
    // smeared mostly along the edge, a little across it
    vec2 o = t * fi * 4.5 + n * sin(fi * 1.7) * 6.0;
    refl += tap(rp + o).rgb;
  }
  refl /= 9.0;
  float lum = dot(refl, vec3(0.3, 0.55, 0.15));
  refl = mix(vec3(lum), refl, 1.3) * vec3(1.18, 0.86, 0.58);
  // brightest on the right-hand edge, where the chain swings closest
  float side = mix(0.06, 1.0, smoothstep(-0.2, 0.9, n.x)) * mix(0.55, 1.0, abs(n.x));
  col += refl * pow(k, 2.1) * 0.9 * side;
  gl_FragColor = vec4(col, 1.0);
}`;

  let gl = null, prog, tex, uni = {};
  function initGL() {
    try {
      // the drawing buffer is kept so the click wave can read this canvas every frame
      gl = out.getContext("webgl", { antialias: false, premultipliedAlpha: false, alpha: false, preserveDrawingBuffer: true });
    } catch (e) {
      gl = null;
    }
    if (!gl) return false;
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) {
      console.warn("lens shader failed, drawing without it", e);
      gl = null;
      return false;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    ["u_tex", "u_res", "u_rad", "u_band", "u_depth", "u_refl"].forEach((n) => (uni[n] = gl.getUniformLocation(prog, n)));
    return true;
  }

  let octx = null;
  function present() {
    if (gl) {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scene);
      gl.uniform1i(uni.u_tex, 0);
      gl.uniform2f(uni.u_res, W, H);
      gl.uniform1f(uni.u_rad, 55);
      gl.uniform1f(uni.u_band, 0.2 * W);
      gl.uniform1f(uni.u_depth, 0.135 * W);
      gl.uniform1f(uni.u_refl, 0.42 * W);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else {
      octx = octx || out.getContext("2d");
      octx.drawImage(scene, 0, 0);
    }
  }

  // Render one exact moment, for recording the page frame by frame.
  window.renderFlowAt = (t) => {
    currentT = t;
    drawScene(t, autoFlow(t));
    present();
  };

  // ---------- loop ----------
  initGL();
  resize();
  window.addEventListener("resize", resize);

  const start = performance.now();
  let prev = start;
  const capturing = params.has("capture");
  let currentT = 0;
  function frame(now) {
    if (capturing) return;
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    let t = frozenT !== null ? frozenT : ((now - start) / 1000) * (reduced ? 0.35 : 1);
    currentT = t;

    if (!dragging) {
      userFlow += userVel * dt;
      userVel *= Math.exp(-dt * 3.2);
    }
    syncFades();
    // behind the open calendar the stream sleeps; it wakes as the wave turns back
    if (!(calendarOpen && !running() && wave && wave.p >= 1)) {
      drawScene(t, autoFlow(t) + userFlow);
      present();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
