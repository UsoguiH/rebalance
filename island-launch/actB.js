// Act B — "Meet Bl●ub". Replayed from the second reference frame by frame (tracks/B.js, traced with trk/):
// every character is the reference's own outline and eyes on the frame it had them; every card, bubble, laptop
// and word sits on the box the reference had on that frame. Only the words, the icons and the UI copy are ours.
scene('B', 14.8, 29.35, 0, root => {
  const T = TRK, X = v => v * 4.8;
  const at = (tr, n, r, gap) => trkAt(tr, tr[n], r, gap);
  const held = (tr, n, r) => { let i = trkIdx(tr, r); while (i >= 0 && tr[n][i] == null) i--; return i >= 0 ? tr[n][i] : null; };
  const FONT = (fs, w = 300) => `${w} ${fs.toFixed(3)}px Inter`;
  const BLUE = '#0E82FB', BUB = '#457AFF', ORANGE = '#FD6502', RED = '#FC243B', CHAT = '#E5E3E4', END = '#0F0F0F';
  const svgI = (body, vb) => `<svg viewBox="${vb}" style="width:100%;height:100%;display:block;overflow:visible">${body}</svg>`;
  const overlay = p => sv('svg', p, { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'position:absolute;left:0;top:0;overflow:visible' });
  // ink metrics of a string at 1 px
  const ink = (s, w = 300) => { mctx.font = FONT(100, w); mctx.letterSpacing = '0px'; const m = mctx.measureText(s);
    return { l: -m.actualBoundingBoxLeft / 100, r: m.actualBoundingBoxRight / 100, a: m.actualBoundingBoxAscent / 100, d: m.actualBoundingBoxDescent / 100, w: m.width / 100 }; };
  const adv = (s, w = 300) => measure(s, FONT(100, w)) / 100;
  // a word as one <text> per letter, so each can fade on its own
  const letters = (g, s, fill, w = 300) => [...s].map(ch => { const n = sv('text', g, { fill, 'font-family': 'Inter', 'font-weight': w }); n.textContent = ch; return n; });
  const setL = (ns, s, x0, base, fs, op = () => 1, w = 300) => {
    ns.forEach((n, i) => { n.setAttribute('x', (x0 + adv(s.slice(0, i), w) * fs).toFixed(2)); n.setAttribute('y', base.toFixed(2)); n.setAttribute('font-size', fs.toFixed(3));
      const o = clamp(op(i)); n.setAttribute('opacity', o.toFixed(3)); n.style.display = o < .002 ? 'none' : ''; });
  };

  // ============================================================ 1. the wordmark: "Meet Bl●ub"  (0 - 2.3)
  const B1 = T.B1;
  const P1 = el('fill', root, null, 'background:#fcfcfa');
  const o1 = overlay(P1), g1 = sv('g', o1, {});
  const MEET = 'Meet', BL = 'Bl', UB = 'ub';
  const nM = letters(g1, MEET, '#0a0a0a'), nB = letters(g1, BL, '#0a0a0a'), nU = letters(g1, UB, '#0a0a0a');
  const ball1 = new Orb(o1, '#000', '#fff');
  const flashG = sv('path', o1, { fill: '#fff' });
  // the dive's eyes, left to right, each outline lined up with the one before it, so they blend without crossing
  B1.flash.forEach((F, i) => { if (!F || !F.length || !F.every(isPts)) return; B1.flash[i] = eyeSort(F); const P = B1.flash[i - 1];
    if (P && P.length === F.length) B1.flash[i] = B1.flash[i].map((e, q) => alignPts(P[q], e)); });
  // the reference wordmark at rest: "Grok" ink is 2.69 h wide, its "B" ends 1.12 h right of "Grok"
  const capB = ink('B').a, ghR = X(24.8);                        // "Grok" group height at rest (G overshoot included)
  const fsR = X(23.9) / capB;                                    // our size: our cap height = their "B"
  const meetW = adv(MEET), dBl = (ink(BL).r - ink(BL).l) * fsR - .82 * ghR;   // how much wider our "Bl" is than their "B"
  const appear = [0, .05, .14, .19], share = [0, .30, .48, .74, 1];
  let gap0 = 0, last1 = null;
  const draw1 = r => {
    let fl = r >= 2.11 ? at(B1, 'flash', r, .05) : null;
    if (fl) {                                                    // eyes that open out of (or close into) the black do so across the frame gap
      const i = trkIdx(B1, r), F = B1.flash, t = B1.t, p = clamp((r - t[i]) / (t[i + 1] - t[i]));
      if (F[i] && F[i + 1] && t[i + 1] - t[i] < .07 && F[i].length !== F[i + 1].length) fl = blendEyes(F[i], F[i + 1], E.io2(p));
    }
    if (fl) {                                                    // the dive has gone black: only the white of the eyes is left
      P1.style.background = '#000'; g1.style.display = 'none'; ball1.set(null);
      flashG.setAttribute('d', fl.map(pathD).join('')); return;
    }
    flashG.setAttribute('d', '');
    const bg = at(B1, 'bg', r, .2); if (bg) P1.style.background = `linear-gradient(180deg, ${bg[0]}, ${bg[1]} 50%, ${bg[2]})`;
    const bb = at(B1, 'ball', r, .12); ball1.set(bb);
    let g = at(B1, 'g', r, .13), B = at(B1, 'B', r, .2), U = at(B1, 'u', r, .2), tf = '';
    if (r > 2.03 && last1 && bb) {                               // past the last frame the letters were seen: ride the zoom
      const [c0x, c0y, w0] = last1.c, c = bb.box, k = (c[2] - c[0]) / w0, cx = (c[0] + c[2]) / 2, cy = (c[1] + c[3]) / 2;
      ({ g, B, U } = last1); tf = `translate(${cx} ${cy}) scale(${k}) translate(${-c0x} ${-c0y})`;
    } else if (r > 1.95 && r <= 2.03 && g && bb) last1 = { g, B, U, c: [(bb.box[0] + bb.box[2]) / 2, (bb.box[1] + bb.box[3]) / 2, bb.box[2] - bb.box[0]] };
    g1.setAttribute('transform', tf); g1.style.display = '';
    if (!g) { nM.forEach(n => n.style.display = 'none'); }
    else {
      const h = g[3] - g[1], s = h / ghR, fs = fsR * s;
      const n = appear.filter(a => r >= a - 1e-4).length;
      let gp;
      if (n >= 4) gp = gap0 = (g[2] - g[0] - 2.69 * h) / 3;
      else gp = n > 1 ? (g[2] - g[0] - share[n] * 2.69 * h) / (n - 1) : gap0;
      gp = Math.max(gp, 0);
      let x0 = g[0] + 2.69 * h - (dBl + meetW * fsR) * s;            // our "Meet" ends where theirs would, less our wider "Bl"
      if (B) { const blL = B[2] - (ink(BL).r - ink(BL).l) * fs, mR = x0 + meetW * fs + 3 * gp; if (mR > blL - .2 * fs) x0 -= mR - (blL - .2 * fs); }
      nM.forEach((e, i) => e.setAttribute('dx', (i * gp).toFixed(2)));
      setL(nM, MEET, x0, g[3], fs, i => r < appear[i] ? 0 : prog(r, appear[i], appear[i] + .05));
    }
    if (!B || !g) nB.forEach(n => n.style.display = 'none');
    else { const fs = fsR * (g[3] - g[1]) / ghR; setL(nB, BL, B[2] - (ink(BL).r) * fs, B[3], fs, () => B[4]); }
    if (!U || !g) nU.forEach(n => { n.style.display = 'none'; });
    else {
      const fs = fsR * (g[3] - g[1]) / ghR, hang = r < 1.35 ? 1 : 0;
      setL(nU, UB, U[0] - ink(UB).l * fs, U[3], fs, () => r < 1.06 ? prog(r, 1.0, 1.06) : 1);
      nU.forEach(n => n.setAttribute('transform', hang ? `rotate(8 ${U[0]} ${U[3]})` : ''));
    }
  };

  // ============================================================ 2. words on black, the blue one, the giant wipe  (2.2 - 4.56)
  const B2 = T.B2;
  const P2 = el('fill', root, null, 'background:#000');
  const o2 = overlay(P2);
  const defs = sv('defs', o2, {});
  const glow = sv('filter', defs, { id: 'bglow', x: '-50%', y: '-50%', width: '200%', height: '200%' });
  sv('feGaussianBlur', glow, { stdDeviation: X(1.6), result: 'b' });
  const mg = sv('feMerge', glow, {}); sv('feMergeNode', mg, { in: 'b' }); sv('feMergeNode', mg, { in: 'SourceGraphic' });
  const THEIR = ['automates', 'your work'], OURS = ['watches', 'your agents'];
  const n2 = OURS.map(s => letters(o2, s, '#fff'));
  const cloud = new Orb(o2, BLUE, '#fff');
  // which of their letters are showing: the prefix whose ink shape (width / height) matches the measured box
  const prefixOf = (s, box) => {
    const w = box[2] - box[0], h = box[3] - box[1]; let best = 1, be = 1e9;
    for (let n = 1; n <= s.length; n++) { const p = s.slice(0, n); if (p.endsWith(' ')) continue; const m = ink(p); const e = Math.abs((m.r - m.l) / (m.a + m.d) - w / h); if (e < be) { be = e; best = n; } }
    const m = ink(s.slice(0, best)); return { n: best, fs: h / (m.a + m.d), m };
  };
  const draw2 = r => {
    const tx = r > 4.2 ? held(B2, 'tx', r) : at(B2, 'tx', r, .2), wi = r < 3.09 ? 0 : 1;
    n2[1 - wi].forEach(e => e.style.display = 'none');
    if (!tx) n2[wi].forEach(e => e.style.display = 'none');
    else {
      const S = THEIR[wi], O = OURS[wi], fullT = ink(S), fullO = ink(O), cRef = X(188.8);
      let n, fs, m, shown;
      if (wi === 0) { ({ n, fs, m } = prefixOf(S, tx)); shown = clamp(1.04 * (tx[2] - tx[0]) / ((fullT.r - fullT.l) * fs)) * O.length; }
      else {
        n = [3.10, 3.13, 3.19, 3.25, 3.25, 3.32, 3.36, 3.42, 3.53].filter(q => r >= q).length || 1;
        m = ink(S.slice(0, n)); fs = (tx[3] - tx[1] - (tx.length > 5 ? X(2.4) : 0)) / (m.a + m.d);
        shown = n / S.length * O.length;
      }
      const base = tx[3] - m.d * fs - (tx.length > 5 ? X(1.2) : 0);
      const k = Math.min(1, (fullT.r - fullT.l) / (fullO.r - fullO.l)), ofs = fs * k;   // ours no wider than theirs
      const ourX0 = cRef + (tx[0] - cRef) * ((fullO.r - fullO.l) * ofs / ((fullT.r - fullT.l) * fs));
      setL(n2[wi], O, ourX0 - fullO.l * ofs, base, ofs, i => shown - i);
      // the newest letters glow blue where theirs do
      const bx = tx.length > 5 ? [(tx[4] - tx[0]) / (tx[2] - tx[0]), (tx[5] - tx[0]) / (tx[2] - tx[0])] : null;
      const ow = adv(O.slice(0, Math.ceil(shown))) * ofs;
      n2[wi].forEach((e, i) => {
        const u = ((adv(O.slice(0, i)) + adv(O[i]) / 2) * ofs) / Math.max(ow, 1);
        const b = bx && u >= bx[0] - .04 && u <= bx[1] + .04;
        e.setAttribute('fill', b ? BLUE : '#fff'); if (b) e.setAttribute('filter', 'url(#bglow)'); else e.removeAttribute('filter');
      });
    }
    const cl = at(B2, 'cloud', r, .1), giantOn = r >= 4.25 && cl && cl.box[2] - cl.box[0] > X(120);
    cloud.set(giantOn ? null : cl); giant.set(giantOn ? cl : null);
    // the giant one: the laptop shows right of its middle
    P3.style.clipPath = giantOn ? `inset(0 0 0 ${((cl.box[0] + cl.box[2]) / 2).toFixed(1)}px)` : 'inset(0 0 0 1920px)';
    return giantOn;
  };

  // ============================================================ 3. the laptop  (4.40 - 7.73)
  const B3 = T.B3, LW = 1000;
  const P3 = el('fill', root, null, 'background:radial-gradient(75% 85% at 50% 6%, #ffffff 0%, #eef3f4 38%, #d9e6e9 70%, #c6dade 100%)');
  const lap = el('abs', P3, null, `width:${LW}px;height:${LW * .684}px;transform-origin:0 0`);
  const LH = LW * .684, Lx = v => (v * LW).toFixed(2) + 'px';
  // desk and base, under the lid
  el('', lap, null, `position:absolute;left:${Lx(-1.6)};top:${Lx(.684 + .028)};width:${Lx(4.2)};height:${Lx(.05)};background:linear-gradient(#5a7fc4 0%, #2c4e98 25%, #1b3470 70%, #142757 100%)`);
  for (const lx of [-.42, 1.38]) el('', lap, null, `position:absolute;left:${Lx(lx)};top:${Lx(.684 + .075)};width:${Lx(.035)};height:${Lx(.4)};background:#13204a`);
  el('', lap, null, `position:absolute;left:${Lx(-.075)};top:${Lx(.684)};width:${Lx(1.15)};height:${Lx(.03)};border-radius:${Lx(.003)} ${Lx(.003)} ${Lx(.02)} ${Lx(.02)};background:linear-gradient(#eceef1 0%, #c8cbd1 40%, #9a9ea6 80%, #6c7078 100%)`);
  el('', lap, null, `position:absolute;left:${Lx(.44)};top:${Lx(.684)};width:${Lx(.12)};height:${Lx(.007)};border-radius:0 0 ${Lx(.008)} ${Lx(.008)};background:#a6aab2`);
  el('', lap, null, `position:absolute;left:0;top:0;width:${LW}px;height:${LH}px;border-radius:${Lx(.028)} ${Lx(.028)} ${Lx(.006)} ${Lx(.006)};background:#0b0c0e;box-shadow:inset 0 0 0 ${Lx(.0015)} #44464c`);
  const SL = .0133, ST = .0121, SR = .0152, SB = .0324, SW = 1 - SL - SR, SHh = .684 - ST - SB;
  el('', lap, svgI(`
    <defs><linearGradient id="bw0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f4f6"/><stop offset=".55" stop-color="#bfe0e6"/><stop offset="1" stop-color="#8cc7d2"/></linearGradient>
    <linearGradient id="bw1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f2c8f"/><stop offset="1" stop-color="#3a35a8"/></linearGradient>
    <linearGradient id="bw2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfe9ee"/><stop offset="1" stop-color="#5fb3c4"/></linearGradient></defs>
    <rect width="1000" height="655" fill="url(#bw0)"/>
    <path d="M820 0 L1000 0 L1000 655 L880 655 C 900 420 860 200 820 0 Z" fill="url(#bw1)"/>
    <path d="M740 0 L790 0 C 840 210 860 430 840 655 L 800 655 C 820 430 800 220 740 0 Z" fill="url(#bw2)"/>
    <path d="M0 655 L0 470 C 140 380 300 330 420 330 C 520 330 560 420 600 470 L 470 655 Z" fill="url(#bw1)"/>
    <path d="M300 0 L370 0 C 420 160 520 330 600 470 L 560 520 C 470 380 380 200 300 0 Z" fill="url(#bw2)" opacity=".9"/>
    <path d="M430 655 C 560 520 690 330 760 0 L 800 0 C 740 330 610 540 500 655 Z" fill="#ffffff" opacity=".55"/>`, '0 0 1000 655').replace('<svg ', '<svg preserveAspectRatio="none" '),
    `position:absolute;left:${Lx(SL)};top:${Lx(ST)};width:${Lx(SW)};height:${Lx(SHh)};overflow:hidden;border-radius:${Lx(.01)} ${Lx(.01)} 0 0`);
  el('', lap, null, `position:absolute;left:${Lx(.5 - .045)};top:${Lx(ST)};width:${Lx(.09)};height:${Lx(.019)};border-radius:0 0 ${Lx(.008)} ${Lx(.008)};background:#000`);
  // the notification card, on the reference's card box; its contents laid out at 1000 x 270
  const CW = 1000, CH = 270;
  const card = el('abs', P3, null, `background:#f4f4f6;overflow:hidden;box-shadow:0 6px 22px rgba(20,40,60,.18), 0 0 0 1px rgba(0,0,0,.04)`);
  const cin = el('', card, null, `position:absolute;left:0;top:0;width:${CW}px;height:${CH}px;transform-origin:0 0`);
  el('', cin, null, `position:absolute;left:48px;top:38px;font:500 44px Inter;letter-spacing:-.01em;color:#1d1d1f;white-space:pre`).textContent = 'Claude Code · needs you';
  const ttl = cin.lastChild;
  el('', cin, null, `position:absolute;right:40px;top:44px;font:400 32px Inter;color:#8e8e93;white-space:pre`).textContent = '10:08 AM';
  const fld = el('', cin, null, `position:absolute;left:48px;top:150px;width:697px;height:86px;border-radius:43px;background:#e1e1e4`);
  const phT = el('', fld, null, `position:absolute;left:30px;top:22px;font:400 34px Inter;color:#9a9aa0;white-space:pre`); phT.textContent = 'Reply…';
  const REPLY = 'Yes, run the tests';
  const tyT = el('', fld, null, `position:absolute;left:30px;top:22px;font:400 34px Inter;color:#1d1d1f;white-space:pre`);
  const tyS = [...REPLY].map(ch => { const s = document.createElement('span'); s.textContent = ch; tyT.appendChild(s); return s; });
  el('', cin, svgI('<path d="M7 15 L15 11 L7 7 L8.6 11 Z" fill="#fff"/>', '0 0 22 22'), `position:absolute;left:768px;top:158px;width:70px;height:70px;border-radius:50%;background:#1e9bf0`);
  el('', cin, svgI('<circle cx="11" cy="11" r="4.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-dasharray="2.4 1.6"/><circle cx="11" cy="11" r="1.6" fill="#fff"/>', '0 0 22 22'),
    `position:absolute;left:866px;top:158px;width:70px;height:70px;border-radius:50%;background:#2b2b2e`);
  const o3 = overlay(P3), ball3 = new Orb(o3, '#000', '#fff');
  const oG = overlay(root), giant = new Orb(oG, BLUE, '#fff');
  const draw3 = r => {
    const L = at(B3, 'lap', r, .2) || (r < 5 ? B3.lap.find(v => v) : null);
    if (L) { const s = L[2] / LW; put(lap, { x: L[0] - L[2] / 2, y: L[1], s }); }
    const c = at(B3, 'card', r, .2), Lw = L ? L[2] : 1;
    if (!c) card.style.display = 'none';
    else {
      card.style.display = ''; const w = c[2] - c[0], h = c[3] - c[1];
      Object.assign(card.style, { left: c[0] + 'px', top: c[1] + 'px', width: w + 'px', height: h + 'px', borderRadius: Math.min(h / 2, w * .045) + 'px' });
      const k = w / CW; cin.style.transform = `scale(${k.toFixed(5)})`;
      cin.style.opacity = prog(w / (.52 * Lw), .72, .95).toFixed(3);
    }
    const f = at(B3, 'f', r, .2) || 0, shown = f * REPLY.length;
    tyS.forEach((s, i) => s.style.opacity = clamp((shown - i) / 1.6).toFixed(3));
    phT.style.opacity = r < 5.69 ? 1 : 0;
    ttl.style.opacity = (1 - prog(r, 7.44, 7.5)).toFixed(3);
    ball3.set(at(B3, 'ball', r, .26));
  };

  // ============================================================ 4. the chat  (7.73 - 11.75)
  const B4 = T.B4;
  const P4 = el('fill', root, null, `background:${CHAT}`);
  const o4 = overlay(P4);
  const bub = sv('path', o4, { fill: BUB });
  const ASK = 'Hey, did the tests pass?';
  const nA = letters(o4, ASK, '#fff');
  const av = el('abs', P4, svgI('<circle cx="17" cy="17" r="15.4" fill="#d9dbe3"/><circle cx="17" cy="13.6" r="5.6" fill="#7d8296"/><path d="M6.4 28.4 a 10.6 9 0 0 1 21.2 0" fill="#7d8296"/><circle cx="17" cy="17" r="16.2" fill="none" stroke="' + BUB + '" stroke-width="1.6"/>', '0 0 34 34'), 'width:100px;height:100px;transform-origin:0 0');
  const doc = el('abs', P4, svgI(`<path d="M3 1.5 h10 l5 5 v13 a1.5 1.5 0 0 1 -1.5 1.5 h-13.5 a1.5 1.5 0 0 1 -1.5 -1.5 v-16.5 a1.5 1.5 0 0 1 1.5 -1.5 z" fill="#fff" stroke="${BUB}" stroke-width="1.8"/><path d="M13 1.5 v5 h5" fill="none" stroke="${BUB}" stroke-width="1.8"/><path d="M5.5 10.5 h8 M5.5 14 h8 M5.5 17.5 h5" stroke="${BUB}" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 20 23'),
    'width:100px;height:115px;transform-origin:50% 50%');
  const FW = 400, FH = 110;
  const file = el('abs', P4, `<div style="position:absolute;left:26px;top:28px;width:40px;height:50px">${svgI(`<path d="M2 1 h7 l4 4 v11 h-11 z" fill="none" stroke="#2a2a2e" stroke-width="1.4"/><path d="M9 1 v4 h4" fill="none" stroke="#2a2a2e" stroke-width="1.4"/>`, '0 0 15 17')}</div>
    <div style="position:absolute;left:84px;top:22px;font:400 34px Inter;color:#1d1d1f;white-space:pre">test-results.txt</div>
    <div style="position:absolute;left:84px;top:64px;font:400 22px Inter;color:#8e8e93;white-space:pre">48 passed · 2 KB</div>`,
    `width:${FW}px;height:${FH}px;border-radius:22px;background:#fff;box-shadow:0 4px 16px rgba(30,30,60,.08);transform-origin:0 0`);
  const drop4 = new Orb(o4, ORANGE, '#fff'), ball4 = new Orb(o4, '#000', '#fff');
  // our question fills the bubble the way theirs does: the same share of its width, centred on its middle line
  const askW = adv(ASK), TXR = .678;                                 // their finished text spans 67.8% of the bubble
  const draw4 = r => {
    const bg = at(B4, 'bg', r, .2);
    const lumOf = c => { const v = parseInt(c.slice(1), 16); return .299 * (v >> 16) + .587 * (v >> 8 & 255) + .114 * (v & 255); };
    const br = bg ? lumOf(bg[1]) / 228 : 1;
    const sg = r > 11.2 ? Math.max(0, (at(B4, 'sg', r, .1) || 1.9) - 1.9) : 0;
    P4.style.filter = (sg > .3 ? `blur(${sg.toFixed(1)}px) ` : '') + (br < .995 ? `brightness(${br.toFixed(3)})` : '');
    const late = r > 11.2, hd = (n, g) => late ? held(B4, n, r) : at(B4, n, r, g);
    const b = hd('bub', .13);
    if (b) bub.setAttribute('d', pathD(b[0])); else bub.setAttribute('d', '');
    const tx = hd('tx', .13);
    if (b && tx) {
      const bw = b[3] - b[1], fs = TXR * bw / askW, full = TXR * bw;
      const shown = clamp((tx[1] - tx[0]) / full) * ASK.length;
      setL(nA, ASK, b[1] + (bw - full) / 2, (b[2] + b[4]) / 2 + .36 * fs, fs, i => shown - i);
    } else nA.forEach(n => n.style.display = 'none');
    const a = hd('av', .2);
    if (a && (late || a[2] - a[0] < X(50))) { av.style.display = ''; put(av, { x: a[0], y: a[1], s: (a[2] - a[0]) / 100 }); } else av.style.display = 'none';
    const d = r > 8.2 && r < 10.3 ? at(B4, 'doc', r, .6) : null;
    if (d) {
      let [cx, cy, w, h, ang] = d; w -= 8; h -= 8; if (w > h) { [w, h] = [h, w]; ang += 90; } while (ang > 90) ang -= 180; while (ang <= -90) ang += 180;
      doc.style.display = ''; put(doc, { x: cx - 50, y: cy - 57.5, sx: w / 100, sy: h / 115, r: ang });
    } else doc.style.display = 'none';
    const fc = hd('file', .2);
    if (fc && fc[2] - fc[0] < X(60) && fc[3] - fc[1] < X(25)) { file.style.display = ''; put(file, { x: fc[0], y: fc[1], sx: (fc[2] - fc[0]) / FW, sy: (fc[3] - fc[1]) / FH, o: prog(r, 10.25, 10.5) }); }
    else file.style.display = 'none';
    drop4.set(at(B4, 'drop', r, .13)); ball4.set(r < 10.85 ? at(B4, 'ball', r, .3) : null);
  };

  // ============================================================ 5. "Bloubs"  (11.45 - 14.55)
  const B5 = T.B5;
  const P5 = el('fill', root, null, '');
  const o5 = overlay(P5);
  const wg = sv('g', o5, {});
  const WORD = 'Bloubs', nW = letters(wg, WORD, '#fff', 300);
  const heart = new Orb(o5, RED, '#fff'), eCloud = new Orb(o5, BLUE, '#fff'), eDrop = new Orb(o5, ORANGE, '#fff'), eBall = new Orb(o5, '#000', '#fff');
  const tW = ink('Bots', 600), oW = ink(WORD, 300);
  const tRatio = (tW.r - tW.l) / tW.a;                               // their word: full width per cap height
  const uo = (s, i, w = 300) => { const a = adv(s.slice(0, i), w), b = adv(s.slice(0, i + 1), w); return ((a + b) / 2 - ink(s, w).l) / (ink(s, w).r - ink(s, w).l); };
  const uT = uo('Bots', 1, 600), uO = uo(WORD, 2);
  const nAt = r => r < 11.74 ? 2 : r < 11.96 ? 3 : 4;
  const draw5 = r => {
    P5.style.background = r >= 11.75 ? (r >= 14.551 ? '#000' : END) : 'transparent';
    const w = at(B5, 'w', r, .2) || B5.w.find(v => v);
    const h = w[3] - w[1], Wf = 2.73 * h;                            // their word is 2.73 of its height wide
    const cx = r < 11.96 ? X(188) : w[0] > X(1) ? (w[0] + w[2]) / 2 : w[2] - Wf / 2;
    const ourFs = Wf / (oW.r - oW.l), cy = (w[1] + w[3]) / 2;
    const shown = nAt(r) / 4 * WORD.length;
    const sg = Math.max(0, (at(B5, 'sg', r, .1) || 1.4) - 1.6);
    wg.style.filter = sg > .3 ? `blur(${sg.toFixed(1)}px)` : '';
    wg.style.opacity = r < 11.62 ? prog(r, 11.42, 11.62) : 1;
    wg.style.display = r >= 14.551 ? 'none' : '';
    setL(nW, WORD, cx - Wf / 2 - oW.l * ourFs, cy + oW.a * ourFs / 2, ourFs, i => shown - i, 300);
    // the characters keep their traced outlines; only their x follows our letters (their 'o' → our 'o')
    const x0 = cx - Wf / 2, mapX = x => { const u = (x - x0) / Wf; const v = u <= uT ? u * uO / uT : uO + (u - uT) * (1 - uO) / (1 - uT); return x0 + v * Wf; };
    const place = (orb, rec) => {
      if (!rec || r >= 14.551) { orb.set(null); return; }
      const bx = (rec.box[0] + rec.box[2]) / 2; orb.set(rec, `translate(${(mapX(bx) - bx).toFixed(2)} 0)`);
    };
    place(heart, at(B5, 'heart', r, .13)); place(eCloud, at(B5, 'cloud', r, .13)); place(eDrop, at(B5, 'drop', r, .13)); place(eBall, at(B5, 'ball', r, .13));
  };

  return r => {
    show(P1, r < 2.33); show(P2, r >= 2.30 && r < 4.56); show(P3, r >= 4.25 && r < 7.735); show(oG, r >= 4.25 && r < 4.56); if (r < 4.25 || r >= 4.56) giant.set(null); show(P4, r >= 7.735 && r < 11.76); show(P5, r >= 11.42);
    if (r < 2.33) draw1(r);
    if (r >= 2.30 && r < 4.56) draw2(r);
    if (r >= 4.25 && r < 7.735) draw3(r);
    if (r >= 4.56) P3.style.clipPath = 'none';
    if (r >= 7.735 && r < 11.76) draw4(r);
    if (r >= 11.42) draw5(r);
  };
});
