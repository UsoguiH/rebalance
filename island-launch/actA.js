// Act A — "Give your [bot] an island". Replayed from the first reference frame by frame: every moving
// thing below is drawn where the reference had it, on the frame it had it (tracks/A.js, traced with trk/).
// What is ours is only what it is: Bloub (no headset), our words, a desktop screen, the Claude Code island.
scene('A', 0, 9.1, 3.28, root => {
  const A = TRK.A, X = v => v * 4.8, BG = '#F7F8FD', LS = -0.01, GREEN = '#30D158';
  const at = (n, r, gap) => trkAt(A, A[n], r, gap);
  root.style.background = BG;
  const font = (fs, w = 300) => `${w} ${fs.toFixed(2)}px Inter`;
  const css = (fs, w = 300, c = INK, extra = '') => `font:${font(fs, w)};letter-spacing:${LS}em;color:${c};${extra}`;
  const svgI = (body, vb = '0 0 40 40') => `<svg viewBox="${vb}" style="width:100%;height:100%;display:block">${body}</svg>`;

  // ------------------------------------------------------------ words, placed on the traced ink of the reference's words
  const W0 = A.W, first = tr => tr.find(v => v), last = tr => [...tr].reverse().find(v => v);
  const fsT = (first(W0.L1[1])[1] - first(W0.L1[0])[0]) / measure('Give your', font(100), LS * 100) * 100;
  const SP = measure(' ', font(fsT), LS * fsT);
  const gW = el('fill', root);
  const FSK = 68;                                                   // free captions: launch-film size (cap height 50 px)
  const word = (s, f = fsT) => { const e = text(gW, s, css(f)); mctx.font = font(f); e.lb = mctx.measureText(s).actualBoundingBoxLeft; e.cy = inkCY(s, font(f)); return e; };
  // a line: our words, each driven by one traced word (presence, height); xs gives each word's ink left edge
  const line = (strs, trs, f) => ({ ws: strs.map(w => word(w, f)), trs, sp: measure(' ', font(f || fsT), LS * (f || fsT)) });
  const drawLine = (L, r, xs) => L.ws.forEach((e, i) => {
    const v = trkAt(A, L.trs[i], r, .1);
    if (!v) { e.style.opacity = 0; return; }
    put(e, { x: xs[i] + e.lb, y: v[2] - e.cy, o: 1 });
  });
  const L1 = line(['Give', 'your', 'an', 'island'], W0.L1);
  const L2 = line(['Its', 'own', 'home'], W0.L2);
  const L3 = line(['Answers', 'your', 'agents'], W0.L3, FSK);
  const S2 = line(['Watches', 'your', 'limits'], W0.S2, FSK);
  const x0of = (tr, r) => (trkAt(A, tr, r, .1) || last(tr))[0];
  // a line set as ours, centred where the reference's line is centred
  const centred = (L, trs) => {
    const cx = (last(trs[0])[0] + last(trs[trs.length - 1])[1]) / 2, w = L.ws.reduce((a, e) => a + e.w, 0) + L.sp * (L.ws.length - 1);
    const xs = []; let x = cx - w / 2; L.ws.forEach(e => { xs.push(x); x += e.w + L.sp; }); return xs;
  };
  const l3x = centred(L3, W0.L3), s2x = centred(S2, W0.S2);
  // the island-shaped pill between "own" and "home"
  const pill = el('abs', gW, null, `background:#000;border-radius:999px;overflow:hidden`);
  const pin = el('abs', pill, svgI(
    `<rect x="7.4" y="6.4" width="2.6" height="6.2" rx="1.3" fill="#fff" transform="rotate(9 9 9.5)"/><rect x="11.4" y="6.9" width="2.4" height="5.6" rx="1.2" fill="#fff" transform="rotate(9 12.6 9.5)"/>` +
    Array.from({ length: 9 }, (_, i) => `<circle cx="${21 + i * 5.3}" cy="9.5" r="1.15" fill="#fff"/>`).join(''), '0 0 77 19'), '');

  // ------------------------------------------------------------ the screen (its outline is the reference device's, to the pixel)
  const OX = 253.2, OW = 1413.6, ORAD = 243, SIN = 65, STOP = 64.5, SRAD = 179;   // film px
  const dev = el('abs', root, null, `width:${OW}px;height:1400px;border-radius:${ORAD}px;background:linear-gradient(180deg,#77777b 0px,#3a3a3d 10px,#232325 30px);`);
  el('', dev, null, `position:absolute;left:3px;right:3px;top:18px;bottom:0;border-radius:${ORAD - 3}px ${ORAD - 3}px 0 0;background:#060607`);
  const scr = el('', dev, null, `position:absolute;left:${SIN}px;right:${SIN}px;top:${STOP}px;bottom:0;border-radius:${SRAD}px ${SRAD}px 0 0;overflow:hidden;
    background:radial-gradient(140% 100% at 20% 120%, #9cc4ff 0%, #4a86f7 30%, #1f4fd8 58%, #0d2a86 85%, #081a5a 100%)`);
  el('', scr, null, `position:absolute;left:-250px;top:200px;width:2000px;height:800px;border-radius:50%;transform:rotate(-18deg);
    background:radial-gradient(closest-side, rgba(190,220,255,.5), rgba(120,170,255,.16) 60%, rgba(0,0,0,0));filter:blur(30px)`);
  // screen-relative positions below are from the reference (cells from the bezel's dark top edge)
  const sx = c => X(c) - OX - SIN, sy = c => X(c) + 18.7 - STOP;
  el('', scr, null, `position:absolute;left:${sx(90.3)}px;top:${sy(28.2)}px;font:600 57px Inter;letter-spacing:-.01em;color:#fff`).textContent = '9:41';
  el('', scr, svgI('<path d="M6 15 a 15 15 0 0 1 22 0 M10 19 a 9.5 9.5 0 0 1 14 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="17" cy="23.5" r="2.4" fill="#fff"/>', '0 0 34 28'),
    `position:absolute;left:${sx(286)}px;top:${sy(29.5)}px;width:${X(11)}px;height:${X(9)}px`);
  el('', scr, `<div style="position:absolute;left:3px;top:3px;bottom:3px;width:70%;border-radius:5px;background:#fff"></div>`,
    `position:absolute;left:${sx(315.3)}px;top:${sy(31)}px;width:${X(17)}px;height:${X(8.2)}px;border:2.5px solid rgba(255,255,255,.55);border-radius:9px;box-sizing:border-box`);
  const tile = (cx, cy, bg, inner) => el('', scr, inner, `position:absolute;left:${sx(cx)}px;top:${sy(cy)}px;width:${X(43.2)}px;height:${X(43.2)}px;border-radius:${X(9.7)}px;background:${bg};overflow:hidden`);
  const cols = [85.1, 147.2, 209.4, 271.7], rowA = 69.5, rowB = 124.2;
  tile(cols[0], rowA, '#1b1d22', svgI('<path d="M11 14 l7 6 -7 6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 27 h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'));
  tile(cols[1], rowA, '#fff', svgI('<text x="20" y="13" font-family="Inter" font-weight="600" font-size="6.5" fill="#ff3b30" text-anchor="middle">TUE</text><text x="20" y="32" font-family="Inter" font-weight="400" font-size="19" fill="#111" text-anchor="middle">8</text>'));
  tile(cols[2], rowA, 'linear-gradient(#ffd765,#f6b42a)', svgI('<path d="M7 13 h10 l3 3 h13 v15 h-26z" fill="#e39a12"/><path d="M7 17 h26 v14 h-26z" fill="#ffd35a"/>'));
  tile(cols[3], rowA, 'conic-gradient(from 20deg, #ff5f57, #ffbd2e, #28c840, #35b6ff, #7b61ff, #ff5f9e, #ff5f57)', svgI('<circle cx="20" cy="20" r="7" fill="#fff"/>'));
  tile(cols[0], rowB, 'linear-gradient(#3d9bff,#1268f0)', svgI('<rect x="9" y="12" width="22" height="16" rx="2.5" fill="#fff"/><path d="M10 13.5 l10 8 10 -8" fill="none" stroke="#1a6cf0" stroke-width="1.8"/>'));
  tile(cols[1], rowB, '#fff', svgI('<rect x="0" y="0" width="40" height="11" fill="#ffd84a"/><path d="M8 18 h24 M8 24 h24 M8 30 h16" stroke="#d7d7dc" stroke-width="1.6"/>'));
  tile(cols[2], rowB, 'linear-gradient(#ff6b8a,#fa2d55)', svgI('<path d="M17 28 v-14 l10 -2 v13" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><circle cx="14.5" cy="28" r="3.2" fill="#fff"/><circle cx="24.5" cy="25.5" r="3.2" fill="#fff"/>'));
  tile(cols[3], rowB, 'linear-gradient(#9a9aa1,#6f6f76)', svgI('<circle cx="20" cy="20" r="9" fill="none" stroke="#fff" stroke-width="3.2" stroke-dasharray="3.4 2.2"/><circle cx="20" cy="20" r="4" fill="#fff"/>'));
  // the island and its two lines of text
  const island = el('abs', root, null, 'background:#000;border-radius:999px');
  const itx = el('abs', root, null, '');
  const fsL = X(8.1), fsM = X(11.3);
  const lab = text(itx, 'Claude Code', css(fsL, 400, '#8e8e93')), msg = text(itx, 'Allow this edit?', css(fsM, 400, '#fff'));
  const inkTop = (s, f) => { mctx.font = f; const m = mctx.measureText(s); return m.fontBoundingBoxAscent - m.actualBoundingBoxAscent; };
  const labTop = inkTop('Claude Code', font(fsL)), msgTop = inkTop('Allow this edit?', font(fsM));

  // ------------------------------------------------------------ everything drawn on the frame's own pixel grid
  const ov = sv('svg', root, { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'position:absolute;left:0;top:0;overflow:visible' });
  const bub = sv('path', ov, { fill: ACC });
  
  const chat = sv('rect', ov, { fill: ACC });
  const deny = sv('g', ov, {}), allow = sv('g', ov, {});
  sv('circle', deny, { r: 11, fill: '#FF453A' }); sv('path', deny, { d: 'M-3.6 -3.6 l7.2 7.2 M3.6 -3.6 l-7.2 7.2', stroke: '#fff', 'stroke-width': 2.3, 'stroke-linecap': 'round' });
  sv('circle', allow, { r: 11, fill: GREEN }); sv('path', allow, { d: 'M-4.6 .4 l3.2 3.2 6 -7', fill: 'none', stroke: '#fff', 'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  // the island's sound bars and the bubble's typing dots, linked into identities so each one moves (and comes and goes) smoothly
  const WV = linkTrack(A, A.wave.map(L => L && L.filter(q => q[0] > 1090 && q[0] < 1310)), (a, b) => Math.abs(a[0] - b[0]), 8);
  const dedup = L => L.filter((q, i) => !L.some((o, j) => j < i && Math.hypot(o[0] - q[0], o[1] - q[1]) < 8));
  const DT = linkTrack(A, A.bubin.map(L => L && dedup(L.filter(q => q[2] > 14 && q[2] < 36 && q[3] > 120))), (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), 30);
  const bars = WV.map(() => sv('rect', ov, { fill: GREEN }));
  const dots = DT.map(() => sv('circle', ov, { fill: '#fff' }));
  const person = sv('g', ov, {});
  sv('circle', person, { r: 15, fill: '#8e8e93' }); sv('circle', person, { cy: -3, r: 5.2, fill: '#e5e5ea' }); sv('path', person, { d: 'M-9.2 9.5 a 10 8 0 0 1 18.4 0', fill: '#e5e5ea' });
  const avBot = new Orb(ov, '#fff', '#000');
  const bot = new Orb(ov, INK, '#fff');
  const reply = sv('path', ov, { fill: '#000' }), rdots = [0, 1, 2].map(() => sv('circle', ov, { fill: '#fff' }));
  const setG = (g, c) => { if (!c) { g.style.display = 'none'; return; } g.style.display = ''; g.setAttribute('transform', `translate(${c[0]} ${c[1]}) scale(${c[2] / 22})`); };
  const dot = (n, c) => { if (!c) { n.style.display = 'none'; return; } n.style.display = ''; n.setAttribute('cx', c[0]); n.setAttribute('cy', c[1]); n.setAttribute('r', c[2] / 2); };

  // ------------------------------------------------------------ beat 2 / 3 words (ours, revealed as the traced bubble makes room)
  const gT = el('fill', root);
  const said = 'Hey! You’re at 82% of your limit:'.split(' ');
  const fsB = 69, fsC = (X(154.6 - 13)) / measure(said.join(' '), font(100), LS * 100) * 100;
  const bw = said.map(s => text(gT, s, css(fsB, 300, '#fff'))), cw = said.map(s => text(gT, s, css(fsC, 300, '#fff')));
  const spB = measure(' ', font(fsB), LS * fsB), spC = measure(' ', font(fsC), LS * fsC);
  const flow = (ws, sp, x0, xMax, cy, ccy, on) => { let x = x0; ws.forEach(e => { const fits = on && x + e.w <= xMax; put(e, { x, y: cy - ccy, o: fits ? 1 : 0 }); x += e.w + sp; if (!fits) on = false; }); };
  const cyB = inkCY('Hey!', font(fsB)), cyC = inkCY('Hey!', font(fsC));
  // the usage card
  const card = el('abs', root, `
    <div style="position:absolute;left:0;top:0;width:100%;height:70.5%;background:linear-gradient(165deg,#2b2f3d 0%,#1d2233 45%,#22357e 100%)"></div>
    <div style="position:absolute;left:5.8%;top:10.2%;width:88.3%;height:51%;border-radius:${X(3)}px;background:#fff">
      <div style="position:absolute;left:${X(7)}px;top:${X(5)}px;font:500 ${X(4.2)}px Inter;color:#9a9caa;letter-spacing:.02em">CLAUDE CODE · USAGE</div>
      <div style="position:absolute;left:${X(7)}px;top:${X(11)}px;font:500 ${X(15)}px Inter;color:#14161d;letter-spacing:-.02em">82%</div>
      <div style="position:absolute;left:${X(7)}px;top:${X(36)}px;width:${X(122)}px;height:${X(3.2)}px;border-radius:${X(2)}px;background:#e6e8ef"><div style="width:82%;height:100%;border-radius:inherit;background:${ACC}"></div></div>
      <div style="position:absolute;left:${X(64)}px;top:${X(15)}px;width:${X(58)}px;height:${X(2.4)}px;border-radius:9px;background:#eceef3"></div>
      <div style="position:absolute;left:${X(64)}px;top:${X(21)}px;width:${X(42)}px;height:${X(2.4)}px;border-radius:9px;background:#eceef3"></div>
    </div>
    <div style="position:absolute;left:0;top:70.5%;width:100%;bottom:0;background:${ACC}">
      <div style="position:absolute;left:${X(8)}px;top:${X(6)}px;font:500 ${X(5.6)}px Inter;color:#fff">5-hour limit</div>
      <div style="position:absolute;left:${X(8)}px;top:${X(14)}px;font:400 ${X(4.2)}px Inter;color:rgba(255,255,255,.7)">resets 4:10 PM</div>
      <svg viewBox="0 0 10 10" style="position:absolute;right:${X(7)}px;top:${X(8)}px;width:${X(8)}px;height:${X(8)}px"><circle cx="5" cy="5" r="4" fill="none" stroke="#fff" stroke-width="1"/><path d="M5 2.6 V5 L6.7 6" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/></svg>
    </div>`, `width:${X(153.6)}px;height:${X(88)}px;border-radius:${X(4)}px;overflow:hidden`);
  root.insertBefore(card, ov);

  // the reference's last tracked bot before the dive, and its first white self inside the island
  const iDive = trkIdx(A, 7.94), dive0 = A.bot[iDive];
  const iAv = A.av.findIndex(v => v && v.k === 'b'), dive1 = A.av[iAv];
  // the island text changing over one letter at a time, left to right (as the reference's does)
  const sweep = (a, b, p) => {
    const n = Math.max(a.length, b.length); let s = '';
    for (let i = 0; i < n; i++) { const t0 = i / n * .72 + hash(i, 3) * .1, t1 = t0 + .1 + hash(i, 5) * .08; s += p < t0 ? (a[i] || ' ') : p < t1 ? ' ' : (b[i] || ' '); }
    return s.replace(/\s+$/, '');
  };

  return r => {
    // ---- the bot: traced outline + eyes; across the dive (hidden in the reference behind the bezel) it is carried from its last trace to its island self
    let b = at('bot', r, .07);
    if (!b) {                                                    // first frame of a shot where the tracker had not found it yet: lead in with the next
      const i = trkIdx(A, r);
      if (i >= 0 && A.bot[i + 1] && A.t[i + 1] - A.t[i] < .05 && cutIn(A, A.t[i] - .05, A.t[i])) b = A.bot[i + 1];
    }
    if (b) bot.set(b);
    else if (r > A.t[iDive] && r < A.t[iAv]) {
      const tf = A.t[trkIdx(A, r)], p = E.in2((tf - A.t[iDive]) / (A.t[iAv] - A.t[iDive]));
      const [x0, y0, d0] = dive0.e, [x1, y1, d1] = dive1.e, s = lerp(1, d1 / d0, p), x = lerp(x0, x1, p), y = lerp(y0, y1, p);
      bot.set({ e: [x0, y0, d0, d0, 0], y: dive0.y }, `translate(${x} ${y}) scale(${s}) translate(${-x0} ${-y0})`);
    } else bot.set(null);

    // ---- words
    drawLine(L1, r, [x0of(W0.L1[0], r), x0of(W0.L1[1], r), x0of(W0.L1[2], r), x0of(W0.L1[2], r) + L1.ws[2].w + SP]);
    drawLine(L2, r, [0, 1, 2].map(i => x0of(W0.L2[i], r)));
    drawLine(L3, r, l3x);
    drawLine(S2, r, s2x);
    const pl = at('pill', r, .1);
    show(pill, !!pl);
    if (pl) {
      const w = pl[2] - pl[0], h = pl[3] - pl[1];
      pill.style.width = w.toFixed(1) + 'px'; pill.style.height = h.toFixed(1) + 'px'; put(pill, { x: pl[0], y: pl[1] });
      pin.style.width = (h * 77 / 19).toFixed(1) + 'px'; pin.style.height = h.toFixed(1) + 'px';
    }

    // ---- the screen, the island
    const ph = at('ph', r, .2), isl = at('isl', r, .2);
    show(dev, ph != null); if (ph != null) put(dev, { x: OX, y: ph - 18.7 });
    show(island, !!isl);
    if (isl) { island.style.width = (isl[2] - isl[0]).toFixed(1) + 'px'; island.style.height = (isl[3] - isl[1]).toFixed(1) + 'px'; put(island, { x: isl[0], y: isl[1] }); }
    const tx = isl && at('itx', r, .2);
    show(itx, !!tx);
    if (tx) {
      const s = clamp((isl[3] - isl[1]) / X(56.4), .2, 1.2);
      const ml = prog(r, 8.31, 8.70), mm = prog(r, 8.26, 8.76);
      lab.textContent = ml <= 0 ? 'Claude Code' : sweep('Claude Code', 'Bloub', ml);
      msg.textContent = mm <= 0 ? 'Allow this edit?' : sweep('Allow this edit?', 'Answering for you', mm);
      put(lab, { x: 0, y: -labTop }); put(msg, { x: 0, y: X(12.1) - msgTop });
      put(itx, { x: tx[0], y: tx[1], s });
    }
    setG(deny, isl && at('deny', r, .1)); setG(allow, isl && at('allow', r, .1));
    bars.forEach((n, i) => {
      const f = isl && trkFade(A, WV[i], r, .07); if (!f) { n.style.display = 'none'; return; }
      const [v, k] = f; n.style.display = ''; const w = Math.max(v[3], 4), h = Math.max(v[2] - v[1], w), hk = w + (h - w) * k, cy = (v[1] + v[2]) / 2;
      n.setAttribute('x', v[0] - w / 2); n.setAttribute('y', cy - hk / 2); n.setAttribute('width', w); n.setAttribute('height', hk); n.setAttribute('rx', w / 2);
      n.style.opacity = Math.min(1, k * 2).toFixed(3);
    });
    const av = isl && at('av', r, .07);
    if (av && av.k === 'p') { person.style.display = ''; const [cx, cy, a] = av.e; person.setAttribute('transform', `translate(${cx} ${cy}) scale(${a / 30})`); }
    else person.style.display = 'none';
    avBot.set(av && av.k === 'b' ? av : null);

    // ---- beat 2: the speech bubble
    const bb = at('bub', r, .07);
    if (bb) { bub.style.display = ''; bub.setAttribute('d', pathD(bb[0])); } else bub.style.display = 'none';
    dots.forEach((n, i) => {
      const f = bb && r < 11.1 && trkFade(A, DT[i], r, .07);
      if (!f) { n.style.display = 'none'; return; }
      const [v, k] = f; dot(n, [v[0], v[1], v[2] * k]);
    });
    flow(bw, spB, bb ? bb[1] + X(17.1) : 0, bb ? bb[3] - X(10) : 0, bb ? bb[2] + X(22.2) : 0, cyB, !!bb && r >= 11.229);

    // ---- beat 3: the chat bubble, the card, the reply
    const ch = at('chat', r, .07);
    if (ch) { chat.style.display = ''; chat.setAttribute('x', ch[0]); chat.setAttribute('y', ch[1]); chat.setAttribute('width', ch[2] - ch[0]); chat.setAttribute('height', ch[3] - ch[1]); chat.setAttribute('rx', Math.min(X(4.4), (ch[3] - ch[1]) / 2)); }
    else chat.style.display = 'none';
    flow(cw, spC, ch ? ch[0] + X(6.5) : 0, ch ? ch[2] - X(5) : 0, ch ? (ch[1] + ch[3]) / 2 : 0, cyC, !!ch);
    const cd = at('card', r, .07);
    show(card, !!cd && !!ch);
    if (cd && ch) { card.style.height = (cd[3] - cd[1]).toFixed(1) + 'px'; card.style.width = (ch[2] - cd[0]).toFixed(1) + 'px'; put(card, { x: cd[0], y: cd[1], o: clamp(cd[4] / 99800) }); }
    const rp = at('reply', r, .07);
    if (rp) { reply.style.display = ''; reply.setAttribute('d', pathD(rp)); } else reply.style.display = 'none';
    const rd = rp && at('rdots', r, .07) || [];
    rdots.forEach((n, i) => dot(n, rd[i]));
  };
});
