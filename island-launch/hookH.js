// The hook and the turn: ours, not traced. Each sets up the payoff that Act A delivers.
//   H (0 - 5.6)  a timer racing on black: "AGENT IDLE 00:47:12". Your agent stopped and you didn't notice.
//                The camera pulls back: the timer belongs to a tiny terminal ("Allow edit to src/app.ts?")
//                that the rest of the day slams on top of, notifications included. "It was waiting for one click."
//   T (1.8 s)    "What if your agent could tap you on the shoulder?" Then the island opens into Act A.
const HOOK = 5.6, TURN = 1.8;
const mono = (fs, w = 500) => `${w} ${fs}px JBM`;
const inter = (fs, w = 600) => `${w} ${fs}px Inter`;
const HRED = '#FF3B3B', HBLUE = '#0E82FB';

scene('H', 0, HOOK, 0, root => {
  root.style.background = '#000';
  // ------------------------------------------------ the desktop the camera pulls back to
  const desk = el('fill', root, null, 'background:radial-gradient(120% 90% at 50% 40%, #23262e 0%, #121318 60%, #08080a 100%)');
  const cam = el('abs', desk, null, 'width:1920px;height:1080px;transform-origin:960px 560px');
  // the terminal: where the agent is waiting
  const TX = 610, TY = 380, TW = 700, TH = 360;
  const term = el('abs', cam, null, `width:${TW}px;height:${TH}px;background:#0c0d10;border-radius:14px;overflow:hidden;
    box-shadow:0 30px 80px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.08)`);
  put(term, { x: TX, y: TY });
  el('abs', term, `<div style="display:flex;gap:9px;padding:15px 18px">${['#ff5f57', '#febc2e', '#28c840'].map(c => `<i style="width:13px;height:13px;border-radius:50%;background:${c};display:block"></i>`).join('')}</div>`,
    `width:${TW}px;height:44px;background:#17181d;border-bottom:1px solid #24252b`);
  const ttl = text(term, 'agent — zsh', `font:${mono(17, 500)};color:#6c6f78`); put(ttl, { x: TW / 2 - ttl.w / 2, y: 12 });
  const LINES = [
    ['$ claude', '#c9ccd3'],
    ['✻ Refactoring auth module…', '#8a8f9a'],
    ['  ✓ 3 of 4 steps done', '#4ec27a'],
    ['', ''],
    ['? Allow edit to src/app.ts', '#ffffff'],
    ['  ❯ Yes     No', HBLUE]];
  const tl = LINES.map(([s, c], i) => { const e = text(term, s, `font:${mono(24, 500)};color:${c}`); put(e, { x: 30, y: 70 + i * 42 }); return e; });
  const cursor = el('abs', term, null, `width:13px;height:28px;background:#ffffff`);
  put(cursor, { x: 30 + 14.4 * 13, y: 70 + 5 * 42 + 2 });
  const halo = el('abs', term, null, `width:${TW - 30}px;height:88px;border-radius:10px;background:rgba(255,59,59,.0);box-shadow:inset 0 0 0 2px ${HRED}`);
  put(halo, { x: 15, y: 70 + 4 * 42 - 8 });

  // the rest of the day, slamming in on top
  const win = (x, y, w, h, rot, t0, title, body) => {
    const e = el('abs', cam, `<div style="height:40px;background:#f1f2f5;border-bottom:1px solid #e2e4e9;display:flex;align-items:center;gap:8px;padding:0 14px;font:600 15px Inter;color:#555a66">
      ${['#ff5f57', '#febc2e', '#28c840'].map(c => `<i style="width:11px;height:11px;border-radius:50%;background:${c};display:block"></i>`).join('')}<span style="margin-left:10px">${title}</span></div>${body}`,
      `width:${w}px;height:${h}px;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.45), 0 0 0 1px rgba(0,0,0,.06);transform-origin:50% 50%`);
    return { e, x, y, w, h, rot, t0 };
  };
  const bars = (n, w0 = 80) => Array.from({ length: n }, (_, i) => `<div style="height:14px;margin:16px 22px 0;border-radius:7px;background:#e7e9ee;width:${w0 - hash(i, n) * 40}%"></div>`).join('');
  const rows = n => Array.from({ length: n }, (_, i) => `<div style="display:flex;align-items:center;gap:14px;padding:12px 20px;border-bottom:1px solid #f0f1f4">
    <i style="width:34px;height:34px;border-radius:50%;background:hsl(${(i * 67) % 360} 60% 72%);display:block;flex:none"></i>
    <div style="flex:1"><div style="height:11px;width:${40 + hash(i, 3) * 30}%;background:#d9dce3;border-radius:6px"></div><div style="height:9px;margin-top:8px;width:${60 + hash(i, 4) * 30}%;background:#eceef2;border-radius:5px"></div></div></div>`).join('');
  const cal = `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:16px">${Array.from({ length: 20 }, (_, i) =>
    `<div style="height:44px;border-radius:6px;background:${hash(i, 8) > .55 ? `hsl(${210 + hash(i, 2) * 120} 70% 86%)` : '#f3f4f7'}"></div>`).join('')}</div>`;
  const tiles = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px;background:#1b1c21;height:calc(100% - 40px)">${Array.from({ length: 4 }, (_, i) =>
    `<div style="border-radius:8px;background:linear-gradient(160deg, hsl(${200 + i * 40} 25% 32%), hsl(${200 + i * 40} 25% 18%));position:relative"><i style="position:absolute;left:50%;top:45%;width:46px;height:46px;margin:-23px;border-radius:50%;background:hsl(${20 + i * 60} 55% 70%);display:block"></i></div>`).join('')}</div>`;
  const WINS = [
    win(180, 150, 760, 520, -2.5, 2.95, 'Mail — 23 unread', rows(9)),
    win(1020, 120, 720, 470, 2, 3.07, 'Calendar', cal),
    win(420, 470, 640, 430, 1.5, 3.19, 'Docs — Q3 plan', bars(12)),
    win(980, 470, 700, 470, -1.8, 3.31, 'Meeting — 4 people', tiles),
    win(650, 300, 620, 420, 3, 3.43, 'Chat — #general', rows(7)),
    win(260, 610, 560, 360, -3.2, 3.55, 'Browser', bars(9, 90))];
  // notifications stacking on the right: the one that matters gets buried
  const toast = (title, msg, dot, t0, i) => {
    const e = el('abs', root, `<div style="display:flex;gap:14px;align-items:center"><i style="width:40px;height:40px;border-radius:10px;background:${dot};display:block;flex:none"></i>
      <div><div style="font:700 18px Inter;color:#fff">${title}</div><div style="font:500 16px Inter;color:#aab0bb;margin-top:4px">${msg}</div></div></div>`,
      `width:420px;padding:16px 18px;border-radius:16px;background:rgba(38,40,48,.92);box-shadow:0 14px 40px rgba(0,0,0,.5)`);
    return { e, t0, i };
  };
  const TOASTS = [
    toast('Agent', 'Waiting for your approval', HRED, 3.0, 0),
    toast('Mail', '12 new messages', '#3b82f6', 3.25, 1),
    toast('Calendar', 'Standup in 2 min', '#f59e0b', 3.45, 2),
    toast('Chat', '@you can you look at this?', '#22c55e', 3.62, 3)];

  // ------------------------------------------------ the hook on black
  const label = text(root, '● AGENT IDLE', `font:${mono(34, 700)};color:${HRED};letter-spacing:.14em`);
  const timer = text(root, '00:47:12', `font:${mono(250, 500)};color:#fff;line-height:1;transform-origin:0 0`);
  const l1 = text(root, 'Your agent stopped.', `font:${inter(76, 600)};color:#fff;letter-spacing:-.02em`);
  const l2 = text(root, 'You didn’t notice.', `font:${inter(76, 600)};color:${HRED};letter-spacing:-.02em`);
  const small = text(cam, 'IDLE 00:47:12', `font:${mono(17, 700)};color:${HRED}`);
  put(small, { x: TX + TW - small.w - 18, y: TY + 12 });
  const dim = el('fill', root, null, 'background:#000');
  const end1 = text(root, 'It was waiting for', `font:${inter(96, 700)};color:#fff;letter-spacing:-.03em`);
  const end2 = text(root, 'one click.', `font:${inter(96, 700)};color:#fff;letter-spacing:-.03em`);
  const und = el('abs', root, null, `height:12px;border-radius:6px;background:${HRED};transform-origin:0 50%`);
  root.appendChild(dim); [end1, end2, und].forEach(e => root.appendChild(e));

  const fmt = s => { s = Math.floor(s); return [s / 3600, (s / 60) % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':'); };
  const typed = (e, s, t0, r, cps = 38) => { const n = clamp(Math.floor((r - t0) * cps), 0, s.length); e.textContent = s.slice(0, n); e.style.opacity = n ? 1 : 0; };

  return r => {
    // the timer races up to 47 minutes, then keeps ticking
    const secs = r < 1.3 ? 2832 * E.out4(prog(r, .12, 1.3)) : 2832 + (r - 1.3) * 3;
    const ts = fmt(secs);
    timer.textContent = ts; small.textContent = 'IDLE ' + ts;
    // pull-back: the big timer flies into the terminal's title bar
    const pb = E.io3(prog(r, 2.45, 3.05));
    const tx0 = 960 - timer.w / 2, ty0 = 430, s1 = 17 / 250, tx1 = TX + TW - small.w - 18 + 5 * 10.2 * 1.0, ty1 = TY + 12;
    const camS = lerp(2.4, 1, E.out3(prog(r, 2.45, 3.2)));
    // where the small timer sits on screen with the camera scale applied around (960,560)
    const scr = (x, y) => [960 + (x - 960) * camS, 560 + (y - 560) * camS];
    const [sx1, sy1] = scr(tx1, ty1);
    const sNow = lerp(1, s1 * camS, pb);
    put(timer, { x: lerp(tx0, sx1, pb), y: lerp(ty0 + Math.sin(r * 40) * (r < 1.3 ? 2 : 0), sy1, pb), s: sNow, o: r < 3.05 ? Math.min(1, prog(r, .02, .12)) : 0 });
    timer.style.color = pb > .6 ? HRED : '#fff';
    const blink = Math.floor(r * 3) % 2 === 0;
    put(label, { x: 960 - label.w / 2, y: 330 - 30 * pb, o: prog(r, .05, .15) * (1 - prog(r, 2.4, 2.6)) * (blink || r > 1.3 ? 1 : .35) });
    typed(l1, 'Your agent stopped.', 1.25, r); typed(l2, 'You didn’t notice.', 1.85, r);
    const lo = 1 - prog(r, 2.35, 2.55);
    put(l1, { x: 960 - l1.w / 2, y: 690, o: +l1.style.opacity * lo }); put(l2, { x: 960 - l2.w / 2, y: 790, o: +l2.style.opacity * lo });
    // desktop
    show(desk, r >= 2.45);
    desk.style.opacity = prog(r, 2.45, 2.75);
    cam.style.transform = `scale(${camS.toFixed(4)})`;
    show(small, r >= 3.05);
    cursor.style.opacity = Math.floor(r * 2.6) % 2 ? 0 : 1;
    halo.style.opacity = (r > 3.1 ? .5 + .5 * Math.sin(r * 14) : 0).toFixed(3);
    WINS.forEach((w, i) => {
      const p = prog(r, w.t0, w.t0 + .32), sp = E.spring(p);
      show(w.e, r >= w.t0);
      const sc = lerp(1.35, 1, sp), dy = lerp(-60, 0, sp);
      w.e.style.transform = `translate(${w.x}px,${(w.y + dy).toFixed(1)}px) rotate(${(w.rot * sp).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      w.e.style.opacity = Math.min(1, p * 4).toFixed(3);
    });
    // each new window knocks the camera a little
    let shake = 0; WINS.forEach((w, i) => { const q = r - w.t0 - .05; if (q > 0 && q < .2) shake += (1 - q / .2) * 7 * Math.sin(q * 90 + i); });
    cam.style.transform = `translate(${shake.toFixed(2)}px,${(shake * .6).toFixed(2)}px) scale(${camS.toFixed(4)})`;
    TOASTS.forEach(T => {
      const p = E.out3(prog(r, T.t0, T.t0 + .3));
      // newer toasts push the older ones down
      const above = TOASTS.filter(o => o.t0 > T.t0).reduce((a, o) => a + E.out3(prog(r, o.t0, o.t0 + .3)), 0);
      show(T.e, r >= T.t0);
      put(T.e, { x: 1920 - 450 + (1 - p) * 480, y: 40 + above * 104, o: p * (1 - .55 * clamp(above / 2)) });
    });
    // everything recedes; the point lands
    const d = prog(r, 4.05, 4.35);
    dim.style.opacity = (d * .78).toFixed(3); show(dim, d > 0);
    cam.style.filter = d > 0 ? `blur(${(d * 8).toFixed(1)}px)` : 'none';
    const a1 = E.out3(prog(r, 4.2, 4.45)), a2 = E.out3(prog(r, 4.5, 4.72));
    put(end1, { x: 960 - end1.w / 2, y: 410 + 30 * (1 - a1), o: a1 });
    put(end2, { x: 960 - end2.w / 2, y: 525 + 30 * (1 - a2), o: a2, s: lerp(1.25, 1, E.out3(prog(r, 4.5, 4.7))) });
    end2.style.transformOrigin = '50% 50%';
    const u = E.out3(prog(r, 4.78, 5.0));
    und.style.width = end2.w + 'px';
    put(und, { x: 960 - end2.w / 2, y: 650, sx: Math.max(.001, u), sy: 1, o: u > 0 ? 1 : 0 });
    // a red pulse through the dark: the prompt still waiting behind everything
    if (r > 4.9) dim.style.opacity = (.78 + .1 * Math.sin((r - 4.9) * 16)).toFixed(3);
    root.style.opacity = 1 - prog(r, 5.48, 5.6);
  };
});

// the turn: a question, then the island opens into Act A's page
function turnScene(from) {
  scene('T', from, from + TURN, 0, root => {
    root.style.background = '#000';
    const W1 = 'What if your agent could'.split(' '), W2 = 'tap you on the shoulder?'.split(' ');
    const mk = (ws, y, last) => {
      const es = ws.map((w, i) => text(root, w, `font:${inter(92, 700)};color:${last && i === ws.length - 1 ? HBLUE : '#fff'};letter-spacing:-.03em`));
      const sp = 24, tot = es.reduce((a, e) => a + e.w, 0) + sp * (es.length - 1);
      let x = 960 - tot / 2; es.forEach(e => { e.x0 = x; e.y0 = y; x += e.w + sp; });
      return es;
    };
    const L1 = mk(W1, 400, false), L2 = mk(W2, 520, true);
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
