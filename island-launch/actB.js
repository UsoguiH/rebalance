// Act B — "Meet Bl●ub". Rebuilt beat for beat from the second reference (top half): a wordmark typed in
// with the mascot rolling into its 'o', a dive into its eyes, words typed on black, a giant blue Bloub
// wiping to a laptop whose island takes a reply, a chat where Bloub fetches a file, and the "Bloubs" end card.
// Keys are in reference cells (400 x 240; X = x * 4.8, Y = y * 4.8 - 36).
scene('B', 11.70, 26.25, 0, root => {
  const X = v => v * 4.8, Y = v => v * 4.8 - 36;
  const font = (fs, w = 500) => `${w} ${fs.toFixed(2)}px Inter`;
  const BLUE = '#0C80FA', CHAT = '#E6E3E7', BUB = '#4278FC', ORANGE = '#FC6000', DARK = '#0C0C0C';
  const blinkAt = (r, a, b) => E.bump(prog(r, a, b));
  const svgI = (body, vb, extra = '') => `<svg viewBox="${vb}" style="width:100%;height:100%;display:block;overflow:visible" ${extra}>${body}</svg>`;

  // ============================================================ 1. the wordmark  (0 - 2.233)
  const P1 = el('fill', root, null, 'background:#FCFCFA');
  const Z1 = el('abs', P1, null, 'width:1920px;height:1080px');
  const fsW = X(104) / measure('Grok Bot', font(100, 600), -4) * 100, lsW = -.04 * fsW;
  const WORD = 'Meet Bloub', pre = i => measure(WORD.slice(0, i), font(fsW, 600), lsW);
  const x0 = X(190) - pre(10) / 2;
  const wcss = `font:${font(fsW, 600)};letter-spacing:${lsW.toFixed(2)}px;line-height:1;color:#0a0a0a`;
  const yTop = Y(122) - .591 * fsW;                       // places the x-height centre on the slot
  const mk = (s, i) => { const e = text(Z1, s, wcss); e.x = x0 + pre(i); e.style.transformOrigin = '0 100%'; return e; };
  const M = ['M', 'e', 'e', 't'].map((c, i) => mk(c, i)), Bl = mk('Bl', 5), Ub = mk('ub', 8);
  const oL = x0 + pre(7), oR = x0 + pre(8), oX = (oL + oR) / 2, oY = Y(122);
  const dSlot = .6 * fsW;
  const ball = new Bot(Z1, { body: '#000', eye: '#fff', style: 'grok' });
  const mIn = [0, .033, .133, .166];
  const xM = x0 / 4.8, xO = oX / 4.8, mapX = x => X(xM + (x - 132) * (xO - xM) / 86);
  const ballP = [[.1, [8, 167]], [.133, [58, 137]], [.166, [90, 142]], [.233, [102, 146]], [.266, [115, 155]], [.3, [115, 153]], [.366, [128, 160]], [.4, [132, 160]], [.5, [137, 163]], [.6, [140, 164]], [.666, [142, 165]], [.7, [143, 166]], [.733, [148, 168]], [.8, [153, 172]], [.833, [160, 176]], [.866, [172, 183]], [.9, [185, 190]], [.933, [220, 185]], [.966, [220, 148]], [1.033, [217, 128]], [1.066, [218, 122]]];
  const ballD = [[.1, 57], [.6, 46], [.666, 44], [.7, 42], [.733, 38], [.8, 34], [.833, 30], [.866, 24], [.9, 20], [.933, 16], [.966, 14]];

  // ============================================================ 2. words on black  (2.233 - 4.6)
  const P2 = el('fill', root, null, 'background:#000');
  const fsA = X(144) / measure('automates', font(100, 500), -1) * 100, lsA = -.01 * fsA;
  const acss = `font:${font(fsA, 500)};letter-spacing:${lsA.toFixed(2)}px;line-height:1;color:#fff`;
  const W1 = 'watches', W2 = 'your agents';
  const t1 = [2.3, 2.38, 2.43, 2.48, 2.55, 2.63, 2.72], d1 = i => 2.95 + (6 - i) * (.13 / 6), t2 = i => 3.1 + i * .042;
  const c1 = [...W1].map(c => text(P2, c, acss)), c2 = [...W2].map(c => text(P2, c, acss));
  const strAt = r => {
    let s = ''; for (let i = 0; i < 7; i++) if (r >= t1[i] && r < d1(i)) s += W1[i];
    for (let i = 0; i < W2.length; i++) if (r >= t2(i)) s += W2[i];
    return s;
  };
  const wAt = r => measure(strAt(r), font(fsA, 500), lsA);
  const cloud = new Bot(P2, { body: BLUE, eye: '#fff', style: 'grok', shape: 'cloud' });
  const cloudP = [[2.4, [0, 130]], [2.433, [15, 115]], [2.5, [18, 105]], [2.533, [25, 100]], [2.566, [25, 90]], [2.6, [30, 85]], [2.666, [35, 80]], [2.7, [35, 73]], [2.733, [38, 65]], [2.8, [40, 65]], [2.9, [40, 60]], [3.0, [40, 55]], [3.033, [40, 60]], [3.066, [45, 70]], [3.1, [72, 105]], [3.166, [140, 140]], [3.2, [220, 145]], [3.266, [273, 135]], [3.333, [290, 135]], [3.366, [300, 130]], [3.4, [310, 130]], [3.5, [330, 125]], [3.9, [345, 124]], [4.0, [370, 122]], [4.05, [420, 122]]];

  // ============================================================ 3. the laptop  (4.36 - 7.66)
  const P3 = el('fill', root, null, 'background:radial-gradient(75% 80% at 48% 8%, #ffffff 0%, #eef3f4 38%, #d7e5e8 70%, #c4d9de 100%)');
  const S = X(256), SH = S * .655, Sx = v => (v * S).toFixed(2) + 'px';
  const lap = el('abs', P3, null, `width:${S}px;height:${SH}px`);
  // desk + base (drawn first, under the lid)
  el('', lap, null, `position:absolute;left:${Sx(-.62)}px;top:${Sx(.655 + .052)};width:${Sx(2.24)};height:${Sx(.06)};border-radius:${Sx(.008)};
    background:linear-gradient(#4a73c4 0%, #2b4f9c 18%, #1c3570 60%, #14275a 100%);box-shadow:0 ${Sx(.01)} ${Sx(.03)} rgba(10,20,50,.35)`);
  for (const lx of [-.5, 1.46]) el('', lap, null, `position:absolute;left:${Sx(lx)};top:${Sx(.655 + .11)};width:${Sx(.04)};height:${Sx(.3)};background:#14204a`);
  el('', lap, null, `position:absolute;left:${Sx(-.09)};top:${Sx(.655 + .018)};width:${Sx(1.18)};height:${Sx(.036)};border-radius:${Sx(.004)} ${Sx(.004)} ${Sx(.03)} ${Sx(.03)};
    background:linear-gradient(#e9ebee 0%, #c9ccd2 35%, #9ea2aa 75%, #6c7078 100%)`);
  el('', lap, null, `position:absolute;left:${Sx(.43)};top:${Sx(.655 + .018)};width:${Sx(.14)};height:${Sx(.008)};border-radius:0 0 ${Sx(.01)} ${Sx(.01)};background:#a7abb3`);
  el('', lap, null, `position:absolute;left:${Sx(-.016)};top:${Sx(-.016)};width:${Sx(1.032)};height:${Sx(.655 + .034)};border-radius:${Sx(.03)} ${Sx(.03)} ${Sx(.004)} ${Sx(.004)};background:#0d0e10;box-shadow:inset 0 0 0 ${Sx(.002)} #3a3c42`);
  const scrn = el('', lap, svgI(`
    <defs><linearGradient id="bw0" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f4f6"/><stop offset=".55" stop-color="#bfe0e6"/><stop offset="1" stop-color="#8cc7d2"/></linearGradient>
    <linearGradient id="bw1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f2c8f"/><stop offset="1" stop-color="#3a35a8"/></linearGradient>
    <linearGradient id="bw2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#cfe9ee"/><stop offset="1" stop-color="#5fb3c4"/></linearGradient></defs>
    <rect width="1000" height="655" fill="url(#bw0)"/>
    <path d="M820 0 L1000 0 L1000 655 L880 655 C 900 420 860 200 820 0 Z" fill="url(#bw1)"/>
    <path d="M740 0 L790 0 C 840 210 860 430 840 655 L 800 655 C 820 430 800 220 740 0 Z" fill="url(#bw2)"/>
    <path d="M0 655 L0 470 C 140 380 300 330 420 330 C 520 330 560 420 600 470 L 470 655 Z" fill="url(#bw1)"/>
    <path d="M300 0 L370 0 C 420 160 520 330 600 470 L 560 520 C 470 380 380 200 300 0 Z" fill="url(#bw2)" opacity=".9"/>
    <path d="M430 655 C 560 520 690 330 760 0 L 800 0 C 740 330 610 540 500 655 Z" fill="#ffffff" opacity=".55"/>`, '0 0 1000 655', 'preserveAspectRatio="none"'),
    `position:absolute;left:0;top:0;width:${S}px;height:${SH}px;overflow:hidden;border-radius:${Sx(.012)} ${Sx(.012)} 0 0`);
  // island → notification card
  const card = el('', scrn, null, `position:absolute;left:0;top:0;background:#000;overflow:hidden;box-shadow:0 ${Sx(.006)} ${Sx(.02)} rgba(0,0,0,.25)`);
  const cin = el('', card, null, `position:absolute;left:0;top:0;width:${Sx(.52)};height:${Sx(.147)}`);
  const ctit = text(cin, 'Claude Code · needs you', `font:${font(S * .021, 600)};color:#fff;letter-spacing:-.01em`);
  const ctim = text(cin, '10:08 AM', `font:${font(S * .016, 500)};color:#8e8e93`);
  const inp = el('', cin, null, `position:absolute;left:${Sx(.03)};top:${Sx(.07)};width:${Sx(.37)};height:${Sx(.046)};border-radius:${Sx(.023)};background:#2c2c2e`);
  const ph = text(inp, 'Reply…', `font:${font(S * .017, 500)};color:#7c7c82`);
  const typed = text(inp, '', `font:${font(S * .017, 500)};color:#fff`);
  const REPLY = 'Yes, run the tests';
  const send = el('', cin, svgI('<path d="M7 15 L15 11 L7 7 L8.6 11 Z" fill="#fff"/>', '0 0 22 22'), `position:absolute;left:${Sx(.415)};top:${Sx(.07)};width:${Sx(.046)};height:${Sx(.046)};border-radius:50%;background:#0A84FF;transform-origin:50% 50%`);
  el('', cin, svgI('<circle cx="11" cy="11" r="4.6" fill="none" stroke="#c7c7cc" stroke-width="2.2" stroke-dasharray="2.4 1.6"/><circle cx="11" cy="11" r="1.6" fill="#c7c7cc"/>', '0 0 22 22'), `position:absolute;left:${Sx(.466)};top:${Sx(.07)};width:${Sx(.046)};height:${Sx(.046)};border-radius:50%;background:#3a3a3c`);
  const wb = new Bot(lap, { body: '#fff', eye: '#000', style: 'grok' });
  const wbK = [[5.33, [1.05, .30, .12]], [5.4, [.83, .22, .11]], [5.5, [.49, .21, .075]], [5.6, [.37, .21, .066]], [5.7, [.29, .21, .058]], [5.8, [.276, .21, .054]], [5.9, [.27, .21, .052]], [6.1, [.28, .21, .052]], [6.2, [.30, .21, .052]], [6.3, [.33, .215, .052]], [6.4, [.47, .24, .052]], [6.5, [.67, .25, .052]], [6.6, [.73, .28, .052]], [6.7, [.76, .30, .052]], [6.8, [.78, .31, .052]], [6.9, [.79, .32, .052]], [7.0, [.79, .32, .052]], [7.1, [.70, .22, .054]], [7.2, [.67, .18, .056]], [7.3, [.66, .17, .056]], [7.4, [.68, .15, .06]], [7.5, [.74, .11, .09]], [7.6, [.87, .09, .09]], [7.7, [1.0, .07, .09]]];

  // the giant blue Bloub that wipes black to the laptop
  const giant = new Bot(root, { body: BLUE, eye: '#fff', style: 'grok', shape: 'cloud' });

  // ============================================================ 4. the chat  (7.66 - 11.3)
  const P4 = el('fill', root, null, `background:${CHAT}`);
  const world = el('abs', P4, null, 'width:0;height:0');
  const C = v => X(v) + 'px';
  const avatar = el('', world, svgI('<circle cx="17" cy="17" r="17" fill="#d9dbe3"/><circle cx="17" cy="13.5" r="6" fill="#8a8fa0"/><path d="M5.5 29 a 11.5 9.5 0 0 1 23 0" fill="#8a8fa0"/>', '0 0 34 34'),
    `position:absolute;left:${C(-15.5)};top:${C(-15.5)};width:${C(31)};height:${C(31)};border-radius:50%;overflow:hidden;box-shadow:0 0 0 ${C(1.1)} ${BUB}`);
  const fsC = X(9.4);
  const bub = el('', world, null, `position:absolute;left:${C(27)};top:${C(-13)};width:${C(132)};height:${C(26)}`);
  el('', bub, null, `position:absolute;inset:0;border-radius:${C(13)};background:${BUB}`);
  el('', bub, svgI(`<path d="M10 0 C 8 6 5 10 0 12 C 8 12 13 9 16 4 Z" fill="${BUB}"/>`, '0 0 16 12'), `position:absolute;left:${C(-3)};top:${C(17)};width:${C(12)};height:${C(9)}`);
  const ASK = 'Hey, did the tests pass?';
  const bubT = text(bub, '', `font:${font(fsC, 500)};color:#fff;letter-spacing:-.005em`);
  const orange = new Bot(world, { body: ORANGE, eye: '#fff', style: 'grok', shape: 'drop' });
  const blk = new Bot(P4, { body: '#000', eye: '#fff', style: 'grok' });
  const doc = el('', P4, svgI(`<path d="M3 1.5 h10 l5 5 v13 a1.5 1.5 0 0 1 -1.5 1.5 h-13.5 a1.5 1.5 0 0 1 -1.5 -1.5 v-16.5 a1.5 1.5 0 0 1 1.5 -1.5 z" fill="#fff" stroke="${BUB}" stroke-width="1.8"/><path d="M13 1.5 v5 h5" fill="none" stroke="${BUB}" stroke-width="1.8"/><path d="M5.5 10.5 h8 M5.5 14 h8 M5.5 17.5 h5" stroke="${BUB}" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 20 23'),
    `position:absolute;left:0;top:0;width:${C(13)};height:${C(15)};transform-origin:50% 50%`);
  const file = el('', P4, `<div style="position:absolute;left:${C(4)};top:${C(3.5)};width:${C(8)};height:${C(9.5)}">${svgI(`<path d="M2 1 h7 l4 4 v11 h-11 z" fill="#eef2ff" stroke="${BUB}" stroke-width="1.4"/><path d="M9 1 v4 h4" fill="none" stroke="${BUB}" stroke-width="1.4"/>`, '0 0 15 17')}</div>
    <div style="position:absolute;left:${C(15)};top:${C(3)};font:${font(X(4.6), 600)};color:#16181f;white-space:pre">test-results.txt</div>
    <div style="position:absolute;left:${C(15)};top:${C(9)};font:${font(X(3.6), 500)};color:#30a14e;white-space:pre">✓ 48 passed · 0 failed</div>`,
    `position:absolute;left:0;top:0;width:${C(58)};height:${C(16)};border-radius:${C(3.5)};background:#fff;box-shadow:0 ${C(.5)} ${C(2)} rgba(30,30,60,.12);transform-origin:50% 50%`);
  const darken = el('fill', P4, null, `background:${DARK}`);
  const blkP = [[8.7, [345, 227]], [8.8, [250, 207]], [8.9, [250, 176]], [9.0, [258, 160]], [9.1, [265, 150]], [9.2, [270, 165]], [9.3, [273, 183]], [9.4, [276, 186]], [9.5, [278, 191]], [9.6, [281, 194]], [9.7, [285, 197]], [9.8, [291, 195]], [9.9, [305, 186]], [10.0, [310, 182]], [10.1, [317, 181]], [10.2, [322, 181]], [10.3, [326, 183]], [10.4, [338, 187]], [10.5, [348, 193]], [10.6, [364, 204]], [10.7, [392, 222]], [10.8, [430, 245]]];
  const avK = [[7.66, [70, 66]], [7.7, [70, 72]], [7.8, [70, 83]], [8.0, [71, 90]], [8.2, [71, 94]], [8.4, [71, 97]], [8.6, [69, 99]], [8.7, [63, 101]], [8.8, [49, 106]], [9.0, [46, 109]], [9.5, [47, 113]], [10.0, [87, 119]], [10.5, [91, 111]], [10.9, [76, 107]], [11.2, [73, 109]], [11.5, [72, 109]]];
  const zK = [[8.4, 1.0], [9.0, 1.12], [10.0, 1.13], [10.5, 1.19], [11.0, 1.4], [11.5, 1.5]];

  // ============================================================ 5. "Bloubs"  (11.3 - 14.55)
  const P5 = el('fill', root, null, `background:${DARK}`);
  const fsE = X(372) / measure('Bloubs', font(100, 700), -4) * 100;
  const end = el('abs', P5, null, 'width:0;height:0');
  const endT = text(end, 'Bloubs', `font:${font(fsE, 700)};letter-spacing:-.04em;line-height:1;color:#fff`);
  const ePre = i => measure('Bloubs'.slice(0, i), font(fsE, 700), -.04 * fsE);
  const eX = i => ePre(i) - endT.w / 2;        // letter edges relative to the word's centre
  const heart = new Bot(end, { body: '#ff2b3a', eye: '#fff', style: 'grok', shape: 'heart' });
  const eBlue = new Bot(end, { body: BLUE, eye: '#fff', style: 'grok', shape: 'cloud' });
  const eOr = new Bot(end, { body: ORANGE, eye: '#fff', style: 'grok', shape: 'drop' });
  const eBlk = new Bot(end, { body: '#000', eye: '#fff', style: 'grok' });
  const eBlkRim = new Bot(end, { body: '#fff', eye: '#000', style: 'grok' });

  return r => {
    show(P1, r < 2.233); show(P2, r >= 2.233 && r < 4.6); show(P3, r >= 4.36 && r < 7.66); show(P4, r >= 7.66 && r < 11.62); show(P5, r >= 11.45);

    // ---------------------------------------------------- 1
    if (r < 2.233) {
      const track = X(K(r, [[0, 26], [.2, 18], [.233, 10], [.266, 0]]));
      const gap = X(8) * prog(r, 1.866, 1.9);
      M.forEach((e, i) => put(e, { x: e.x + i * track - gap, y: yTop, o: r < mIn[i] ? 0 : E.out2(prog(r, mIn[i], mIn[i] + .07)) }));
      put(Bl, { x: Bl.x - gap, y: yTop, o: E.io2(prog(r, .466, .6)) });
      // "ub" appears hanging above-right, then drops into place
      const drop = E.in2(prog(r, 1.35, 1.4)), bounce = K(r, [[1.4, 0], [1.43, 1], [1.5, 0]]);
      put(Ub, { x: Ub.x + gap + X(5) * (1 - drop), y: yTop - X(13) * (1 - drop) + X(.8) * bounce, r: 15 * (1 - drop), o: r < 1.033 ? 0 : prog(r, 1.033, 1.07) });
      // the ball
      let bx, by, d = dSlot / X(14);
      if (r < 1.066) { const [x, y] = KS(Math.max(r, .1), ballP); bx = mapX(x); by = Y(y); d *= KS(Math.max(r, .1), ballD); }
      else { bx = oX; by = oY; d *= 14; }
      const sq = K(r, [[1.03, 0], [1.066, 1], [1.13, 0]]);
      const look = K(r, [[.1, [6, 0]], [.6, [3, 2]], [.7, [-4, 8]], [.9, [-4, 8]], [.95, [5, -6]], [1.066, [0, 0]], [1.3, [0, 0]], [1.34, [8, -8]], [1.45, [6, -3]], [1.6, [0, 0]]]);
      ball.set({ x: bx, y: by, d: X(d), sx: 1 + .14 * sq, sy: 1 - .14 * sq, look, blink: Math.max(blinkAt(r, 1.62, 1.74), r > 2.133 ? prog(r, 2.133, 2.233) / .5 : 0), o: r < .1 ? 0 : 1 });
      // dive into the eyes
      const z = r < 1.833 ? 1 : K(r, [[1.833, 1], [1.866, 1.08], [1.9, 1.2], [1.933, 2], [1.966, 4.7], [2.033, 8.5], [2.066, 13], [2.1, 26], [2.133, 30]]);
      const c = E.io2(prog(r, 1.9, 2.1)), cx = lerp(oX, 960, c), cy = lerp(oY, 540, c);
      Z1.style.transform = z === 1 ? '' : `translate(${cx.toFixed(2)}px,${cy.toFixed(2)}px) scale(${z.toFixed(4)}) translate(${(-oX).toFixed(2)}px,${(-oY).toFixed(2)}px)`;
    }

    // ---------------------------------------------------- 2
    if (r >= 2.233 && r < 4.6) {
      let w = 0; for (let k = 0; k < 6; k++) w += wAt(r - k * .03); w /= 6;
      let x = X(195) - w / 2;
      const y = Y(121) - .5 * fsA;
      c1.forEach((e, i) => {
        const on = r >= t1[i] && r < d1(i);
        put(e, { x, y, o: on ? .3 + .7 * E.out2(prog(r, t1[i], t1[i] + .07)) : 0 });
        if (on) x += measure(W1[i], font(fsA, 500), lsA);
      });
      c2.forEach((e, i) => {
        const on = r >= t2(i), wh = E.io2(prog(r, t2(i) + .04, t2(i) + .26));
        put(e, { x, y, o: on ? .45 + .55 * E.out2(prog(r, t2(i), t2(i) + .06)) : 0 });
        if (on) {
          e.style.color = `rgb(${Math.round(lerp(12, 255, wh))},${Math.round(lerp(128, 255, wh))},${Math.round(lerp(250, 255, wh))})`;
          e.style.textShadow = wh < .98 ? `0 0 ${X(3.5)}px rgba(12,128,250,${(.9 * (1 - wh)).toFixed(2)})` : 'none';
          x += measure(W2[i], font(fsA, 500), lsA);
        }
      });
      if (r >= 2.4 && r < 4.05) {
        const [cx, cy] = KS(r, cloudP), d = K(r, [[2.4, 60], [3.3, 56], [3.4, 42], [3.5, 38]]);
        const a = KS(r - .01, cloudP), b = KS(r + .01, cloudP), vx = (b[0] - a[0]) / .02, vy = (b[1] - a[1]) / .02;
        const k = clamp(Math.hypot(vx, vy) / 2600, 0, .22);
        cloud.set({ x: X(cx), y: Y(cy), d: X(d), sx: 1 + k, sy: 1 / (1 + k), dir: Math.atan2(vy, vx) * 180 / Math.PI, look: [clamp(vx / 60, -7, 9), clamp(vy / 80, -6, 6)], blink: blinkAt(r, 2.82, 2.92) });
      } else cloud.set({ x: 0, y: 0, d: 10, o: 0 });
    }

    // ---------------------------------------------------- wipe + 3
    const wipe = r >= 4.3 && r < 4.62;
    if (wipe) {
      const gx = K(r, [[4.33, 760], [4.36, 640], [4.4, 237], [4.433, 110], [4.466, -60], [4.5, -150], [4.533, -240], [4.57, -330], [4.62, -420]]);
      giant.set({ x: X(gx), y: Y(170), d: X(600), look: [-6, 0], sx: 1.04, sy: .97 });
      P3.style.clipPath = `inset(0 0 0 ${clamp(X(gx), 0, 1920).toFixed(1)}px)`;
    } else { giant.set({ x: 0, y: 0, d: 10, o: 0 }); P3.style.clipPath = 'none'; }

    if (r >= 4.36 && r < 7.66) {
      const cut = r >= 5.55;
      const sw = cut ? K(r, [[5.55, 335], [5.7, 346], [5.9, 354], [6.2, 360], [6.7, 371], [7.2, 381], [7.5, 390], [7.65, 395]]) : K(r, [[4.5, 188], [4.566, 195], [5.0, 244, 'out2'], [5.4, 253], [5.5, 256]]);
      const st = cut ? 45 : K(r, [[4.5, 75], [5.0, 52, 'out2'], [5.4, 46], [5.5, 44]]);
      const k = sw / 256;
      put(lap, { x: X(195) - S * k / 2, y: Y(st), s: k });
      // the island drops into a card, takes the reply, folds back up
      const open = E.spring(prog(r, 4.85, 5.12)), close = E.io3(prog(r, 7.42, 7.6)), p = open * (1 - close);
      const cw = lerp(.1, .52, p), ch = lerp(.026, .147, p);
      card.style.width = Sx(cw); card.style.height = Sx(ch); card.style.left = Sx(.5 - cw / 2); card.style.top = Sx(.012);
      card.style.borderRadius = Sx(lerp(.013, .032, clamp(p)));
      cin.style.opacity = (prog(p, .55, .95)).toFixed(3);
      cin.style.transform = `translate(${Sx(cw / 2 - .26)},0)`;
      put(ctit, { x: S * .03, y: S * .022 }); put(ctim, { x: S * .49 - ctim.w, y: S * .025 });
      const n = r < 6.0 ? 0 : Math.min(REPLY.length, Math.floor((r - 6.0) / (.45 / REPLY.length)) + 1);
      const cleared = prog(r, 7.3, 7.38);
      typed.textContent = REPLY.slice(0, n);
      put(typed, { x: S * .016, y: (S * .046 - typed.h) / 2, o: 1 - cleared });
      put(ph, { x: S * .016, y: (S * .046 - ph.h) / 2, o: n > 0 && cleared < 1 ? 0 : 1 });
      const press = K(r, [[7.28, 0], [7.32, 1], [7.4, 0]]);
      put(send, { x: 0, y: 0, s: 1 - .16 * press });
      // white Bloub, the cursor that types and sends
      if (r >= 5.33) {
        const [fx, fy, fd] = KS(Math.min(r, 7.7), wbK);
        const hop = r > 6.0 && r < 6.45 ? Math.abs(Math.sin((r - 6.0) * Math.PI * 9)) * .006 : 0;
        const look = K(r, [[5.33, [-8, 2]], [5.6, [-8, 2]], [5.9, [0, -6]], [6.0, [4, -7]], [6.45, [4, -7]], [6.55, [7, 3]], [7.0, [-6, -8]], [7.25, [-2, -9]], [7.4, [6, -5]]]);
        wb.set({ x: fx * S, y: (fy - hop) * S, d: fd * S, look, blink: blinkAt(r, 6.62, 6.74), o: 1 });
      } else wb.set({ x: 0, y: 0, d: 10, o: 0 });
    }

    // ---------------------------------------------------- 4
    if (r >= 7.66 && r < 11.62) {
      const z = K(r, zK, 'io2'), [ax, ay] = KS(r, avK);
      world.style.transform = `translate(${X(ax).toFixed(2)}px,${Y(ay).toFixed(2)}px) scale(${z.toFixed(4)})`;
      const bo = E.out2(prog(r, 7.8, 8.1));
      bub.style.opacity = bo.toFixed(3); bub.style.filter = bo < .98 ? `blur(${(X(2.5) * (1 - bo)).toFixed(1)}px)` : 'none';
      const n = r < 8.1 ? 0 : Math.min(ASK.length, Math.ceil((r - 8.1) / .35 * ASK.length));
      bubT.textContent = ASK.slice(0, n);
      put(bubT, { x: X(10), y: X(13) - bubT.h / 2 });
      // the orange one idles top-left
      if (r >= 8.2 && r < 10.65) {
        const pop = E.back(prog(r, 8.2, 8.32)), out = E.in2(prog(r, 10.5, 10.65));
        orange.set({ x: X(2), y: X(-72 + 2 * Math.sin(r * 5)), d: X(20), s: Math.max(.001, pop * (1 - out)), look: K(r, [[8.3, [6, 4]], [9.2, [6, 4]], [9.4, [9, 8]], [10.3, [9, 8]]]), blink: blinkAt(r, 9.7, 9.82) });
      } else orange.set({ x: 0, y: 0, d: 10, o: 0 });
      // the black one fetches the file
      const zs = z / 1.12;
      if (r >= 8.7 && r < 10.8) {
        const [bx, by] = KS(r, blkP), a = KS(r - .01, blkP), b = KS(r + .01, blkP);
        const vx = (b[0] - a[0]) / .02, vy = (b[1] - a[1]) / .02, kk = clamp(Math.hypot(vx, vy) / 3000, 0, .2);
        blk.set({ x: X(bx), y: Y(by), d: X(33) * zs, sx: 1 + kk, sy: 1 / (1 + kk), dir: Math.atan2(vy, vx) * 180 / Math.PI, look: [clamp(vx / 50, -8, 8), clamp(vy / 60, -8, 6) - 3], blink: blinkAt(r, 9.85, 9.97) });
        const fly = E.io2(prog(r, 10.25, 10.55));
        const hx = lerp(bx - 6, 257, fly), hy = lerp(by - 41 * zs, 171, fly);
        put(doc, { x: X(hx) - X(6.5), y: Y(hy) - X(7.5), s: zs * (1 - .5 * fly), r: K(r, [[9.0, -8], [9.4, 6], [9.8, -6], [10.2, 4], [10.5, 0]]), o: r < 8.75 ? prog(r, 8.7, 8.75) : 1 - prog(r, 10.45, 10.55) });
      } else { blk.set({ x: 0, y: 0, d: 10, o: 0 }); doc.style.opacity = 0; }
      const fo = E.back(prog(r, 10.45, 10.8));
      const [fx, fy] = K(r, [[10.3, [257, 171]], [11.0, [258, 169]]]);
      put(file, { x: X(fx) - X(29), y: Y(fy) - X(8), s: Math.max(.001, fo * zs), o: r < 10.45 ? 0 : 1 });
      // then it all blurs and darkens
      const dk = E.io2(prog(r, 11.3, 11.6));
      P4.style.filter = dk > .01 ? `blur(${(X(5) * dk).toFixed(1)}px)` : 'none';
      darken.style.opacity = dk.toFixed(3);
    }

    // ---------------------------------------------------- 5
    if (r >= 11.45) {
      const zi = E.out3(prog(r, 11.5, 12.1)), zs = lerp(1.6, 1, zi) * lerp(1, .88, E.io2(prog(r, 12.1, 14.5)));
      end.style.transform = `translate(${X(200).toFixed(1)}px,${Y(121).toFixed(1)}px) scale(${zs.toFixed(4)})`;
      put(endT, { x: -endT.w / 2, y: -fsE * .5, o: prog(r, 11.45, 11.7), blur: X(4.2) * (1 - zi) });
      const live = r >= 12.0, fade = 1 - prog(r, 14.3, 14.55);
      P5.style.opacity = fade.toFixed(3);
      // a heart in the 'o'
      const oc = (eX(2) + eX(3)) / 2, oy = fsE * .14, hp = E.back(prog(r, 12.15, 12.35));
      heart.set({ x: oc, y: oy, d: fsE * .34, s: Math.max(.001, hp), look: K(r, [[12.3, [0, 0]], [12.8, [-8, -2]], [13.4, [6, -4]], [14.0, [0, 4]]]), blink: blinkAt(r, 13.1, 13.22), o: live ? 1 : 0 });
      // blue crawls along the baseline from the left
      const bp = KS(clamp(r, 12.2, 13.9), [[12.2, [-.62, .62]], [12.6, [-.48, .44]], [13.0, [-.30, .46]], [13.4, [-.08, .45]], [13.9, [-.16, .46]]]);
      eBlue.set({ x: bp[0] * endT.w, y: bp[1] * fsE, d: fsE * .3, look: [8, -2], sx: 1 + .06 * Math.sin(r * 22), sy: 1 - .06 * Math.sin(r * 22), o: r >= 12.2 ? 1 : 0 });
      // orange hops along the bottom right
      const op = KS(clamp(r, 12.4, 13.9), [[12.4, [.6, .62]], [12.8, [.44, .5]], [13.2, [.3, .62]], [13.6, [.36, .52]], [13.9, [.32, .55]]]);
      eOr.set({ x: op[0] * endT.w, y: op[1] * fsE, d: fsE * .3, look: [-8, 0], o: r >= 12.4 ? 1 : 0 });
      // black peeks over the top (with a light rim so it reads on the dark)
      const kp = KS(clamp(r, 12.9, 13.9), [[12.9, [.22, -.36]], [13.3, [.24, -.52]], [13.9, [.26, -.5]]]);
      const kv = r >= 12.9 ? E.out2(prog(r, 12.9, 13.1)) : 0;
      eBlkRim.set({ x: kp[0] * endT.w, y: kp[1] * fsE, d: fsE * .19, o: kv ? 1 : 0 });
      eBlk.set({ x: kp[0] * endT.w, y: kp[1] * fsE, d: fsE * .175, look: [-4, 6], o: kv ? 1 : 0 });
    }
  };
});
