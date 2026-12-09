// The turn (ours, not traced): "What if your agent could tap you on the shoulder?", then a small island at the top
// swells into the whole screen and opens onto Bloub.
const TURN = 1.8;
const inter = (fs, w = 600) => `${w} ${fs}px Inter`;
const HRED = '#FF3B3B', HBLUE = '#0E82FB';

// the turn: a question, then the island opens into Act A's page
function turnScene(from) {
  scene('T', from, from + TURN, 0, root => {
    root.style.background = '#000';
    const W1 = 'What if your agent could'.split(' '), W2 = 'tap you on the shoulder?'.split(' ');
    const mk = (ws, y, last) => {
      const es = ws.map((w, i) => text(root, w, `font:${inter(68, 300)};color:${last && i === ws.length - 1 ? HBLUE : '#fff'};letter-spacing:-.01em`));
      const sp = 18, tot = es.reduce((a, e) => a + e.w, 0) + sp * (es.length - 1);
      let x = 960 - tot / 2; es.forEach(e => { e.x0 = x; e.y0 = y; x += e.w + sp; });
      return es;
    };
    const L1 = mk(W1, 425, false), L2 = mk(W2, 513, true);
    const pill = el('abs', root, null, 'background:#F7F8FD;border-radius:999px');
    return r => {
      [...L1.map((e, i) => [e, .05 + i * .07]), ...L2.map((e, i) => [e, .45 + i * .07])].forEach(([e, t0]) => {
        const p = E.out3(prog(r, t0, t0 + .28));
        put(e, { x: e.x0, y: e.y0 + 40 * (1 - p), o: p, blur: 10 * (1 - p) });
      });
      // the island: a small pill at the top that swells into the whole screen
      const g = prog(r, 1.35, 1.8), gi = E.in3(g);
      const w = lerp(180, 2400, gi), h = lerp(46, 2400, gi), cy = lerp(36, 540, E.io2(g));
      show(pill, r >= 1.12);
      Object.assign(pill.style, { width: w + 'px', height: h + 'px', borderRadius: Math.min(w, h) / 2 + 'px' });
      put(pill, { x: 960 - w / 2, y: cy - h / 2 + (r < 1.35 ? 0 : 0), o: E.out2(prog(r, 1.12, 1.3)), s: r < 1.35 ? lerp(.4, 1, E.spring(prog(r, 1.12, 1.35))) : 1 });
      pill.style.transformOrigin = '50% 50%';
    };
  });
}
