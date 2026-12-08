// Act A — "Give your [bot] an island". Rebuilt beat for beat from the first reference
// (light page, a bot dropping in, a headset flying on, a device rising with its island taking a call).
// Keys are in reference cells (the reference frame is 400 x 225 cells; 1 cell = 4.8 px).
scene('A', 0, 11.70, 0.68, root => {
  const X = v => v * 4.8, BG = '#F7F8FD', LS = -0.01;
  root.style.background = BG;
  const font = (fs, w = 500) => `${w} ${fs.toFixed(2)}px Inter`;
  const fitFs = (str, wCell, w = 500) => X(wCell) / measure(str, font(100, w), LS * 100) * 100;
  const css = (fs, w = 500, c = INK, extra = '') => `font:${font(fs, w)};letter-spacing:${LS}em;color:${c};${extra}`;
  const fsT = fitFs('Give your', 82);
  const SP = measure(' ', font(fsT), LS * fsT);
  const word = (p, s) => text(p, s, css(fsT));
  // a word arriving in place: quick fade, a cell of rise
  const arrive = (r, t0) => ({ o: E.out2(prog(r, t0, t0 + .08)), dy: (1 - E.out3(prog(r, t0, t0 + .16))) * X(1.2) });
  const blinkAt = (r, a, b) => E.bump(prog(r, a, b));

  const g1 = el('fill', root), g2 = el('fill', root), g3 = el('fill', root);

  // ------------------------------------------------------------ the device (a desktop monitor, Windows blue)
  const mon = el('abs', g1, null, `width:${X(296)}px;height:${X(300)}px;border-radius:${X(25)}px;background:#141518;box-shadow:inset 0 0 0 ${X(.9)}px #3b3d44, 0 ${X(4)}px ${X(14)}px rgba(20,30,60,.12)`);
  const scr = el('', mon, null, `position:absolute;left:${X(7)}px;top:${X(7)}px;width:${X(282)}px;height:${X(286)}px;border-radius:${X(18)}px;overflow:hidden;
    background:radial-gradient(140% 100% at 20% 120%, #9cc4ff 0%, #4a86f7 30%, #1f4fd8 58%, #0d2a86 85%, #081a5a 100%)`);
  el('', scr, null, `position:absolute;left:${X(-60)}px;top:${X(40)}px;width:${X(420)}px;height:${X(170)}px;border-radius:50%;transform:rotate(-18deg);
    background:radial-gradient(closest-side, rgba(190,220,255,.55), rgba(120,170,255,.18) 60%, rgba(0,0,0,0));filter:blur(${X(6)}px)`);
  el('', scr, null, `position:absolute;left:${X(90)}px;top:${X(-40)}px;width:${X(260)}px;height:${X(120)}px;border-radius:50%;transform:rotate(14deg);
    background:radial-gradient(closest-side, rgba(255,255,255,.22), rgba(255,255,255,0));filter:blur(${X(5)}px)`);
  // desktop app tiles (two rows of four)
  const tile = (cx, cy, bg, inner) => el('', scr, inner, `position:absolute;left:${X(cx - 59 - 20)}px;top:${X(cy - 7 - 20)}px;width:${X(40)}px;height:${X(40)}px;border-radius:${X(10)}px;background:${bg};overflow:hidden;box-shadow:0 ${X(.6)}px ${X(2)}px rgba(0,0,0,.18)`);
  const svgI = (body, vb = '0 0 40 40') => `<svg viewBox="${vb}" style="width:100%;height:100%;display:block">${body}</svg>`;
  const rowA = 93, rowB = 145, cols = [107, 169, 231, 293];
  tile(cols[0], rowA, '#1b1d22', svgI('<path d="M11 14 l7 6 -7 6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 27 h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'));
  tile(cols[1], rowA, 'linear-gradient(#ffd765,#f6b42a)', svgI('<path d="M7 13 h10 l3 3 h13 v15 h-26z" fill="#e39a12"/><path d="M7 17 h26 v14 h-26z" fill="#ffd35a"/>'));
  tile(cols[2], rowA, '#fff', svgI('<text x="20" y="13" font-family="Inter" font-weight="600" font-size="6.5" fill="#ff3b30" text-anchor="middle">TUE</text><text x="20" y="32" font-family="Inter" font-weight="400" font-size="19" fill="#111" text-anchor="middle">8</text>'));
  tile(cols[3], rowA, 'conic-gradient(from 20deg, #ff5f57, #ffbd2e, #28c840, #35b6ff, #7b61ff, #ff5f9e, #ff5f57)', svgI('<circle cx="20" cy="20" r="7" fill="#fff"/>'));
  tile(cols[0], rowB, 'linear-gradient(#3d9bff,#1268f0)', svgI('<rect x="9" y="12" width="22" height="16" rx="2.5" fill="#fff"/><path d="M10 13.5 l10 8 10 -8" fill="none" stroke="#1a6cf0" stroke-width="1.8"/>'));
  tile(cols[1], rowB, '#fff', svgI('<rect x="0" y="0" width="40" height="11" fill="#ffd84a"/><path d="M8 18 h24 M8 24 h24 M8 30 h16" stroke="#d7d7dc" stroke-width="1.6"/>'));
  tile(cols[2], rowB, 'linear-gradient(#ff6b8a,#fa2d55)', svgI('<path d="M17 28 v-14 l10 -2 v13" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><circle cx="14.5" cy="28" r="3.2" fill="#fff"/><circle cx="24.5" cy="25.5" r="3.2" fill="#fff"/>'));
  tile(cols[3], rowB, 'linear-gradient(#9a9aa1,#6f6f76)', svgI('<circle cx="20" cy="20" r="9" fill="none" stroke="#fff" stroke-width="3.2" stroke-dasharray="3.4 2.2"/><circle cx="20" cy="20" r="4" fill="#fff"/>'));

  // the island
  const island = el('', scr, null, 'position:absolute;left:0;top:0;background:#000;border-radius:999px;overflow:hidden');
  const ic = el('', island, null, `position:absolute;left:0;top:0;width:${X(248)}px;height:${X(48)}px;transform-origin:0 0`);
  const av = el('', ic, svgI('<circle cx="15" cy="15" r="15" fill="#5c606c"/><circle cx="15" cy="12" r="5.2" fill="#c7cad2"/><path d="M5.8 24.5 a 10 8 0 0 1 18.4 0" fill="#c7cad2"/>', '0 0 30 30'),
    `position:absolute;left:${X(6)}px;top:${X(9)}px;width:${X(30)}px;height:${X(30)}px;border-radius:50%;overflow:hidden`);
  const avBot = new Bot(ic, { body: '#fff', eye: '#000', acc: ACC, gap: '#000', headset: true });
  const lab = text(ic, 'Claude Code', css(X(6.4), 500, '#8e8e93'));
  const msg = text(ic, 'Allow this edit?', css(X(9.4), 500, '#fff'));
  const btn = (bg, path) => { const b = el('', ic, svgI(path, '0 0 22 22'), `position:absolute;left:0;top:0;width:${X(22)}px;height:${X(22)}px;border-radius:50%;background:${bg};transform-origin:50% 50%`); return b; };
  const deny = btn('#FF453A', '<path d="M7.5 7.5 l7 7 M14.5 7.5 l-7 7" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/>');
  const allow = btn('#30D158', '<path d="M6.5 11.5 l3.2 3.2 6 -7" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>');
  const wave = el('', ic, null, `position:absolute;left:0;top:0;width:${X(34)}px;height:${X(22)}px;transform-origin:50% 50%`);
  const bars = []; for (let i = 0; i < 11; i++) bars.push(el('', wave, null, `position:absolute;left:${X(i * 3.1)}px;width:${X(1.7)}px;border-radius:${X(1)}px;background:#30D158`));

  const monTop = [[6.85, 240], [6.9, 213], [6.933, 195], [6.966, 182], [7.0, 171], [7.033, 164], [7.066, 158], [7.1, 153], [7.133, 150], [7.166, 148], [7.3, 143], [7.5, 137], [7.7, 131], [7.8, 123], [7.9, 105], [8.0, 75], [8.033, 68], [8.066, 63], [8.1, 60], [8.2, 53], [8.266, 47], [9.0, 33], [9.1, 40], [9.2, 58], [9.3, 85], [9.4, 100], [9.5, 108], [10.0, 112], [10.15, 108], [10.316, 97], [10.4, 92]];
  const isl = [[7.1, [90, 22]], [7.166, [104, 24]], [7.2, [116, 26]], [7.233, [145, 34]], [7.266, [180, 40]], [7.3, [200, 44]], [7.4, [240, 48]], [7.5, [248, 48]]];
  const islandAt = r => {
    const top = KS(r, monTop), [w, h] = K(r, isl, 'out2');
    const cy = top + 33 + 15 * prog(h, 22, 48), left = 200 - w / 2;
    return { top, w, h, cy, left };
  };
  const avatarAt = r => { const I = islandAt(r), k = I.h / 48; return [I.left + (I.w - 248 * k) / 2 + 21 * k, I.cy]; };

  // ------------------------------------------------------------ line 1: "Give your [bot] an island"
  const L1 = ['Give', 'your', 'an', 'island'].map(s => word(g1, s));
  const slot = 205, y1 = 113;
  const l1x = (() => {
    const xs = [], wL = L1[0].w + SP + L1[1].w;
    xs[0] = X(slot - 44) - wL; xs[1] = xs[0] + L1[0].w + SP;
    xs[2] = X(slot + 41); xs[3] = xs[2] + L1[2].w + SP;
    return xs;
  })();
  const l1in = [3.4, 3.5, 3.633, 3.7];

  // ------------------------------------------------------------ line 2: "Its own [island] home"
  const L2 = ['Its', 'own', 'home'].map(s => word(g1, s));
  const l2in = [4.93, 5.07, 5.2], y2 = 69, gap2 = 5;
  const pill = el('', g1, null, `position:absolute;left:0;top:0;height:${X(19)}px;background:#000;border-radius:999px;overflow:hidden`);
  const pin = el('', pill, svgI(
    `<rect x="7.4" y="6.4" width="2.6" height="6.2" rx="1.3" fill="#fff" transform="rotate(9 9 9.5)"/><rect x="11.4" y="6.9" width="2.4" height="5.6" rx="1.2" fill="#fff" transform="rotate(9 12.6 9.5)"/>` +
    Array.from({ length: 9 }, (_, i) => `<circle cx="${21 + i * 5.3}" cy="9.5" r="1.15" fill="#fff"/>`).join(''), '0 0 77 19'),
    `position:absolute;left:0;top:0;width:${X(77)}px;height:${X(19)}px`);
  const pillW = [[5.666, 2], [5.7, 5], [5.766, 8], [5.8, 10], [5.833, 16], [5.866, 30], [5.9, 42], [5.933, 52], [5.966, 58], [6.0, 66], [6.033, 68], [6.066, 72], [6.1, 74], [6.133, 76], [6.166, 77]];

  // ------------------------------------------------------------ line 3: "Answers your agents"
  const L3 = ['Answers', 'your', 'agents'].map(s => word(g1, s));
  const l3in = [9.3, 9.4, 9.5];

  // ------------------------------------------------------------ the bot, its headset
  const fly = new Bot(g1, { body: 'none', eye: 'none', acc: ACC, gap: BG, headset: true });
  const bot = new Bot(g1, { body: INK, eye: '#fff', acc: ACC, gap: BG, headset: true });
  const D = X(38);
  const entr = [[.70, [372, -18]], [.733, [370, 10]], [.766, [310, 15]], [.80, [250, 25]], [.833, [185, 50]], [.866, [142, 85]], [.90, [125, 115]], [.933, [124, 126]], [.966, [130, 140]], [1.0, [148, 147]], [1.033, [173, 140]], [1.066, [190, 124]], [1.10, [197, 108]], [1.133, [200, 98]], [1.166, [200, 92]], [1.2, [200, 88]], [1.25, [200, 86]], [1.3, [200, 85]], [1.45, [200, 86]], [1.5, [200, 93]], [1.533, [200, 106]], [1.566, [200, 112]], [1.6, [200, 115]], [1.633, [200, 117]], [1.7, [200, 118]]];
  const yRest = [[1.7, 118], [1.9, 114.5], [2.1, 112], [2.3, 112], [2.366, 104], [2.4, 98], [2.5, 95], [2.7, 94], [2.8, 98], [2.833, 101], [2.866, 107], [2.9, 115], [3.0, 117], [3.2, 115], [3.3, 110], [3.4, 113], [4.33, 113]];
  const xRest = [[1.7, 200], [2.366, 200], [2.4, 196], [2.8, 196], [2.866, 190], [2.9, 208], [3.0, 210], [3.3, 210], [3.4, 205], [4.33, 205]];
  const xyMid = [[4.33, [205, 113]], [4.67, [200, 160], 'io2'], [5.85, [200, 160]], [6.0, [200, 147], 'out2'], [6.5, [200, 137], 'out2'], [6.9, [215, 138], 'io2']];
  const ride = [[6.9, [215, 138]], [6.933, [220, 137]], [6.966, [228, 135]], [7.0, [238, 132]], [7.033, [248, 125]], [7.066, [253, 108]], [7.1, [255, 98]], [7.133, [253, 95]], [7.166, [250, 82]], [7.2, [250, 78]], [7.3, [245, 70]], [7.4, [243, 65]], [7.5, [231, 62]], [7.6, [223, 58]], [7.7, [211, 54]], [7.8, [192, 58]], [7.9, [175, 57]], [7.933, [165, 57]], [7.966, [148, 62]], [8.0, [130, 72]], [8.033, [112, 95]], [8.066, avatarAt(8.066)]];
  const botXY = r => r < 1.7 ? KS(r, entr) : r < 4.33 ? [KS(r, xRest), KS(r, yRest)] : r < 6.9 ? K(r, xyMid) : KS(r, ride);
  const sKeys = [[.70, 2.3], [.766, 2.0], [.833, 1.6], [.866, 1.25], [.90, 1.05], [1.0, 1], [2.8, 1], [2.866, 1.15], [2.9, 1.55], [2.933, 1.65], [3.0, 1.62], [3.3, 1.62], [3.4, 1.45], [3.45, 1.3], [3.5, 1.18], [3.6, 1.15], [7.9, 1.15], [8.066, .66]];
  const lookK = [[1.45, [0, 0]], [2.35, [0, 0]], [2.45, [-5, -9]], [2.75, [-5, -9]], [2.85, [0, -3]], [3.25, [0, 0]], [3.33, [6, -5]], [4.25, [6, -5]], [4.38, [-6, 6]], [4.85, [-6, 6]], [5.0, [0, 0]], [5.45, [0, 0]], [5.55, [0, -9]], [5.72, [0, -9]], [5.95, [3, -3]], [6.8, [3, -3]], [6.95, [-4, 7]], [7.15, [5, 8]], [7.45, [2, 8]], [7.7, [-8, 6]], [8.07, [-8, 6]]];

  const flyP = [[2.166, [282, 22]], [2.2, [273, 30]], [2.233, [258, 37]], [2.266, [245, 40]], [2.3, [232, 43]], [2.333, [222, 45]], [2.366, [213, 43]], [2.4, [205, 42]], [2.433, [200, 40]], [2.466, [195, 40]], [2.5, [190, 37]], [2.533, [187, 36]], [2.566, [185, 34]], [2.6, [180, 33]], [2.633, [178, 32]], [2.666, [175, 32]], [2.7, [175, 32]], [2.733, [172, 36]], [2.766, [168, 41]], [2.8, [165, 48]], [2.833, [165, 65]], [2.866, [190, 107]]];

  // ------------------------------------------------------------ beat 2: "Watches your limits" (bot turns round, a bubble pops)
  const L4 = ['Watches', 'your', 'limits'].map(s => word(g2, s));
  const l4in = [10.383, 10.483, 10.583];
  const bot2 = new Bot(g2, { body: INK, eye: '#fff', acc: ACC, gap: BG, headset: true });
  const fsB = fitFs('Heads up!', 80, 500);
  const bub = el('', g2, null, `position:absolute;left:0;top:0;height:${X(33)}px;transform-origin:0 50%`);
  const bubBody = el('', bub, null, `position:absolute;inset:0;background:${ACC};border-radius:${X(16.5)}px`);
  el('', bub, svgI(`<path d="M0 0 C 2 8 0 13 -6 16 C 4 16 9 12 12 6 Z" fill="${ACC}"/>`, '-6 0 18 16'), `position:absolute;left:${X(1)}px;top:${X(21)}px;width:${X(14)}px;height:${X(12.5)}px`);
  const dots = [0, 1, 2].map(() => el('', bub, null, `position:absolute;left:0;top:0;width:${X(5.4)}px;height:${X(5.4)}px;border-radius:50%;background:#fff`));
  const bubT = text(bub, 'Heads up!', css(fsB, 500, '#fff'));
  const bubK = [[10.48, [215, 190, .1, -35]], [10.516, [222, 188, .3, -28]], [10.55, [233, 180, .65, -20]], [10.583, [243, 175, .9, -12]], [10.616, [243, 162, 1, -8]], [10.65, [242, 158, 1.02, -5]], [10.75, [242, 158, 1, 0]]];
  const bubW = [[10.65, 65], [10.95, 65], [11.0, 80, 'out3'], [11.15, 82], [11.2, 88, 'out3'], [11.35, 92], [11.4, 120, 'out3']];

  // ------------------------------------------------------------ beat 3: the chat (heads-up with the usage card)
  const bot3 = new Bot(g3, { body: INK, eye: '#fff', acc: ACC, gap: BG, headset: true });
  const chatStr = ['Heads', 'up!', 'You’re', 'at', '82%:'], chatIn = [11.483, 11.583, 11.616, 11.683, 11.75];
  const fsC = fitFs(chatStr.join(' '), 128, 500);
  const chat = el('', g3, null, `position:absolute;left:0;top:0;height:${X(20)}px;background:${ACC};border-radius:${X(10)}px`);
  const chatW = chatStr.map(s => text(chat, s, css(fsC, 500, '#fff')));
  const spC = measure(' ', font(fsC), LS * fsC);
  const card = el('', g3, `
    <div style="position:absolute;left:0;top:0;width:100%;height:${X(62)}px;background:linear-gradient(165deg,#2b2f3d 0%,#1d2233 45%,#22357e 100%)"></div>
    <div style="position:absolute;left:${X(9)}px;top:${X(9)}px;width:${X(136)}px;height:${X(45)}px;border-radius:${X(3)}px;background:#fff">
      <div style="position:absolute;left:${X(7)}px;top:${X(5)}px;font:500 ${X(4.2)}px Inter;color:#9a9caa;letter-spacing:.02em">CLAUDE CODE · USAGE</div>
      <div style="position:absolute;left:${X(7)}px;top:${X(11)}px;font:500 ${X(15)}px Inter;color:#14161d;letter-spacing:-.02em">82%</div>
      <div style="position:absolute;left:${X(7)}px;top:${X(36)}px;width:${X(122)}px;height:${X(3.2)}px;border-radius:${X(2)}px;background:#e6e8ef"><div style="width:82%;height:100%;border-radius:inherit;background:${ACC}"></div></div>
      <div style="position:absolute;left:${X(64)}px;top:${X(15)}px;width:${X(58)}px;height:${X(2.4)}px;border-radius:9px;background:#eceef3"></div>
      <div style="position:absolute;left:${X(64)}px;top:${X(21)}px;width:${X(42)}px;height:${X(2.4)}px;border-radius:9px;background:#eceef3"></div>
    </div>
    <div style="position:absolute;left:0;top:${X(62)}px;width:100%;height:${X(26)}px;background:${ACC}">
      <div style="position:absolute;left:${X(8)}px;top:${X(6)}px;font:500 ${X(5.6)}px Inter;color:#fff">5-hour limit</div>
      <div style="position:absolute;left:${X(8)}px;top:${X(14)}px;font:400 ${X(4.2)}px Inter;color:rgba(255,255,255,.7)">resets 4:10 PM</div>
      <svg viewBox="0 0 10 10" style="position:absolute;right:${X(7)}px;top:${X(8)}px;width:${X(8)}px;height:${X(8)}px"><circle cx="5" cy="5" r="4" fill="none" stroke="#fff" stroke-width="1"/><path d="M5 2.6 V5 L6.7 6" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round"/></svg>
    </div>`, `position:absolute;left:0;top:0;width:${X(154)}px;height:${X(88)}px;border-radius:${X(4)}px;overflow:hidden;box-shadow:0 ${X(1)}px ${X(4)}px rgba(20,30,70,.12)`);
  const reply = el('', g3, `<div style="position:absolute;inset:0;border-radius:${X(8)}px;background:#000"></div>` +
    [0, 1, 2].map(i => `<div style="position:absolute;left:${X(7.4 + i * 4.6)}px;top:${X(6.4)}px;width:${X(3.2)}px;height:${X(3.2)}px;border-radius:50%;background:#fff"></div>`).join(''),
    `position:absolute;left:0;top:0;width:${X(26)}px;height:${X(16)}px;transform-origin:50% 50%`);

  return r => {
    show(g1, r < 10.35); show(g2, r >= 10.35 && r < 11.48); show(g3, r >= 11.48);

    if (r < 10.35) {
      // ---- the bot
      const [bx, by] = botXY(r);
      let s = r < 1.0 ? KS(r, sKeys.slice(0, 6)) : K(r, sKeys, 'out2');
      let sx = 1, sy = 1, dir = 0;
      if (r < 1.7) { // stretch along the flight, squash on the bounces
        const a = KS(r - .008, entr), b = KS(r + .008, entr);
        const vx = (b[0] - a[0]) / .016, vy = (b[1] - a[1]) / .016, sp = Math.hypot(vx, vy);
        const k = clamp(sp / 1700, 0, .42) * (r > .72 ? 1 : prog(r, .70, .72));
        const q = K(r, [[.95, 0], [1.0, 1], [1.09, 0]]) * .25 + K(r, [[1.56, 0], [1.62, 1], [1.74, 0]]) * .12;
        if (q > k * .6) { sx = 1 + q; sy = 1 - q; dir = 0; } else { sx = 1 + k; sy = 1 / Math.sqrt(1 + 2 * k); dir = Math.atan2(vy, vx) * 180 / Math.PI; }
      }
      const land = K(r, [[2.85, 0], [2.875, 1], [2.97, 0]]);
      if (land > 0) { sx = 1 + .18 * land; sy = 1 - .16 * land; dir = 0; }
      const rot = K(r, [[.7, 250], [1.0, 110], [1.1, 75], [1.2, 35], [1.3, 10], [1.45, 0]]);
      const edge = K(r, [[.7, 22], [1.5, 0]]);
      const blink = Math.max(blinkAt(r, 2.166, 2.333), blinkAt(r, 5.76, 5.9), blinkAt(r, 7.44, 7.56), blinkAt(r, 9.62, 9.74));
      const happy = blinkAt(r, 3.06, 3.24);
      const inIsland = r >= 8.066;
      bot.set({ x: X(bx), y: X(by), d: D, s, sx, sy, dir, rot, edge, look: K(r, lookK), blink: Math.max(blink, happy * .75), hs: r >= 2.866, o: r < .70 || inIsland ? 0 : 1 });

      // ---- the headset flying on
      if (r >= 2.166 && r < 2.866) {
        const [hx, hy] = KS(r, flyP), g = K(r, [[2.166, .06], [2.45, .62, 'out2'], [2.8, .85]]);
        fly.set({ x: X(hx), y: X(hy), d: D * 1.15 * g, rot: K(r, [[2.166, -120], [2.45, -30, 'out2'], [2.7, 4], [2.85, 0]]), hs: 1, look: [0, 0] });
      } else fly.set({ x: 0, y: 0, d: D, o: 0, hs: 1 });

      // ---- line 1
      L1.forEach((e, i) => {
        const a = arrive(r, l1in[i]), te = 4.6 + i * .05, q = prog(r, te, te + .13);
        const o = r < l1in[i] ? 0 : a.o * (1 - prog(r, te + .07, te + .13));
        put(e, { x: l1x[i], y: X(y1) - e.h / 2 + a.dy - X(12) * E.in2(q), o });
      });

      // ---- line 2 and its pill
      const pw = r < 5.666 ? 2 : K(r, pillW);
      const tot = L2[0].w + SP + L2[1].w + X(gap2 * 2 + pw) + L2[2].w;
      const ex = prog(r, 6.75, 6.93), dy2 = -X(14) * E.in2(ex), o2 = 1 - E.in2(prog(r, 6.8, 6.93));
      const x0 = X(200) - tot / 2;
      const xs2 = [x0, x0 + L2[0].w + SP, x0 + L2[0].w + SP + L2[1].w + X(gap2 * 2 + pw)];
      L2.forEach((e, i) => { const a = arrive(r, l2in[i]); put(e, { x: xs2[i], y: X(y2) - e.h / 2 + a.dy + dy2, o: r < l2in[i] ? 0 : a.o * o2 }); });
      show(pill, r >= 5.666 && r < 6.95);
      pill.style.width = X(pw).toFixed(2) + 'px';
      put(pill, { x: xs2[1] + L2[1].w + X(gap2), y: X(y2 - 9.5) + dy2, o: o2 });

      // ---- the device
      show(mon, r >= 6.85);
      if (r >= 6.85) {
        const I = islandAt(r);
        put(mon, { x: X(52), y: X(I.top) });
        island.style.width = X(I.w).toFixed(2) + 'px'; island.style.height = X(I.h).toFixed(2) + 'px';
        island.style.left = X(I.left - 59).toFixed(2) + 'px'; island.style.top = X(I.cy - I.top - 7 - I.h / 2).toFixed(2) + 'px';
        const k = I.h / 48;
        ic.style.transform = `translate(${X((I.w - 248 * k) / 2).toFixed(2)}px,0) scale(${k.toFixed(4)})`;
        ic.style.opacity = E.out2(prog(I.w, 150, 236)).toFixed(3);
        // morph: the call becomes Bloub answering it
        const m = prog(r, 8.27, 8.6);
        lab.textContent = m <= 0 ? 'Claude Code' : morphStr('Claude Code', 'Bloub', m, 7);
        msg.textContent = m <= 0 ? 'Allow this edit?' : morphStr('Allow this edit?', 'Answering for you', m, 3);
        put(lab, { x: X(44), y: X(17) - lab.h / 2 }); put(msg, { x: X(44), y: X(29.5) - msg.h / 2 });
        const sa = 1 - E.in2(prog(r, 8.3, 8.4)), dx = E.io2(prog(r, 8.33, 8.45));
        put(allow, { x: X(222 - 11), y: X(13), s: Math.max(sa, .001), o: sa > .02 ? 1 : 0 });
        put(deny, { x: X(lerp(182, 222, dx) - 11), y: X(13) });
        const wv = E.back(prog(r, 8.33, 8.47));
        put(wave, { x: X(164 - 17), y: X(13), s: Math.max(wv, .001), o: prog(r, 8.33, 8.38) });
        bars.forEach((b, i) => { const h = X(3 + 13 * Math.abs(Math.sin(r * 8.7 + i * 1.37)) * (.45 + .55 * hash(i, 4))); b.style.height = h.toFixed(1) + 'px'; b.style.top = ((X(22) - h) / 2).toFixed(1) + 'px'; });
        show(av, !inIsland);
        if (inIsland) {
          const pop = K(r, [[8.066, 1.35], [8.2, .94, 'out2'], [8.3, 1, 'io2']]);
          const look = K(r, [[8.066, [6, -4]], [8.4, [6, -4]], [8.55, [0, 0]]]);
          avBot.set({ x: X(21), y: X(24), d: X(25), s: pop, hs: 1, look, blink: blinkAt(r, 9.05, 9.18), tilt: 9 });
        } else avBot.set({ x: 0, y: 0, d: X(25), o: 0 });
      }

      // ---- line 3
      const xs3 = (() => { const w = L3.reduce((a, e) => a + e.w, 0) + SP * 2, xs = []; let x = X(200) - w / 2; L3.forEach(e => { xs.push(x); x += e.w + SP; }); return xs; })();
      const y3 = K(r, [[10.15, 64], [10.316, 59, 'in2']]);
      L3.forEach((e, i) => { const a = arrive(r, l3in[i]); put(e, { x: xs3[i], y: X(y3) - e.h / 2 + a.dy, o: r < l3in[i] ? 0 : a.o }); });
    }

    else if (r < 11.48) {
      // ---- "Watches your limits": the bot turns round, a bubble pops out
      const scroll = -14 * E.io2(prog(r, 10.8, 11.45));
      const w = L4.reduce((a, e) => a + e.w, 0) + SP * 2; let x = X(200) - w / 2;
      L4.forEach((e, i) => { const a = arrive(r, l4in[i]); put(e, { x, y: X(70 + scroll) - e.h / 2 + a.dy, o: r < l4in[i] ? 0 : a.o }); x += e.w + SP; });
      const by = K(r, [[10.35, 178], [10.55, 165, 'out3'], [10.8, 160, 'out2']]);
      const yaw = K(r, [[10.35, Math.PI], [10.55, .25, 'out3'], [11.4, .18]]);
      const sq = K(r, [[10.35, 0], [10.42, 1], [10.6, 0]]);
      bot2.set({ x: X(163), y: X(by + scroll), d: D, s: 48 / 38, sx: 1 - .06 * sq, sy: 1 + .07 * sq, yaw, look: K(r, [[10.5, [2, -2]], [10.7, [4, -3]]]), blink: blinkAt(r, 11.05, 11.17), hs: 1 });
      // bubble
      show(bub, r >= 10.48);
      const [cx, cy, s, rot] = K(r, bubK), bw = r < 10.65 ? 65 : K(r, bubW);
      const left = r < 10.65 ? cx - 65 * s / 2 : 210;
      bub.style.width = X(bw).toFixed(2) + 'px';
      bub.style.transformOrigin = r < 10.65 ? '50% 50%' : '0 50%';
      put(bub, { x: X(left - (r < 10.65 ? 65 * (1 - s) / 2 : 0)), y: X(cy + scroll - 16.5), s, r: rot });
      const showDots = r < 11.17;
      dots.forEach((d, i) => {
        const j = E.bump(prog(r, 10.8 + i * .05, 10.9 + i * .05));
        put(d, { x: X(bw / 2 - 9.5 + i * 7) , y: X(16.5 - 2.7 - 3 * j), o: showDots ? 1 - prog(r, 11.12, 11.17) : 0 });
      });
      bubT.textContent = r < 11.2 ? '' : r < 11.4 ? 'Heads' : 'Heads up!';
      put(bubT, { x: X(20), y: X(16.5) - bubT.h / 2, o: prog(r, 11.2, 11.24) });
    }

    else {
      // ---- the chat
      const y = K(r, [[11.48, 98], [11.75, 72, 'out3'], [12.38, 64, 'out2']]);
      bot3.set({ x: X(75), y: X(y), d: X(27), hs: 1, look: [4, -2], blink: blinkAt(r, 12.02, 12.14) });
      const cw = K(r, [[11.48, 100], [11.52, 110], [11.56, 120], [11.6, 132], [11.63, 137], [11.66, 140], [11.7, 144], [11.73, 147], [11.75, 148]]);
      chat.style.width = X(cw).toFixed(2) + 'px';
      put(chat, { x: X(100), y: X(y - 10) });
      let x = X(9);
      chatW.forEach((e, i) => { put(e, { x, y: X(10) - e.h / 2, o: r < chatIn[i] ? 0 : prog(r, chatIn[i], chatIn[i] + .05) }); x += e.w + spC; });
      const co = E.out2(prog(r, 11.716, 11.916));
      put(card, { x: X(102), y: X(y + 13), o: co, blur: X(3) * (1 - co) });
      const rp = r < 12.15 ? 0 : E.back(prog(r, 12.15, 12.25)), rm = E.out3(prog(r, 12.25, 12.3));
      put(reply, { x: X(lerp(326, 325, rm) - 13), y: X(lerp(194, 187, rm) - 8), s: Math.max(rp, .001), o: r < 12.15 ? 0 : 1 });
    }
  };
});
