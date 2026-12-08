// Procedural stand-ins for the photographs that ride the flow.
// Every image is painted in code onto its own canvas, so the page has no image files.
// Each entry is either a round photo ("disc") or a free-floating cutout ("cut").
(function () {
  const ART = (window.ART = {});
  const SIZE = 320;

  // ---------- helpers ----------
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // tileable value noise + fbm, 0..1
  function makeNoise(seed) {
    const N = 64;
    const r = rng(seed);
    const g = new Float32Array(N * N);
    for (let i = 0; i < g.length; i++) g[i] = r();
    const at = (x, y) => g[((y & (N - 1)) * N) + (x & (N - 1))];
    const sm = (t) => t * t * (3 - 2 * t);
    function n(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const xf = sm(x - xi), yf = sm(y - yi);
      const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
      return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
    }
    n.fbm = function (x, y, oct = 4) {
      let s = 0, amp = 0.5, f = 1, tot = 0;
      for (let i = 0; i < oct; i++) {
        s += n(x * f, y * f) * amp;
        tot += amp;
        amp *= 0.5;
        f *= 2.03;
      }
      return s / tot;
    };
    return n;
  }

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

  function canvas(s = SIZE) {
    const c = document.createElement("canvas");
    c.width = c.height = s;
    return c;
  }

  // per-pixel painter: fn(x, y) in 0..1 returns [r,g,b] or [r,g,b,a]
  function pixels(ctx, fn) {
    const s = ctx.canvas.width;
    const img = ctx.createImageData(s, s);
    const d = img.data;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const c = fn((x + 0.5) / s, (y + 0.5) / s);
        const i = (y * s + x) * 4;
        d[i] = c[0];
        d[i + 1] = c[1];
        d[i + 2] = c[2];
        d[i + 3] = c.length > 3 ? c[3] : 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // film grain so the flat gradients read as photographs
  function grain(ctx, amt, seed) {
    const s = ctx.canvas.width;
    const img = ctx.getImageData(0, 0, s, s);
    const d = img.data;
    const r = rng(seed);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const g = (r() - 0.5) * amt;
      d[i] += g;
      d[i + 1] += g;
      d[i + 2] += g;
    }
    ctx.putImageData(img, 0, 0);
  }

  function radial(ctx, x, y, r, stops) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  }
  function linear(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  }
  function poly(ctx, pts, S) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * S, y * S) : ctx.moveTo(x * S, y * S)));
    ctx.closePath();
  }

  // ---------- 1. white chocolate square balanced on a lemon, almond on top ----------
  function diamond(ctx, S) {
    ctx.fillStyle = radial(ctx, S * 0.5, S * 0.42, S * 0.72, [
      [0, "#f6f3d6"],
      [0.55, "#e8e4b4"],
      [1, "#c9c38a"],
    ]);
    ctx.fillRect(0, 0, S, S);

    // lemon
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(S * 0.5, S * 1.04, S * 0.34, S * 0.22, 0, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, S * 0.4, S * 0.86, S * 0.4, [
      [0, "#fff07a"],
      [0.35, "#f3cf1c"],
      [0.8, "#d9a908"],
      [1, "#a77a00"],
    ]);
    ctx.fill();
    ctx.restore();
    // contact shadow
    ctx.save();
    ctx.filter = "blur(4px)";
    ctx.fillStyle = "rgba(110,70,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(S * 0.5, S * 0.84, S * 0.09, S * 0.022, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // chocolate square standing on a corner; offset gives the slab depth
    const cx = 0.5, cy = 0.585, a = 0.205;
    const T = [cx, cy - a], R = [cx + a, cy], B = [cx, cy + a], L = [cx - a, cy];
    const off = [0.022, 0.03];
    const add = (p) => [p[0] + off[0], p[1] + off[1]];
    ctx.fillStyle = "#b99d78";
    poly(ctx, [R, B, add(B), add(R)], S);
    ctx.fill();
    ctx.fillStyle = "#cdb48f";
    poly(ctx, [L, B, add(B), [L[0] + off[0] * 0.3, L[1] + off[1] * 0.4]], S);
    ctx.fill();
    ctx.fillStyle = linear(ctx, L[0] * S, T[1] * S, R[0] * S, B[1] * S, [
      [0, "#f6eddc"],
      [0.5, "#ead9bd"],
      [1, "#d3bd99"],
    ]);
    poly(ctx, [T, R, B, L], S);
    ctx.fill();
    // soft bevel
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = S * 0.006;
    ctx.beginPath();
    ctx.moveTo(L[0] * S, L[1] * S);
    ctx.lineTo(T[0] * S, T[1] * S);
    ctx.lineTo(R[0] * S, R[1] * S);
    ctx.stroke();
    // little shadow the almond throws on the slab
    ctx.save();
    ctx.filter = "blur(3px)";
    ctx.fillStyle = "rgba(120,90,50,0.35)";
    ctx.beginPath();
    ctx.ellipse(S * 0.515, S * 0.405, S * 0.03, S * 0.012, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // almond
    ctx.save();
    ctx.translate(S * 0.5, S * 0.3);
    ctx.rotate(0.08);
    ctx.beginPath();
    ctx.moveTo(0, -S * 0.1);
    ctx.bezierCurveTo(S * 0.06, -S * 0.07, S * 0.055, S * 0.06, 0, S * 0.085);
    ctx.bezierCurveTo(-S * 0.055, S * 0.06, -S * 0.06, -S * 0.07, 0, -S * 0.1);
    ctx.fillStyle = radial(ctx, -S * 0.02, -S * 0.02, S * 0.1, [
      [0, "#d2a676"],
      [0.6, "#a87146"],
      [1, "#6e4425"],
    ]);
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = "rgba(80,45,20,0.45)";
    ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(i * S * 0.009, -S * 0.1);
      ctx.quadraticCurveTo(i * S * 0.016, 0, i * S * 0.008, S * 0.09);
      ctx.stroke();
    }
    ctx.restore();
    grain(ctx, 10, 11);
  }

  // ---------- 2. giraffe-print chunk (cutout) ----------
  function giraffe(ctx, S) {
    const r = rng(7);
    const n = makeNoise(3);
    // voronoi patches
    const pts = [];
    const G = 6;
    for (let gy = -1; gy <= G; gy++)
      for (let gx = -1; gx <= G; gx++) pts.push([(gx + 0.2 + r() * 0.6) / G, (gy + 0.2 + r() * 0.6) / G, r()]);
    const tex = canvas(S);
    const tctx = tex.getContext("2d");
    const cream = hex("#e9d8b8"), dark = hex("#3f2212"), mid = hex("#7a4726");
    pixels(tctx, (x, y) => {
      // warp the lookup so the cells get the wobbly giraffe edges
      const wx = x + (n.fbm(x * 9, y * 9, 3) - 0.5) * 0.05;
      const wy = y + (n.fbm(x * 9 + 40, y * 9, 3) - 0.5) * 0.05;
      let d1 = 9, d2 = 9, id = 0;
      for (const p of pts) {
        const dx = wx - p[0], dy = wy - p[1];
        const d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d; id = p[2]; }
        else if (d < d2) d2 = d;
      }
      const edge = Math.sqrt(d2) - Math.sqrt(d1);
      const line = 1 - sstep(0.012, 0.022, edge);
      const shade = sstep(0.02, 0.09, edge);
      let c = mixc(mid, dark, 0.35 + id * 0.4 + shade * 0.25);
      c = mixc(c, cream, line);
      const v = 0.85 + n.fbm(x * 30, y * 30, 2) * 0.3;
      return [c[0] * v, c[1] * v, c[2] * v];
    });

    const F = [[0.42, 0.06], [0.7, 0.15], [0.6, 0.94], [0.32, 0.86]];
    const L = [[0.32, 0.86], [0.42, 0.06], [0.34, 0.1], [0.24, 0.88]];
    ctx.save();
    poly(ctx, L, S);
    ctx.clip();
    ctx.drawImage(tex, -S * 0.07, 0);
    ctx.fillStyle = "rgba(10,4,0,0.62)";
    ctx.fillRect(0, 0, S, S);
    ctx.restore();
    ctx.save();
    poly(ctx, F, S);
    ctx.clip();
    ctx.drawImage(tex, 0, 0);
    ctx.fillStyle = linear(ctx, S * 0.35, 0, S * 0.7, S * 0.2, [
      [0, "rgba(255,240,220,0.08)"],
      [0.6, "rgba(0,0,0,0.12)"],
      [1, "rgba(0,0,0,0.45)"],
    ]);
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = linear(ctx, 0, 0, 0, S, [
      [0, "rgba(0,0,0,0.25)"],
      [0.5, "rgba(0,0,0,0)"],
      [1, "rgba(0,0,0,0.35)"],
    ]);
    ctx.fillRect(0, 0, S, S);
    ctx.restore();
    // lit top edge
    ctx.strokeStyle = "rgba(255,235,210,0.35)";
    ctx.lineWidth = S * 0.006;
    ctx.beginPath();
    ctx.moveTo(L[2][0] * S, L[2][1] * S);
    ctx.lineTo(F[0][0] * S, F[0][1] * S);
    ctx.lineTo(F[1][0] * S, F[1][1] * S);
    ctx.stroke();
  }

  // ---------- 3. dalmatian lying on stone ----------
  function dalmatian(ctx, S) {
    const r = rng(21);
    const n = makeNoise(5);
    // a dalmatian lying across the frame: big flank, a foreleg, the head off the top-left
    function body() {
      ctx.beginPath();
      ctx.moveTo(-S * 0.05, S * 0.18);
      ctx.bezierCurveTo(S * 0.2, S * 0.02, S * 0.55, S * 0.06, S * 0.8, S * 0.14);
      ctx.bezierCurveTo(S * 1.02, S * 0.2, S * 1.08, S * 0.5, S * 0.95, S * 0.62);
      ctx.bezierCurveTo(S * 0.82, S * 0.72, S * 0.6, S * 0.68, S * 0.5, S * 0.72);
      ctx.bezierCurveTo(S * 0.42, S * 0.8, S * 0.3, S * 0.86, S * 0.1, S * 0.84);
      ctx.lineTo(-S * 0.05, S * 0.84);
      ctx.closePath();
    }
    // white fur with soft form shading and fine hair texture, painted on its own layer
    const fur = canvas(S);
    pixels(fur.getContext("2d"), (x, y) => {
      const f = n.fbm(x * 40, y * 12, 2);
      const sh = sstep(0.1, 0.9, Math.hypot(x - 0.42, y - 0.3));
      const v = mix(246, 176, sh * 0.8) + (f - 0.5) * 22;
      return [v, v * 0.99, v * 0.96];
    });
    // sandy rocks behind
    pixels(ctx, (x, y) => {
      const v = n.fbm(x * 4, y * 4, 4);
      return mixc(hex("#9c8a76"), hex("#e1d3bf"), sstep(0.25, 0.8, v + (y - 0.4) * 0.5));
    });
    ctx.save();
    ctx.filter = "blur(7px)";
    ctx.fillStyle = "rgba(50,35,20,0.5)";
    ctx.translate(S * 0.02, S * 0.05);
    body();
    ctx.fill();
    ctx.restore();
    ctx.save();
    body();
    ctx.clip();
    ctx.drawImage(fur, 0, 0);
    // spots: many small, irregular, a few larger
    ctx.fillStyle = "#151412";
    for (let i = 0; i < 420; i++) {
      const x = r(), y = r();
      const s = S * (0.005 + Math.pow(r(), 2.4) * 0.024);
      ctx.save();
      ctx.translate(x * S, y * S);
      ctx.rotate(r() * Math.PI);
      ctx.globalAlpha = 0.82 + r() * 0.18;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * (0.5 + r() * 0.45), 0, 0, Math.PI * 2);
      ctx.ellipse(s * 0.45, s * 0.15, s * 0.55, s * 0.4, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    // fold line between flank and leg
    ctx.strokeStyle = "rgba(90,80,70,0.45)";
    ctx.lineWidth = S * 0.012;
    ctx.beginPath();
    ctx.moveTo(S * 0.0, S * 0.62);
    ctx.quadraticCurveTo(S * 0.3, S * 0.7, S * 0.5, S * 0.72);
    ctx.stroke();
    ctx.restore();
    grain(ctx, 14, 22);
  }

  // ---------- 4. looking up into a tree canopy ----------
  function tree(ctx, S) {
    const n = makeNoise(9);
    const n2 = makeNoise(10);
    const sky = hex("#e9f3f6"), skyB = hex("#8fbfe0");
    const greens = [hex("#1f3d16"), hex("#3c7424"), hex("#79ac3c"), hex("#c2dc6e")];
    const leafAt = (x, y) => n.fbm(x * 9, y * 9, 5) + Math.hypot(x - 0.5, y - 1.0) * 0.12;
    const leafCol = (x, y) => {
      const tone = n2.fbm(x * 18, y * 18, 3) * 0.75 + (1 - y) * 0.25;
      return tone < 0.4 ? mixc(greens[0], greens[1], tone / 0.4) : tone < 0.62 ? mixc(greens[1], greens[2], (tone - 0.4) / 0.22) : mixc(greens[2], greens[3], (tone - 0.62) / 0.38);
    };
    pixels(ctx, (x, y) => {
      const leaf = sstep(0.4, 0.48, leafAt(x, y));
      const s = mixc(sky, skyB, sstep(0.3, 0.8, n2(x * 5, y * 5)));
      return mixc(s, leafCol(x, y), leaf);
    });
    // trunk and limbs radiate up and out from the bottom centre
    const r = rng(33);
    const segs = [];
    function limb(x, y, ang, len, w, depth) {
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      const mx = (x + x2) / 2 + (r() - 0.5) * len * 0.45, my = (y + y2) / 2 + (r() - 0.5) * len * 0.45;
      segs.push([x, y, mx, my, x2, y2, w, depth]);
      if (depth < 5 && w > 1.2) {
        const k = depth === 0 ? 5 : r() < 0.4 ? 3 : 2;
        for (let i = 0; i < k; i++) {
          // seen from below, the limbs fan up and outward from the trunk
          const a = depth === 0 ? -Math.PI * 0.86 + (i / (k - 1)) * Math.PI * 0.72 + (r() - 0.5) * 0.15 : ang + (i - (k - 1) / 2) * (0.38 + r() * 0.3) + (r() - 0.5) * 0.3;
          // keep every limb climbing; nothing grows sideways across the sky
          const up = Math.min(-0.3, Math.max(-Math.PI + 0.3, a));
          limb(x2, y2, up, len * (depth === 0 ? 1.0 : 0.58 + r() * 0.14), w * (depth === 0 ? 0.45 : 0.56), depth + 1);
        }
      }
    }
    limb(S * 0.5, S * 1.12, -Math.PI / 2, S * 0.4, S * 0.21, 0);
    ctx.lineCap = "round";
    // dark core, then a lit side so the limbs read as round
    for (const [x, y, mx, my, x2, y2, w] of segs) {
      ctx.strokeStyle = "#2f2015";
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.stroke();
    }
    for (const [x, y, mx, my, x2, y2, w] of segs) {
      if (w < 3) continue;
      ctx.strokeStyle = "rgba(150,110,78,0.55)";
      ctx.lineWidth = w * 0.35;
      const o = -w * 0.22;
      ctx.beginPath();
      ctx.moveTo(x + o, y);
      ctx.quadraticCurveTo(mx + o, my, x2 + o, y2);
      ctx.stroke();
    }
    // furrowed bark on the trunk
    ctx.save();
    ctx.beginPath();
    ctx.rect(S * 0.38, S * 0.7, S * 0.24, S * 0.3);
    ctx.clip();
    for (let i = 0; i < 40; i++) {
      const x = S * (0.4 + r() * 0.2);
      ctx.strokeStyle = r() < 0.5 ? "rgba(25,12,5,0.45)" : "rgba(170,125,90,0.35)";
      ctx.lineWidth = 1 + r() * 1.5;
      ctx.beginPath();
      ctx.moveTo(x, S);
      ctx.lineTo(x + (r() - 0.5) * 6, S * (0.72 + r() * 0.12));
      ctx.stroke();
    }
    ctx.restore();
    // foliage in front of the finer branches
    for (let i = 0; i < 5200; i++) {
      const x = r(), y = r();
      if (leafAt(x, y) < 0.44 || y > 0.78 + r() * 0.15) continue;
      const c = leafCol(x, y);
      ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},0.92)`;
      ctx.beginPath();
      ctx.ellipse(x * S, y * S, S * (0.004 + r() * 0.006), S * 0.0035, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    grain(ctx, 12, 32);
  }

  // ---------- 5. twisted chrome sculpture on grey ----------
  function chrome(ctx, S) {
    const n = makeNoise(13);
    const top = 0.16, bot = 0.86;
    const width = (y) => {
      const t = (y - top) / (bot - top);
      return 0.44 - Math.sin(t * Math.PI) * 0.1 + t * 0.03;
    };
    const twist = (y) => Math.sin((y - top) * 7.5) * 0.035;
    pixels(ctx, (x, y) => {
      const bg = mix(232, 190, Math.hypot(x - 0.45, y - 0.4) * 1.3);
      if (y < top || y > bot) return [bg, bg, bg];
      const w = width(y);
      const xl = 0.5 - w / 2 + twist(y), xr = 0.5 + w / 2 + twist(y + 0.18);
      if (x < xl || x > xr) {
        const sh = x > xr && x < xr + 0.04 ? 0.88 : 1;
        return [bg * sh, bg * sh, bg * sh];
      }
      const u = (x - xl) / (xr - xl);
      // a band of sky and floor reflections wrapped round a twisting form
      const phase = u * 5.2 + (y - top) * 10 + Math.sin(y * 9) * 1.6;
      let v = 0.5 + 0.5 * Math.cos(phase);
      v = sstep(0.12, 0.88, v);
      v = mix(v, 1 - u, 0.18);
      v += (n.fbm(x * 18, y * 18, 2) - 0.5) * 0.08;
      const edge = Math.min(u, 1 - u);
      v *= mix(0.55, 1, sstep(0, 0.08, edge));
      const c = clamp(18 + v * 235, 0, 255);
      return [c, c, c * 1.01];
    });
    // the open top rim
    ctx.save();
    const w0 = width(top) * S, x0 = (0.5 + twist(top) + 0.018) * S;
    ctx.beginPath();
    ctx.ellipse(x0, top * S, w0 / 2, S * 0.035, 0, 0, Math.PI * 2);
    ctx.fillStyle = linear(ctx, x0 - w0 / 2, 0, x0 + w0 / 2, 0, [
      [0, "#3c3c3c"],
      [0.5, "#f2f2f2"],
      [1, "#5a5a5a"],
    ]);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x0, top * S + 2, w0 / 2 - 6, S * 0.024, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#1c1c1c";
    ctx.fill();
    ctx.restore();
    grain(ctx, 8, 14);
  }

  // ---------- 6. wooden lounger slats with tennis balls ----------
  function chair(ctx, S) {
    const n = makeNoise(17);
    pixels(ctx, (x, y) => {
      const v = n.fbm(x * 6, y * 6, 4);
      return mixc(hex("#2c3529"), hex("#56614f"), v);
    });
    const r = rng(41);
    ctx.save();
    ctx.translate(S * 0.56, S * 0.42);
    ctx.rotate(-0.42);
    // frame rails
    ctx.fillStyle = "#5e2410";
    ctx.fillRect(-S * 0.42, -S * 0.3, S * 0.05, S * 0.75);
    ctx.fillRect(S * 0.38, -S * 0.3, S * 0.05, S * 0.75);
    for (let i = 0; i < 7; i++) {
      const y = -S * 0.32 + i * S * 0.085;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(-S * 0.46, y + S * 0.018, S * 0.94, S * 0.06);
      const g = linear(ctx, 0, y, 0, y + S * 0.06, [
        [0, "#c0602f"],
        [0.25, "#9a4220"],
        [1, "#6e2b13"],
      ]);
      ctx.fillStyle = g;
      ctx.fillRect(-S * 0.48, y, S * 0.94, S * 0.06);
      ctx.strokeStyle = "rgba(60,20,5,0.35)";
      ctx.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        const yy = y + S * 0.01 + r() * S * 0.045;
        ctx.moveTo(-S * 0.48, yy);
        ctx.bezierCurveTo(-S * 0.1, yy + 2, S * 0.1, yy - 2, S * 0.46, yy + 1);
        ctx.stroke();
      }
    }
    // cross brace
    ctx.fillStyle = "#4c1c0b";
    ctx.save();
    ctx.rotate(0.9);
    ctx.fillRect(-S * 0.03, -S * 0.1, S * 0.05, S * 0.55);
    ctx.restore();
    ctx.restore();
    // tennis balls
    [[0.1, 0.58, 0.05], [0.2, 0.74, 0.048], [0.08, 0.86, 0.045]].forEach(([x, y, rr]) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x * S, y * S, rr * S, 0, Math.PI * 2);
      ctx.fillStyle = radial(ctx, (x - rr * 0.35) * S, (y - rr * 0.35) * S, rr * S * 1.4, [
        [0, "#f2ff7a"],
        [0.5, "#c9e02c"],
        [1, "#6f8410"],
      ]);
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = "rgba(255,255,240,0.8)";
      ctx.lineWidth = S * 0.006;
      ctx.beginPath();
      ctx.arc((x + rr * 0.9) * S, y * S, rr * S * 0.8, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
    });
    grain(ctx, 14, 42);
  }

  // ---------- 7. pomegranate seeds and a knife ----------
  function pomegranate(ctx, S) {
    ctx.fillStyle = radial(ctx, S * 0.5, S * 0.5, S * 0.72, [
      [0, "#4a0e10"],
      [1, "#1d0405"],
    ]);
    ctx.fillRect(0, 0, S, S);
    const r = rng(51);
    for (let i = 0; i < 160; i++) {
      const x = r(), y = r();
      if (Math.hypot(x - 0.6, y - 0.55) > 0.42) continue;
      const rr = S * (0.018 + r() * 0.02);
      ctx.beginPath();
      ctx.ellipse(x * S, y * S, rr, rr * 0.8, r() * 3, 0, Math.PI * 2);
      ctx.fillStyle = radial(ctx, x * S - rr * 0.3, y * S - rr * 0.3, rr * 1.3, [
        [0, "#ff5a5f"],
        [0.4, "#c0141f"],
        [1, "#58050b"],
      ]);
      ctx.fill();
    }
    // knife
    ctx.save();
    ctx.translate(S * 0.36, S * 0.4);
    ctx.rotate(-0.9);
    ctx.fillStyle = "#2a1610";
    ctx.fillRect(-S * 0.42, -S * 0.035, S * 0.3, S * 0.07);
    ctx.fillStyle = linear(ctx, 0, -S * 0.04, 0, S * 0.04, [
      [0, "#f3f3f3"],
      [0.5, "#9a9a9a"],
      [1, "#5c5c5c"],
    ]);
    ctx.beginPath();
    ctx.moveTo(-S * 0.12, -S * 0.04);
    ctx.lineTo(S * 0.3, -S * 0.02);
    ctx.lineTo(S * 0.34, S * 0.03);
    ctx.lineTo(-S * 0.12, S * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    grain(ctx, 12, 52);
  }

  // ---------- 8. glossy red anthurium heart ----------
  function anthurium(ctx, S) {
    ctx.fillStyle = radial(ctx, S * 0.5, S * 0.45, S * 0.75, [
      [0, "#a3141a"],
      [0.6, "#7d0b10"],
      [1, "#4a0508"],
    ]);
    ctx.fillRect(0, 0, S, S);
    ctx.save();
    ctx.translate(S * 0.52, S * 0.5);
    ctx.rotate(0.35);
    ctx.beginPath();
    ctx.moveTo(0, -S * 0.18);
    ctx.bezierCurveTo(S * 0.18, -S * 0.36, S * 0.34, -S * 0.08, S * 0.06, S * 0.3);
    ctx.quadraticCurveTo(0, S * 0.36, -S * 0.06, S * 0.3);
    ctx.bezierCurveTo(-S * 0.34, -S * 0.08, -S * 0.18, -S * 0.36, 0, -S * 0.18);
    ctx.fillStyle = radial(ctx, -S * 0.08, -S * 0.08, S * 0.4, [
      [0, "#ff3b3f"],
      [0.5, "#d0121b"],
      [1, "#760710"],
    ]);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,225,225,0.85)";
    ctx.lineWidth = S * 0.012;
    ctx.beginPath();
    ctx.moveTo(-S * 0.02, -S * 0.2);
    ctx.bezierCurveTo(-S * 0.18, -S * 0.32, -S * 0.32, -S * 0.08, -S * 0.08, S * 0.26);
    ctx.stroke();
    // spadix
    ctx.strokeStyle = "#f0e0b8";
    ctx.lineWidth = S * 0.03;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -S * 0.12);
    ctx.quadraticCurveTo(S * 0.06, -S * 0.25, S * 0.02, -S * 0.34);
    ctx.stroke();
    ctx.restore();
    grain(ctx, 10, 62);
  }

  // ---------- 9. roasted coffee bean ----------
  function coffee(ctx, S) {
    ctx.fillStyle = linear(ctx, 0, 0, S * 0.3, S, [
      [0, "#2c120b"],
      [0.55, "#5a2716"],
      [1, "#7a3a22"],
    ]);
    ctx.fillRect(0, 0, S, S);
    const n = makeNoise(19);
    ctx.save();
    ctx.translate(S * 0.52, S * 0.47);
    ctx.rotate(-0.38);
    // soft shadow below the floating bean
    ctx.save();
    ctx.filter = "blur(10px)";
    ctx.fillStyle = "rgba(15,4,1,0.55)";
    ctx.beginPath();
    ctx.ellipse(S * 0.03, S * 0.09, S * 0.33, S * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // bean body
    ctx.beginPath();
    ctx.ellipse(0, 0, S * 0.34, S * 0.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, -S * 0.1, -S * 0.1, S * 0.42, [
      [0, "#b07a5a"],
      [0.35, "#8a5637"],
      [0.75, "#5a3020"],
      [1, "#2a120a"],
    ]);
    ctx.fill();
    ctx.clip();
    // roasted, slightly wrinkled surface
    const img = ctx.getImageData(0, 0, S, S);
    const d = img.data;
    const ca = Math.cos(-0.38), sa = Math.sin(-0.38);
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        // putImageData ignores the clip, so test the bean outline by hand
        const dx = x - S * 0.52, dy = y - S * 0.47;
        const lx = (ca * dx + sa * dy) / (S * 0.34), ly = (-sa * dx + ca * dy) / (S * 0.2);
        if (lx * lx + ly * ly > 1) continue;
        const i = (y * S + x) * 4;
        const v = (n.fbm(x / S * 22, y / S * 22, 3) - 0.5) * 38;
        d[i] += v; d[i + 1] += v * 0.8; d[i + 2] += v * 0.6;
      }
    ctx.putImageData(img, 0, 0);
    // the crease runs along the long axis, a little S-shaped
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(205,150,115,0.5)";
    ctx.lineWidth = S * 0.012;
    ctx.beginPath();
    ctx.moveTo(-S * 0.3, S * 0.012);
    ctx.bezierCurveTo(-S * 0.1, -S * 0.05, S * 0.08, S * 0.06, S * 0.3, -S * 0.004);
    ctx.stroke();
    ctx.strokeStyle = "#220c05";
    ctx.lineWidth = S * 0.026;
    ctx.beginPath();
    ctx.moveTo(-S * 0.3, S * 0.03);
    ctx.bezierCurveTo(-S * 0.1, -S * 0.03, S * 0.08, S * 0.08, S * 0.3, S * 0.014);
    ctx.stroke();
    // rim light along the top
    ctx.strokeStyle = "rgba(230,180,140,0.35)";
    ctx.lineWidth = S * 0.02;
    ctx.beginPath();
    ctx.ellipse(0, S * 0.01, S * 0.33, S * 0.19, 0, Math.PI * 1.1, Math.PI * 1.75);
    ctx.stroke();
    ctx.restore();
    grain(ctx, 10, 72);
  }

  // ---------- 10. nose of a white jet ----------
  function jet(ctx, S) {
    ctx.fillStyle = linear(ctx, 0, 0, S * 0.6, S, [
      [0, "#e6e6e6"],
      [1, "#7c7c7c"],
    ]);
    ctx.fillRect(0, 0, S, S);
    ctx.beginPath();
    ctx.moveTo(S * 0.05, S * 0.64);
    ctx.bezierCurveTo(S * 0.12, S * 0.36, S * 0.5, S * 0.2, S * 1.05, S * 0.18);
    ctx.lineTo(S * 1.05, S * 1.05);
    ctx.lineTo(S * 0.2, S * 1.05);
    ctx.bezierCurveTo(S * 0.1, S * 0.9, S * 0.04, S * 0.75, S * 0.05, S * 0.64);
    ctx.fillStyle = linear(ctx, 0, S * 0.22, 0, S, [
      [0, "#fbfbfb"],
      [0.35, "#e2e2e2"],
      [0.7, "#a7a7a7"],
      [1, "#6c6c6c"],
    ]);
    ctx.fill();
    // cockpit windows
    ctx.fillStyle = "#2a2a2a";
    ctx.strokeStyle = "#d6d6d6";
    ctx.lineWidth = S * 0.008;
    const wins = [
      [[0.36, 0.38], [0.43, 0.33], [0.44, 0.4], [0.38, 0.43]],
      [[0.46, 0.32], [0.53, 0.3], [0.53, 0.38], [0.47, 0.39]],
      [[0.56, 0.29], [0.62, 0.28], [0.61, 0.36], [0.56, 0.37]],
    ];
    wins.forEach((w) => {
      poly(ctx, w, S);
      ctx.fill();
      ctx.stroke();
    });
    // panel lines and door
    ctx.strokeStyle = "rgba(70,70,70,0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(S * 0.73, S * 0.26);
    ctx.lineTo(S * 0.73, S * 0.95);
    ctx.moveTo(S * 0.3, S * 0.52);
    ctx.quadraticCurveTo(S * 0.6, S * 0.44, S, S * 0.42);
    ctx.stroke();
    ctx.strokeRect(S * 0.58, S * 0.7, S * 0.07, S * 0.12);
    grain(ctx, 8, 82);
  }

  // ---------- 11. dark rippled moss / fabric ----------
  function moss(ctx, S) {
    const n = makeNoise(23);
    const n2 = makeNoise(24);
    pixels(ctx, (x, y) => {
      // broad diagonal folds of a velvety cloth...
      const fold = Math.sin((x * 0.75 - y) * 7.5 + n.fbm(x * 2, y * 2, 3) * 5);
      const lit = sstep(-0.6, 1, fold) * sstep(1.25, 0.15, Math.hypot(x - 0.7, y - 0.35));
      // ...covered in fine crinkled ridges
      // contour lines of a noise field read as crinkled, uneven ridges
      const w = n2.fbm(x * 3, y * 3, 5);
      const ridge = Math.pow(0.5 + 0.5 * Math.sin(w * 95 + (x + y) * 8), 2);
      const v = lit * (0.35 + 0.65 * ridge);
      return [7 + v * 96, 10 + v * 122, 4 + v * 40];
    });
  }

  // ---------- 12. glossy blue blob (cutout) ----------
  function blueblob(ctx, S) {
    // a glossy blue scoop, seen into its bowl, floating in the dark
    ctx.fillStyle = radial(ctx, S * 0.5, S * 0.5, S * 0.5, [
      [0, "#0b1238"],
      [0.6, "#05081c"],
      [1, "#000000"],
    ]);
    ctx.fillRect(0, 0, S, S);
    ctx.save();
    ctx.translate(S * 0.52, S * 0.5);
    ctx.rotate(0.12);
    ctx.scale(1.3, 1.3);
    const outer = () => {
      ctx.beginPath();
      ctx.moveTo(-S * 0.16, -S * 0.3);
      ctx.bezierCurveTo(-S * 0.02, -S * 0.36, S * 0.2, -S * 0.32, S * 0.2, -S * 0.18);
      ctx.bezierCurveTo(S * 0.2, S * 0.1, S * 0.12, S * 0.32, -S * 0.04, S * 0.33);
      ctx.bezierCurveTo(-S * 0.18, S * 0.34, -S * 0.2, S * 0.12, -S * 0.18, -S * 0.05);
      ctx.bezierCurveTo(-S * 0.17, -S * 0.18, -S * 0.2, -S * 0.26, -S * 0.16, -S * 0.3);
      ctx.closePath();
    };
    ctx.save();
    ctx.filter = "blur(10px)";
    ctx.fillStyle = "rgba(40,80,255,0.45)";
    outer();
    ctx.fill();
    ctx.restore();
    outer();
    ctx.fillStyle = linear(ctx, -S * 0.2, 0, S * 0.2, 0, [
      [0, "#0f1c8c"],
      [0.5, "#1f3cf0"],
      [1, "#0a1460"],
    ]);
    ctx.fill();
    ctx.clip();
    // the bright inner bowl
    ctx.beginPath();
    ctx.moveTo(-S * 0.08, -S * 0.27);
    ctx.bezierCurveTo(S * 0.04, -S * 0.3, S * 0.16, -S * 0.26, S * 0.15, -S * 0.14);
    ctx.bezierCurveTo(S * 0.14, S * 0.08, S * 0.08, S * 0.26, -S * 0.04, S * 0.26);
    ctx.bezierCurveTo(-S * 0.12, S * 0.26, -S * 0.12, S * 0.0, -S * 0.1, -S * 0.12);
    ctx.closePath();
    ctx.fillStyle = radial(ctx, S * 0.02, -S * 0.05, S * 0.32, [
      [0, "#5b86ff"],
      [0.6, "#2f5bff"],
      [1, "#1838d8"],
    ]);
    ctx.fill();
    // white rim catching the light along the left and bottom
    ctx.filter = "blur(1.5px)";
    ctx.strokeStyle = "rgba(235,240,255,0.95)";
    ctx.lineWidth = S * 0.02;
    ctx.beginPath();
    ctx.moveTo(-S * 0.1, -S * 0.12);
    ctx.bezierCurveTo(-S * 0.12, S * 0.02, -S * 0.11, S * 0.25, -S * 0.03, S * 0.27);
    ctx.bezierCurveTo(S * 0.06, S * 0.28, S * 0.11, S * 0.16, S * 0.13, S * 0.04);
    ctx.stroke();
    ctx.restore();
    grain(ctx, 6, 12);
  }

  // ---------- 13. paint brush on red ----------
  function brush(ctx, S) {
    ctx.fillStyle = radial(ctx, S * 0.5, S * 0.5, S * 0.72, [
      [0, "#b83c1a"],
      [0.6, "#8e2a10"],
      [1, "#55140a"],
    ]);
    ctx.fillRect(0, 0, S, S);
    ctx.save();
    ctx.translate(S * 0.5, 0);
    ctx.rotate(0.06);
    ctx.save();
    ctx.filter = "blur(6px)";
    ctx.fillStyle = "rgba(40,6,0,0.5)";
    ctx.fillRect(S * 0.0, 0, S * 0.12, S * 0.92);
    ctx.restore();
    ctx.fillStyle = linear(ctx, -S * 0.05, 0, S * 0.05, 0, [
      [0, "#7d5330"],
      [0.4, "#d4a774"],
      [1, "#6e4626"],
    ]);
    ctx.fillRect(-S * 0.045, -S * 0.02, S * 0.09, S * 0.5);
    ctx.fillStyle = linear(ctx, -S * 0.06, 0, S * 0.06, 0, [
      [0, "#6b6b6b"],
      [0.45, "#f0f0f0"],
      [1, "#5a5a5a"],
    ]);
    ctx.fillRect(-S * 0.055, S * 0.47, S * 0.11, S * 0.13);
    ctx.beginPath();
    ctx.moveTo(-S * 0.055, S * 0.6);
    ctx.quadraticCurveTo(-S * 0.07, S * 0.78, -S * 0.01, S * 0.9);
    ctx.lineTo(S * 0.01, S * 0.9);
    ctx.quadraticCurveTo(S * 0.07, S * 0.78, S * 0.055, S * 0.6);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, -S * 0.06, 0, S * 0.06, 0, [
      [0, "#2a1a10"],
      [0.5, "#6a4a30"],
      [1, "#24150c"],
    ]);
    ctx.fill();
    ctx.restore();
    grain(ctx, 12, 92);
  }

  // Order along the stream, top (newest) to bottom (oldest), as in the recording.
  const LIST = [
    ["brush", brush, "disc"],
    ["blueblob", blueblob, "disc"],
    ["moss", moss, "disc"],
    ["jet", jet, "disc"],
    ["coffee", coffee, "disc"],
    ["diamond", diamond, "disc"],
    ["giraffe", giraffe, "cut"],
    ["dalmatian", dalmatian, "disc"],
    ["tree", tree, "disc"],
    ["chrome", chrome, "disc"],
    ["chair", chair, "disc"],
    ["pomegranate", pomegranate, "disc"],
    ["anthurium", anthurium, "disc"],
  ];

  ART.build = function () {
    return LIST.map(([name, paint, kind]) => {
      const c = canvas();
      const ctx = c.getContext("2d", { willReadFrequently: true });
      paint(ctx, SIZE);
      return { name, kind, img: c };
    });
  };
})();
