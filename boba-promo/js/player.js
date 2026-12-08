// boba promo: frame-exact canvas player.
// Every frame is rebuilt from layers: a background (flat fill, row/column gradient or
// a scene plate) plus the cutouts that differ from it, taken from atlas sheets.
// Timeline data: assets/frames/timeline.json (built by tools/encode.py).
(() => {
  'use strict';
  const qs = new URLSearchParams(location.search);
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d', { alpha: false });
  const bar = document.getElementById('bar');
  const playBtn = document.getElementById('play');
  const playIcon = document.getElementById('playIcon');
  const scrub = document.getElementById('scrub');
  const timeEl = document.getElementById('time');
  const BASE = 'assets/frames/';

  let TL, sheets = [], profiles = {}, N = 0, FPS = 30, DUR = 0;
  let playing = !qs.has('t'), t0 = 0, startAt = 0, lastFrame = -1;
  if (qs.has('clean')) bar.classList.add('hidden');

  const loadImg = src => new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im));
    im.onerror = rej;
    im.src = src;
  });

  // a gradient background is a strip one pixel thick, stretched across the frame
  function profileCanvas(id, kind) {
    const key = kind + id;
    if (profiles[key]) return profiles[key];
    const arr = TL.profiles[id];
    const c = document.createElement('canvas');
    c.width = kind === 'rows' ? 1 : arr.length;
    c.height = kind === 'rows' ? arr.length : 1;
    const g = c.getContext('2d');
    const im = g.createImageData(c.width, c.height);
    arr.forEach((p, i) => { im.data.set([p[0], p[1], p[2], 255], i * 4); });
    g.putImageData(im, 0, 0);
    return (profiles[key] = c);
  }

  function drawFrame(k) {
    k = Math.max(0, Math.min(N - 1, k));
    const f = TL.frames[k];
    const bg = f.bg;
    ctx.imageSmoothingEnabled = false;
    if (typeof bg === 'string') {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, TL.w, TL.h);
    } else if (bg && bg.t === 'img') {
      const [s, x, y, w, h] = bg.r;
      ctx.drawImage(sheets[s], x, y, w, h, 0, 0, w, h);
    } else if (bg) {
      ctx.drawImage(profileCanvas(bg.p, bg.t), 0, 0, TL.w, TL.h);
    }
    for (const [s, sx, sy, w, h, dx, dy] of f.p) ctx.drawImage(sheets[s], sx, sy, w, h, dx, dy, w, h);
    lastFrame = k;
  }

  const fmt = s => s.toFixed(2);
  function setUI(t) {
    scrub.value = Math.round(t * 1000);
    timeEl.textContent = `${fmt(t)} / ${fmt(DUR)}`;
    playIcon.setAttribute('d', playing ? 'M3 2h3v10H3zM8 2h3v10H8z' : 'M3 1.5v11l9-5.5z');
  }
  const frameAt = t => Math.min(N - 1, Math.floor(t * FPS + 1e-6));

  function seek(t) {
    t = Math.max(0, Math.min(DUR, t));
    startAt = t; t0 = performance.now();
    const k = frameAt(t);
    if (k !== lastFrame) drawFrame(k);
    setUI(t);
  }
  function loop(now) {
    if (playing) {
      let t = startAt + (now - t0) / 1000;
      if (t >= DUR) {
        if (qs.has('once')) { t = DUR - 1e-6; playing = false; } else { startAt = 0; t0 = now; t = 0; }
      }
      const k = frameAt(t);
      if (k !== lastFrame) drawFrame(k);
      setUI(t);
    }
    requestAnimationFrame(loop);
  }
  function toggle() {
    playing = !playing;
    const cur = scrub.value / 1000;
    seek(cur >= DUR - 1e-3 && playing ? 0 : cur);
  }

  playBtn.addEventListener('click', toggle);
  scrub.addEventListener('input', () => { playing = false; seek(scrub.value / 1000); });
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    else if (e.code === 'ArrowRight') { playing = false; seek((lastFrame + 1) / FPS); }
    else if (e.code === 'ArrowLeft') { playing = false; seek((lastFrame - 1) / FPS); }
    else if (e.code === 'Home') seek(0);
    else return;
    bar.classList.add('show'); clearTimeout(bar._h); bar._h = setTimeout(() => bar.classList.remove('show'), 1200);
  });

  fetch(BASE + 'timeline.json').then(r => r.json()).then(async tl => {
    TL = tl; N = tl.frames.length; FPS = tl.fps; DUR = N / FPS;
    cv.width = tl.w; cv.height = tl.h;
    scrub.max = Math.round(DUR * 1000);
    sheets = await Promise.all(tl.sheets.map(n => loadImg(BASE + n)));
    window.__render = t => drawFrame(frameAt(t));
    window.__frame = k => drawFrame(k);
    window.__frames = N;
    seek(qs.has('t') ? +qs.get('t') : 0);
    window.__ready = true;
    requestAnimationFrame(loop);
  });
})();
