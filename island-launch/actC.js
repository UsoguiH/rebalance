// Act C — "GLANCE". Rebuilt beat for beat from the second reference (bottom half): a field of tab dots and
// a lens that finds one, the word typed inside it, a glitching box, three terminal bars, a red build meter,
// a giant "NATIVE" pan with marker arrows, and the logo snapping together from two brackets.
// Keys are in reference cells (400 x 240; X = x * 4.8, Y = y * 4.8 - 36).
// O.mode: 'problem' (bars + meter only, our problem copy), 'end' (logo + call to action only)
function actC(id, from, to, off, O = {}) {
scene(id, from, to, off, root => {
  const PROB = O.mode === 'problem', END = O.mode === 'end';
  const X = v => v * 4.8, Y = v => v * 4.8 - 36;
  const mono = (fs, w = 400) => `${w} ${fs.toFixed(2)}px JBM`;
  const BG = '#F0EBE6', DK = '#1c1c1c', RED = '#ff0000';
  const noise = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>')}")`;
  const ADV = .6;                                   // JetBrains Mono advance, em

  // ============================================================ 1. tab dots + lens  (0.2 - 3.7)
  const P1 = el('fill', root, null, `background:${BG}`);
  el('fill', P1, null, `background-image:${noise};opacity:.9`);
  const LABELS = [
    ['overview', 'usage', 'servers', 'tasks', 'notes'],
    ['timer', 'calendar', 'clocks', 'battery', 'downloads'],
    ['network', 'projects', 'agents', 'music', 'clipboard'],
    ['system', 'media', 'focus', 'weather', 'files'],
    ['mail', 'terminal', 'git', 'todo', 'stats']];
  const dotCss = `position:absolute;border-radius:50%;overflow:hidden;
    background:radial-gradient(circle at 34% 30%, #c8fbff 0%, #3fe6ff 26%, #18c2ff 52%, #0b73ee 82%, #0a4fd0 100%)`;
  function grid(parent) {
    const g = el('abs', parent, null, 'width:0;height:0'), dots = [];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
      const d = el('', g, null, `${dotCss};left:${X(-6 + (i - 2) * 60)}px;top:${X(-6 + (j - 2) * 53)}px;width:${X(12)}px;height:${X(12)}px`);
      const sw = el('', d, null, `position:absolute;left:-30%;top:-30%;width:160%;height:160%;background:conic-gradient(from 0deg, rgba(8,70,220,0) 0deg, rgba(8,70,220,.75) 70deg, rgba(8,70,220,0) 150deg, rgba(120,255,255,.6) 230deg, rgba(8,70,220,0) 300deg);filter:blur(${X(.9)}px)`);
      const lb = text(g, LABELS[j][i], `font:italic 500 ${X(5.2).toFixed(2)}px Inter;color:#8f8a84;letter-spacing:-.01em`);
      put(lb, { x: X((i - 2) * 60) - lb.w / 2, y: X((j - 2) * 53 + 9) });
      dots.push({ d, sw, lb, i, j, t0: .28 + hash(i + j * 5, 3) * .3, c: i === 2 && j === 2 });
    }
    return { g, dots };
  }
  const main = grid(P1);
  const lens = el('', P1, null, 'position:absolute;left:0;top:0;border-radius:50%;overflow:hidden');
  const lensBg = el('fill', lens, null, '');
  const clone = grid(lens);
  const orbit = el('fill', lens, `<svg viewBox="-50 -50 100 100" style="width:100%;height:100%;display:block"><ellipse cx="0" cy="0" rx="46" ry="15" fill="none" stroke="#9aa0c8" stroke-width=".35" stroke-dasharray="1.4 1.2" transform="rotate(-14)"/><ellipse cx="0" cy="0" rx="40" ry="22" fill="none" stroke="#c39ac8" stroke-width=".3" stroke-dasharray="1 1.2" transform="rotate(18)"/></svg>`, '');
  const dark = el('fill', lens, null, `background:radial-gradient(circle at 40% 35%, #2a3a40 0%, ${DK} 70%)`);
  const rim = el('fill', lens, null, `border-radius:50%;box-shadow:inset 0 0 0 ${X(.6)}px rgba(255,255,255,.85), inset 0 ${X(2)}px ${X(6)}px rgba(255,255,255,.5), inset 0 -${X(2)}px ${X(7)}px rgba(60,60,90,.18)`);
  const box = el('', P1, null, `position:absolute;left:0;top:0;border:${X(.35)}px solid #e0464a`);
  const coord = text(P1, 'x: 884  y: 461', `font:${mono(X(3), 500)};color:#7d5a5a`);
  const big = el('', P1, null, 'position:absolute;left:0;top:0;border-radius:50%;overflow:hidden');
  el('fill', big, null, `background:radial-gradient(circle at 40% 35%, #2a3a40 0%, ${DK} 70%)`);
  const fsG = X(19.25 / ADV);
  const G1 = [...'GLANCE'].map(c => text(root, c, `font:${mono(fsG, 400)};line-height:1;color:#ece7e1`));
  const gIn = [3.03, 3.1, 3.17, 3.22, 3.27, 3.33];

  // ============================================================ 2. glitch box → light "GLANCE"  (3.67 - 4.9)
  const P2 = el('fill', root, null, `background:${DK}`);
  const dash = el('fill', P2, `<svg viewBox="0 0 400 240" preserveAspectRatio="none" style="width:100%;height:100%;display:block">
    <g stroke="#3a3a3a" stroke-width=".35" stroke-dasharray="1.6 1.2" fill="none"><path class="gx" d="M85 0 V240"/><path class="gx" d="M292 0 V240"/><path class="gy" d="M0 86 H400"/><path class="gy" d="M0 190 H400"/></g></svg>`, '');
  const gbox = el('', P2, null, 'position:absolute;left:0;top:0');
  const gtxt = text(P2, 'GLANCE', `font:${mono(fsG)};line-height:1;color:#111`);
  const light = el('fill', P2, null, 'background:#e4e4e4');
  const fsL = X(36 / ADV);
  const L1 = [...'GLANCE'].map(c => text(P2, c, `font:${mono(fsL, 400)};line-height:1;color:#1a1a1a`));

  // ============================================================ 3. terminal bars  (4.43 - 6.45)
  const fsT = X(16.5 / ADV);
  const bars = [0, 1, 2].map(k => {
    const b = el('', P2, null, `position:absolute;left:0;top:${Y(80 * k)}px;height:${X(80)}px;background:#0b0b0e;overflow:hidden;
      border-top:${X(.3)}px solid #5a0000;border-bottom:${X(.3)}px solid #5a0000`);
    el('', b, null, `position:absolute;left:0;right:0;top:${X(12)}px;height:1px;background:#1d1d22`);
    el('', b, null, `position:absolute;left:0;right:0;top:${X(66)}px;height:1px;background:#1d1d22`);
    el('', b, null, `position:absolute;top:0;bottom:0;left:${X(23)}px;width:1px;background:#1d1d22`);
    el('', b, null, `position:absolute;top:0;bottom:0;right:${X(10)}px;width:1px;background:#1d1d22`);
    const stripes = el('fill', b, null, `background:repeating-linear-gradient(0deg, rgba(255,0,0,.0) 0, rgba(255,0,0,.0) ${X(3)}px, rgba(255,40,40,.55) ${X(3)}px, rgba(255,40,40,.55) ${X(4.2)}px)`);
    const t = text(b, '', `font:${mono(fsT, 500)};line-height:1;color:#fff`);
    const head = el('', P2, null, `position:absolute;left:0;top:${Y(80 * k)}px;width:${X(13.5)}px;height:${X(80)}px`);
    const cells = []; for (let cx = 0; cx < 3; cx++) for (let cy = 0; cy < 18; cy++) cells.push(el('', head, null, `position:absolute;left:${X(cx * 4.5)}px;top:${X(cy * 4.45)}px;width:${X(4.5)}px;height:${X(4.45)}px`));
    return { b, t, head, cells, stripes };
  });
  const TXT = O.txt || ['> AGENT_FOUND', '< NEEDS_YOUR_OK', '> ISLAND_EXPANDED'];
  const typedN = [
    r => r < 4.566 ? Math.max(0, Math.floor((r - 4.47) / .012)) : (r < 4.8 ? Math.floor(K(r, [[4.566, 8], [4.6, 8], [4.633, 9], [4.7, 10], [4.733, 11], [4.766, 12], [4.8, 13]])) : 13 + Math.floor((r - 4.8) / .033)),
    r => Math.max(0, Math.floor((r - 4.97) / .033) + 1),
    r => Math.max(0, Math.floor((r - 5.4) / .033) + 1)];
  const txtX = [
    [[4.55, -8], [4.6, 0], [4.633, 25], [4.7, 38], [4.8, 65], [5.0, 86], [5.5, 97], [5.9, 100], [6.3, 105]],
    [[5.0, 196], [5.1, 107], [5.2, 73], [5.3, 50], [5.4, 26], [5.5, 9], [5.7, 1], [5.9, -6], [6.3, -9]],
    [[5.4, 16], [5.5, 66], [5.6, 83], [5.7, 91], [5.8, 94], [5.9, 98], [6.3, 101]]];
  const barW = [
    r => K(r, [[4.433, 0], [4.466, 14], [4.5, 14], [4.533, 37], [4.566, 307, 'out2'], [4.6, 338], [4.633, 357], [4.7, 368], [4.733, 378], [4.766, 385], [4.8, 390], [4.866, 400]]),
    r => K(r, [[4.93, 0], [4.96, 30], [5.0, 140, 'out2'], [5.05, 320, 'out2'], [5.1, 400, 'out2']]),
    r => K(r, [[5.35, 0], [5.4, 40], [5.45, 210, 'out2'], [5.5, 350, 'out2'], [5.55, 400]])];

  // ============================================================ 4. the build meter  (6.4 - 8.25)
  const meter = el('', P2, null, `position:absolute;left:0;top:0;background:${RED};overflow:hidden`);
  const pct = text(meter, '100%', `font:${mono(100, 500)};line-height:1;color:#7a0000`);
  const mlab = text(P2, O.meter || 'BUILDING_TAB', `font:${mono(X(3.2), 500)};color:${RED};letter-spacing:.05em`);
  const mK = [[6.4, [105, 252, 86, 142]], [6.5, [125, 252, 92, 148]], [6.6, [131, 245, 93, 148]], [7.0, [131, 245, 93, 148]], [7.2, [129, 247, 91, 150]], [7.3, [127, 250, 89, 151]], [7.4, [104, 274, 79, 163], 'out3'], [7.5, [100, 277, 77, 165]], [7.7, [98, 280, 76, 166]], [8.0, [105, 273, 80, 160]], [8.1, [122, 256, 87, 154], 'io2'], [8.2, [127, 251, 90, 151]]];
  const pctAt = r => r < 7.1 ? 0 : r < 7.2 ? 14 : r < 7.3 ? 26 : r < 7.4 ? 52 : r < 7.55 ? 90 : r < 7.7 ? 97 : r < 8.1 ? 99 : 100;

  // ============================================================ 5. NATIVE  (8.5 - 11.5)
  const P5 = el('fill', root, null, 'background:#000');
  el('fill', P5, `<svg viewBox="0 0 400 240" preserveAspectRatio="none" style="width:100%;height:100%;display:block"><g stroke="#151515" stroke-width=".5">
    ${[40, 120, 200, 280, 360].map(x => `<path d="M${x} 0 V240"/>`).join('')}${[30, 90, 150, 210].map(y => `<path d="M0 ${y} H400"/>`).join('')}</g></svg>`, '');
  const NAT = 'NATIVE';
  const fsN = X(92 / ADV);
  const N1 = [...NAT].map(c => text(P5, c, `font:${mono(fsN, 400)};line-height:1;color:#fff`));
  const word = el('abs', P5, null, 'width:0;height:0');
  const fsN2 = X(42.75 / ADV);
  const N2 = text(word, NAT, `font:${mono(fsN2, 400)};line-height:1;color:#fff`);
  const tiny = [0, 1].map(() => text(P5, 'FRAME_TIME: 0.4ms', `font:${mono(X(3), 500)};color:#6d6d6d;letter-spacing:.04em`));
  const flash = el('', P5, null, 'position:absolute;left:0;top:0;background:#fff');
  const arrows = el('fill', P5, `<svg viewBox="0 0 400 240" style="width:100%;height:100%;display:block;overflow:visible"><g fill="none" stroke="#ff1f1f" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path id="a1" d=""/><path id="h1" d=""/><path id="a2" d=""/><path id="h2" d=""/></g></svg>`, '');
  const [a1, h1, a2, h2] = ['a1', 'h1', 'a2', 'h2'].map(id => arrows.querySelector('#' + id));
  // the logo: two brackets + two eyes become the island pill, then "Island" is typed
  const logo = el('fill', P5, `<svg viewBox="0 0 400 240" style="width:100%;height:100%;display:block;overflow:visible">
    <g id="eyes" fill="#fff"><rect id="e1"/><rect id="e2"/></g>
    <g fill="none" stroke="#fff" stroke-linecap="butt"><path id="bl"/><path id="br"/></g></svg>`, '');
  const [eyesG, e1, e2, bl, br] = ['eyes', 'e1', 'e2', 'bl', 'br'].map(id => logo.querySelector('#' + id));
  const fsI = X(22.7 / ADV);
  const ISL = 'Island';
  const I1 = [...ISL].map(c => text(P5, c, `font:${mono(fsI, 400)};line-height:1;color:#fff`));
  const sub = text(P5, '', `font:${mono(X(6.4), 400)};color:#8a8a8a;letter-spacing:.02em`);
  const SUB = 'the dynamic island for windows';
  const CTA = 'github.com/UsoguiH/dynamic-island-windows';
  const cta = text(P5, '', `font:${mono(X(5.6), 500)};color:#fff;letter-spacing:.01em`);
  const ctaBox = el('abs', P5, null, `border:2px solid #3a3a3a;border-radius:${X(3)}px`);
  const brK = [[11.1, [-70, -20, 420, 470, 260]], [11.233, [2, 26, 374, 398, 220]], [11.3, [8, 32, 368, 392, 170]], [11.333, [20, 55, 325, 357, 112]], [11.4, [70, 100, 280, 308, 85]], [11.5, [100, 125, 260, 280, 70]], [11.6, [115, 140, 215, 240, 65]]];

  // a "[" with rounded corners in the box x0..x1, height h around y=121; side -1 for "]"
  const bracket = (x0, x1, h, side, sw) => {
    const w = x1 - x0, top = 121 - h / 2 + sw / 2, bot = 121 + h / 2 - sw / 2, rr = Math.min(w - sw / 2, (bot - top) / 2) * .95;
    const xa = side > 0 ? x1 : x0, xb = side > 0 ? x0 + sw / 2 : x1 - sw / 2, s = side > 0 ? 1 : -1;
    return `M${xa} ${top} H${xb + s * rr} A${rr} ${rr} 0 0 ${s > 0 ? 0 : 1} ${xb} ${top + rr} V${bot - rr} A${rr} ${rr} 0 0 ${s > 0 ? 0 : 1} ${xb + s * rr} ${bot} H${xa}`;
  };
  const jit = (r, n, a = 1) => { const f = Math.floor(r * 12); return (hash(f * 7 + n, 11) - .5) * 2 * a; };

  G1.forEach(e => root.appendChild(e));            // the circle's word sits above the dark page that follows

  return r => {
    G1.forEach(e => show(e, r < 4.066));
    show(P1, r < 3.7); show(P2, r >= 3.666 && r < 8.3); show(P5, r >= 8.3);

    // ---------------------------------------------------- 1
    if (r < 3.7) {
      const z = K(r, [[.3, .88], [.4, .9], [1.0, 1.0], [1.9, 1.04], [2.5, 1.85, 'io2'], [2.9, 1.9]]);
      const gx = X(200), gy = Y(120);
      main.g.style.transform = `translate(${gx}px,${gy}px) scale(${z.toFixed(4)})`;
      const fadeAll = 1 - prog(r, 3.27, 3.4);
      const skin = (D, extra = 1) => D.dots.forEach((o, k) => {
        const a = E.back(prog(r, o.t0, o.t0 + .14));
        o.d.style.transform = `rotate(-34deg) scale(${Math.max(.001, a).toFixed(3)},${Math.max(.001, a * .84).toFixed(3)})${o.c ? ` scale(${extra.toFixed(3)})` : ''}`;
        o.sw.style.transform = `rotate(${(r * 140 + k * 47).toFixed(1)}deg)`;
        o.d.style.opacity = r < o.t0 ? 0 : fadeAll;
        o.lb.style.opacity = (E.out2(prog(r, .6 + hash(k, 5) * .08, .75 + hash(k, 5) * .08)) * fadeAll).toFixed(3);
      });
      skin(main);
      // the lens
      const on = r >= 1.0;
      show(lens, on); show(box, on && r < 2.85); show(coord, on && r < 2.85);
      if (on) {
        const [lxC, lyC] = KS(r, [[1.0, [0, 200]], [1.1, [17, 192]], [1.2, [48, 176]], [1.3, [78, 163]], [1.4, [102, 151]], [1.5, [125, 141]], [1.6, [140, 132]], [1.7, [148, 128]], [1.8, [156, 124]], [1.9, [165, 120]], [2.2, [196, 120]], [2.5, [200, 120]], [3.7, [200, 120]]]);
        const d = X(K(r, [[1.0, 46], [1.9, 46], [2.0, 52], [2.5, 205, 'io2'], [2.8, 217], [3.15, 220], [3.27, 133, 'io2'], [3.45, 133], [3.5, 143], [3.533, 153], [3.566, 177], [3.6, 230], [3.666, 520]]));
        const Lx = X(lxC), Ly = Y(lyC), m = 1.55;
        lens.style.width = lens.style.height = d.toFixed(2) + 'px';
        lens.style.transform = `translate(${(Lx - d / 2).toFixed(2)}px,${(Ly - d / 2).toFixed(2)}px)`;
        const ox = Lx + m * (gx - Lx) - (Lx - d / 2), oy = Ly + m * (gy - Ly) - (Ly - d / 2);
        clone.g.style.transform = `translate(${ox.toFixed(2)}px,${oy.toFixed(2)}px) scale(${(z * m).toFixed(4)})`;
        const fill = K(r, [[2.75, 1], [2.93, 7.2, 'in2']]);
        skin(clone, fill);
        const cdot = clone.dots[12].d;
        cdot.style.filter = fill > 1.5 ? `blur(${(X(1.6) * prog(fill, 1.5, 7)).toFixed(1)}px)` : 'none';
        const tint = K(r, [[1.0, [255, 236, 240, .55]], [2.0, [255, 232, 238, .55]], [2.25, [232, 222, 246, .6]], [2.5, [222, 228, 238, .62]], [2.8, [226, 230, 236, .62]]]);
        lensBg.style.background = `rgba(${tint[0] | 0},${tint[1] | 0},${tint[2] | 0},${tint[3]})`;
        orbit.style.opacity = (prog(r, 2.2, 2.45) * (1 - prog(r, 2.75, 2.85))).toFixed(3);
        dark.style.opacity = E.io2(prog(r, 2.98, 3.2)).toFixed(3);
        rim.style.opacity = (1 - prog(r, 3.1, 3.3)).toFixed(3);
        // the finder box with live coordinates around whatever the lens is over
        const bs = X(13) * z * m * 1.25;
        put(box, { x: Lx - bs / 2, y: Ly - bs / 2 }); box.style.width = box.style.height = bs.toFixed(1) + 'px';
        box.style.opacity = prog(r, 1.05, 1.15);
        coord.textContent = `x: ${Math.round(Lx)}  y: ${Math.round(Ly + 36)}`;
        put(coord, { x: Lx - coord.w / 2, y: Ly - bs / 2 - coord.h - X(.6), o: prog(r, 1.05, 1.15) });
      }
      show(big, false);
      // the word typed inside
      const x0 = X(200) - X(19.25 * 3);
      G1.forEach((e, i) => {
        const on2 = r >= gIn[i];
        const c = lerp(0, 1, prog(r, gIn[i] + .05, gIn[i] + .2));
        e.style.color = `rgb(${Math.round(lerp(214, 236, c))},${Math.round(lerp(186, 231, c))},${Math.round(lerp(158, 225, c))})`;
        put(e, { x: x0 + X(19.25 * i), y: Y(121) - fsG * .5, o: on2 ? 1 : 0 });
      });
    }

    // ---------------------------------------------------- 2 + 3 + 4
    if (r >= 3.666 && r < 8.3) {
      // the circle's word, bold for a beat, sits on dark with a dashed grid
      const bold = r >= 3.69 && r < 3.76;
      const drift = K(r, [[3.8, 0], [4.066, -10, 'io2']]);
      dash.style.opacity = r >= 3.8 && r < 4.3 ? 1 : 0;
      dash.querySelectorAll('.gy').forEach((p, k) => p.setAttribute('transform', `translate(0 ${(k ? -drift * .4 : drift).toFixed(2)})`));
      G1.forEach(e => { e.style.fontWeight = bold ? 700 : 400; });
      // glitch box
      const gb = [[4.066, [124, 276, 81, 161, '#f2f2f2', 'GLANCE', 19.25, '#111']], [4.1, [119, 281, 64, 177, '#9a9a9a', 'GLANCE', 19.25, '#7a7a7a']], [4.133, [57, 321, 36, 205, '#3c3c3c', 'G*/NC3', 19.25, '#9a9a9a']], [4.2, [18, 358, 17, 223, '#3c3c3c', 'G*/NC3', 19.25, '#9a9a9a']], [4.233, [0, 380, 7, 233, '#777777', '^l4N%E', 27, '#8a8a8a']], [4.266, [-2, 396, -2, 242, '#b4b4b4', '^l4N%E', 30, '#555']]];
      let cur = null; for (const k of gb) if (r >= k[0]) cur = k[1];
      const inGlitch = r >= 4.066 && r < 4.3;
      show(gbox, inGlitch); show(gtxt, inGlitch);
      if (inGlitch) {
        const [x0, x1, y0, y1, bg, s, ch, col] = cur;
        Object.assign(gbox.style, { width: X(x1 - x0) + 'px', height: X(y1 - y0) + 'px', background: bg, outline: bg === '#3c3c3c' ? `${X(.3)}px dashed #8a8a8a` : 'none' });
        put(gbox, { x: X(x0), y: Y(y0) });
        gtxt.textContent = s; gtxt.style.font = mono(X(ch / ADV)); gtxt.style.lineHeight = 1; gtxt.style.color = col;
        put(gtxt, { x: X(200) - X(ch * 3), y: Y(121) - X(ch / ADV) * .5 });
      }
      // light page with the big word, which then deletes itself
      show(light, r >= 4.3);
      L1.forEach((e, i) => {
        const gone = r >= 4.8 - (i + 1) * (.07 / 6) + .0;
        put(e, { x: X(200) - X(36 * 3) + X(36 * i), y: Y(121) - fsL * .5, o: !PROB && r >= 4.3 && !(r >= 4.73 + (5 - i) * (.07 / 6)) ? 1 : 0 });
      });
      // terminal bars
      bars.forEach((B, k) => {
        const w = r < 4.43 ? 0 : barW[k](r);
        const fromRight = k === 1;
        show(B.b, w > .1);
        B.b.style.width = X(w) + 'px';
        B.b.style.left = (fromRight ? X(400 - w) : 0) + 'px';
        const n = Math.min(TXT[k].length, typedN[k](r));
        const live = (k === 0 && r < 4.95) || (k === 1 && r >= 4.95 && r < 5.4) || (k === 2 && r >= 5.4);
        const cursor = live || (Math.floor(r * 2.2) % 2 === 0 && k === 2) ? '|' : ' ';
        B.t.textContent = TXT[k].slice(0, n) + (n > 0 || live ? cursor : '');
        const tx = X(K(r, txtX[k])) - (fromRight ? X(400 - w) : 0);
        put(B.t, { x: tx, y: X(40) - fsT * .5 });
        // the pixel staircase on the growing edge
        const growing = w > 0 && w < 399.5;
        show(B.head, growing);
        if (growing) {
          put(B.head, { x: fromRight ? X(400 - w) - X(13.5) * .2 : X(w) - X(13.5) * .8, y: 0 });
          B.head.style.transform += fromRight ? ' scale(-1,1)' : '';
          const f = Math.floor(r * 30);
          B.cells.forEach((c, q) => {
            const cx = Math.floor(q / 18), cy = q % 18, stair = Math.abs(((cy + f) % 12) - 6) / 6;
            const v = hash(q + f * 31, k);
            const on3 = v > .25 + cx * .22 - stair * .2;
            c.style.background = on3 ? (v > .7 ? RED : v > .5 ? '#c00000' : '#6a0000') : 'transparent';
          });
        }
        // the red glitch
        const gl = prog(r, 6.0, 6.3), out = prog(r, 6.3, 6.4);
        B.stripes.style.opacity = r >= 6.12 && r < 6.4 ? (k === 1 ? .0 : .3 + .7 * hash(Math.floor(r * 30), k)) : 0;
        if (k === 1 && r >= 6.0) {
          B.b.style.background = r < 6.1 ? `rgb(${Math.round(lerp(58, 139, prog(r, 6.0, 6.1)))},0,0)` : RED;
          B.t.style.color = r < 6.1 ? '#ffb0b0' : '#5a0000';
        } else { B.b.style.background = '#0b0b0e'; B.t.style.color = '#fff'; }
        B.b.style.opacity = 1 - out;
        if (r >= 6.12 && r < 6.4) put(B.t, { x: tx + X(jit(r, k, 3)), y: X(40) - fsT * .5 });
        if (r >= 6.4) show(B.b, false);
        if (gl > 0 && k === 1 && r < 6.4) B.b.style.left = (X(jit(r, 9, 6))).toFixed(1) + 'px';
      });
      show(light, r >= 4.3 && r < 6.4);
      P2.style.background = r >= 6.3 ? '#000' : DK;
      // build meter
      const mon = r >= 6.4 && r < 8.25;
      show(meter, mon); show(mlab, mon);
      if (mon) {
        const [x0, x1, y0, y1] = K(r, mK);
        Object.assign(meter.style, { width: X(x1 - x0) + 'px', height: X(y1 - y0) + 'px' });
        put(meter, { x: X(x0), y: Y(y0) });
        const p = pctAt(r);
        pct.textContent = p + '%';
        const fs = X(y1 - y0) * .42;
        pct.style.font = mono(fs, 500); pct.style.lineHeight = 1;
        const w = fs * ADV * pct.textContent.length;
        put(pct, { x: (X(x1 - x0) - w) / 2, y: (X(y1 - y0) - fs) / 2, o: r < 6.6 ? 0 : 1 });
        put(mlab, { x: X(x0), y: Y(y0) - mlab.h - X(1), o: r < 6.5 ? 0 : 1 });
      }
    }

    // ---------------------------------------------------- 5
    if (r >= 8.3) {
      // the giant pan
      const pan = r < 9.6;
      N1.forEach(e => show(e, pan && r >= 8.5));
      if (pan) {
        const xl = K(r, [[8.5, 215], [8.6, 150], [8.7, 40], [8.8, -120], [8.9, -205], [9.1, -226, 'out3'], [9.6, -232]]);
        N1.forEach((e, i) => { const a = prog(r, 8.5 + i * .075, 8.5 + i * .075 + .16); put(e, { x: X(xl + 92 * i), y: Y(121) - fsN * .5, o: a, blur: X(4) * (1 - a) }); });
      }
      // the word, arrows, readouts
      const wOn = !END && r >= 9.6 && r < 11.5;
      show(N2, wOn);
      const zw = K(r, [[9.6, 1], [10.0, .8, 'out3'], [10.9, .76]]);
      word.style.transform = `translate(${X(200)}px,${Y(121)}px) scale(${zw.toFixed(4)})`;
      put(N2, { x: -N2.w / 2, y: -fsN2 * .5, o: 1 - .7 * prog(r, 11.0, 11.2) - .3 * prog(r, 11.3, 11.5) });
      const wl = 200 - 42.75 * 3 * zw, wr = 200 + 42.75 * 3 * zw;
      tiny.forEach((e, k) => { show(e, !END && r >= 9.6 && r < 11.4); put(e, { x: X(192) - e.w / 2, y: k ? Y(229) : Y(10) }); });
      // arrows: drawn on, boiling at 12 fps, then drawn back
      const draw = E.out2(prog(r, 9.6, 9.75)) * (1 - E.in2(prog(r, 10.9, 11.1)));
      show(arrows, !END && r >= 9.6 && r < 11.1);
      if (!END && r >= 9.6 && r < 11.1) {
        const J = (n) => jit(r, n, .9);
        const A = [[wr + 34 + J(1), 121 - 64 + J(2)], [wr + 2 + J(3), 121 - 32 + J(4)]], B = [[wl - 24 + J(5), 121 + 80 + J(6)], [wl + 8 + J(7), 121 + 44 + J(8)]];
        const seg = (P, p) => { const [[x0, y0], [x1, y1]] = P; return [x0, y0, lerp(x0, x1, p), lerp(y0, y1, p)]; };
        const s1 = seg(A, draw), s2 = seg(B, draw);
        const mid = (s, k) => `M${s[0].toFixed(1)} ${s[1].toFixed(1)} Q ${((s[0] + s[2]) / 2 + 3 + J(k)).toFixed(1)} ${((s[1] + s[3]) / 2 - 2 + J(k + 1)).toFixed(1)} ${s[2].toFixed(1)} ${s[3].toFixed(1)}`;
        a1.setAttribute('d', mid(s1, 10)); a2.setAttribute('d', mid(s2, 12));
        const head = (s, k) => { const ang = Math.atan2(s[3] - s[1], s[2] - s[0]), L = 9 * clamp(draw * 1.5); const p = (da) => `${(s[2] - L * Math.cos(ang + da)).toFixed(1)} ${(s[3] - L * Math.sin(ang + da)).toFixed(1)}`; return draw > .05 ? `M${p(.55)} L${s[2].toFixed(1)} ${s[3].toFixed(1)} L${p(-.55)}` : ''; };
        h1.setAttribute('d', head(s1, 0)); h2.setAttribute('d', head(s2, 0));
      }
      // white flashes
      const f1 = r >= 9.6 && r < 9.7, f2 = r >= 9.9 && r < 10.0;
      show(flash, f1 || f2);
      if (f1) { Object.assign(flash.style, { width: X(22) + 'px', height: X(20) + 'px' }); put(flash, { x: 0, y: Y(214) }); }
      if (f2) { Object.assign(flash.style, { width: X(1.2) + 'px', height: '1080px' }); put(flash, { x: X(398.8), y: 0 }); }
      // the logo
      const lg = r >= 11.0;
      show(logo, lg);
      const p = E.out3(prog(r, 11.6, 12.0)), late = E.io2(prog(r, 12.0, 14.8));
      // final layout (cells): icon 70 x 36.4, gap 10, "Island" 6 x 22.7 → 216 wide, centred on 200
      const iconW = 70, iconH = 36.4, ix0 = 200 - 108, icx = ix0 + iconW / 2;
      const s0 = 125 / iconW, sF = 1 - .06 * late;
      const sc = lerp(s0, 1, p) * sF, cx = lerp(177.5, icx, p);
      const map = x => 200 + (cx - 200) * 1 + (x - icx) * sc;           // final-layout x → frame x
      if (lg) {
                let ex, eh, egap;
        if (r < 11.6) { eh = K(r, [[11.0, 120], [11.3, 115], [11.5, 70, 'io2'], [11.6, 36 * s0 * .62]]); ex = 190 - 12.5 * prog(r, 11.3, 11.6); egap = eh * .6; }
        else { eh = iconH * .62 * sc; ex = map(icx); egap = eh * .6; }
        const ew = eh * .42;
        eyesG.setAttribute('opacity', K(r, [[11.0, 0], [11.1, .3], [11.32, .38], [11.42, 1]]));
        [[e1, -1, 1], [e2, 1, .9]].forEach(([e, sgn, k]) => {
          const w = ew * k, h = eh * k, x = ex + sgn * egap / 2 - w / 2;
          e.setAttribute('x', x.toFixed(2)); e.setAttribute('y', (121 - h / 2).toFixed(2)); e.setAttribute('width', w.toFixed(2)); e.setAttribute('height', h.toFixed(2)); e.setAttribute('rx', (w / 2).toFixed(2));
          e.setAttribute('transform', `rotate(9 ${(x + w / 2).toFixed(2)} 121)`);
        });
        let L, R, h;
        if (r < 11.6) { const k = K(r, brK, 'out2'); L = [k[0], k[1]]; R = [k[2], k[3]]; h = k[4]; }
        else { const bw = 14 * sc; L = [map(ix0), map(ix0) + bw]; R = [map(ix0 + iconW) - bw, map(ix0 + iconW)]; h = iconH * sc; }
        const sw = Math.max(2, h * .1);
        bl.setAttribute('d', r >= 11.1 ? bracket(L[0], L[1], h, 1, sw) : ''); br.setAttribute('d', r >= 11.1 ? bracket(R[0], R[1], h, -1, sw) : '');
        bl.setAttribute('stroke-width', sw.toFixed(2)); br.setAttribute('stroke-width', sw.toFixed(2));
      }
      // "Island" typed beside the icon
      I1.forEach((e, i) => {
        const ti = 11.633 + i * (.237 / 5);
        show(e, r >= ti);
        if (r >= ti) { const x = map(ix0 + iconW + 10 + 22.7 * i); e.style.fontSize = (fsI * sc).toFixed(2) + 'px'; put(e, { x: X(x), y: Y(121) - fsI * sc * .52 }); }
      });
      const n = r < 12.6 ? 0 : Math.min(SUB.length, Math.floor((r - 12.6) / .028) + 1);
      sub.textContent = SUB.slice(0, n) + (r >= 12.6 && (n < SUB.length || Math.floor(r * 2.2) % 2) ? '_' : '');
      put(sub, { x: X(200) - X(6.4 * ADV * SUB.length) / 2, y: Y(121 + 29 * sF) });
      // the way in
      show(cta, END); show(ctaBox, END);
      if (END) {
        const t0 = 13.65, m = r < t0 ? 0 : Math.min(CTA.length, Math.floor((r - t0) / .022) + 1), cw = X(5.6) * ADV * CTA.length, pad = X(4);
        cta.textContent = CTA.slice(0, m) + (r >= t0 && (m < CTA.length || Math.floor(r * 2.2) % 2) ? '_' : ' ');
        const by = Y(121 + 48 * sF), bo = E.out3(prog(r, 13.45, 13.7));
        Object.assign(ctaBox.style, { width: (cw + 2 * pad + X(5.6) * ADV) + 'px', height: (X(5.6) * 1.3 + 2 * pad * .7) + 'px' });
        put(ctaBox, { x: X(200) - (cw + 2 * pad + X(5.6) * ADV) / 2, y: by - pad * .7, o: bo, s: lerp(.92, 1, bo) });
        put(cta, { x: X(200) - (cw + X(5.6) * ADV) / 2, y: by + X(.2) });
      }
    }
  };
});
}
