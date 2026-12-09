// Director: one buddy that lives in a fixed overlay and travels between "slots" in the page as you
// scroll (hop arcs with squash & stretch, eyes leading the motion), plus the playground that
// exposes every expression, animation state and motion.
(function () {
  'use strict';
  const { Ease, clamp, lerp, EXPRESSIONS, STATES } = window.BuddyRig;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const G = window.BUDDY_GEO;
  const now = () => performance.now() / 1000;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const overlay = $('#overlay');
  const layer = $('#buddy-layer');
  const refLayer = $('#ref-layer');
  const ref = $('#ref');
  const buddy = new window.Buddy(layer);
  window.buddy = buddy;

  // ------------------------------------------------------------ state
  const slots = $$('[data-slot]');
  const view = { x: innerWidth / 2, y: innerHeight / 2, size: 300, stretch: 1, sAng: 90, vx: 0, vy: 0 };
  let active = null; // current slot element
  let hop = null; // {from, t0, dur, h}
  let script = null; // running motion {def, t0, fired:Set}
  let lastScrollY = scrollY, lastT = now();
  const pointer = { x: 0, y: 0, t: -10 };
  let lookLockUntil = 0;
  let followPointer = true;
  let timers = [];
  const later = (ms, fn) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  function rectOf(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width, top: r.top, bottom: r.bottom };
  }

  // ------------------------------------------------------------ motions (the video's moves)
  // at(t) -> offsets in body diameters {dx, dy, rot}; events fire once at their time.
  const spinEyes = (t, turns = 1, dur = 1.3) => {
    buddy.look = { yaw: 0, pitch: 0, mix: 0, spin: 360 * turns, wander: 1 };
    buddy.lookPrev = buddy.look; buddy.lookAt = t - 10;
    buddy.setLook(null, t, dur);
    lookLockUntil = t + dur;
  };
  const lookFor = (t, look, hold, morph = 0.28) => {
    buddy.setLook(look, t, morph);
    lookLockUntil = t + hold;
    later(hold * 1000, () => buddy.setLook(null, now(), 0.45));
  };
  const hopY = (t, t0, t1, h) => (t > t0 && t < t1 ? -h * Math.sin(Math.PI * ((t - t0) / (t1 - t0))) : 0);

  const MOTIONS = {
    entrance: {
      label: 'Entrance', icon: '✦', dur: 3.3,
      at(t) {
        // 1) streak across the top, stretched by speed  2) drop from above  3) land, rebound
        const w = innerWidth / view.size, h = innerHeight / view.size;
        if (t < 0.55) {
          const p = Ease.inOutCubic(clamp(t / 0.55));
          return { dx: lerp(w * 0.7, -w * 0.75, p), dy: lerp(-h * 0.42, -h * 0.05, p) - Math.sin(p * Math.PI) * 0.6 };
        }
        if (t < 0.85) return { dx: 0, dy: -h };
        if (t < 1.3) { const p = Ease.inQuad(clamp((t - 0.85) / 0.45)); return { dx: 0, dy: lerp(-h * 0.75, 0, p) }; }
        return { dx: 0, dy: hopY(t, 1.42, 1.78, 0.22) };
      },
      events: [
        [1.3, (t) => { buddy.kick(-34); spinEyes(t, 1, 1.4); }],
        [1.42, () => buddy.kick(10)],
        [1.78, () => buddy.kick(-16)],
        [2.25, (t) => lookFor(t, { yaw: 4, pitch: 38, wander: 0.2 }, 0.75)],
        [2.6, (t) => buddy.blink(t)],
        [3.2, (t) => buddy.blink(t)],
      ],
    },
    drop: {
      label: 'Drop', icon: '↓', dur: 1.7,
      at(t) {
        if (t < 0.5) { const p = Ease.inQuad(clamp(t / 0.5)); return { dy: lerp(-3.2, 0, p) }; }
        return { dy: hopY(t, 0.6, 0.95, 0.28) };
      },
      events: [[0.5, (t) => { buddy.kick(-32); spinEyes(t, 1, 1.2); }], [0.6, () => buddy.kick(8)], [0.95, () => buddy.kick(-14)]],
    },
    hop: {
      label: 'Hop', icon: '⤴', dur: 0.8,
      at: (t) => ({ dy: hopY(t, 0.1, 0.55, 0.7) }),
      events: [[0, () => buddy.kick(-16)], [0.1, () => buddy.kick(14)], [0.55, () => buddy.kick(-24)]],
    },
    bounce: {
      label: 'Bounce', icon: '≋', dur: 1.7,
      at: (t) => ({ dy: hopY(t, 0.1, 0.62, 0.85) + hopY(t, 0.62, 1.02, 0.42) + hopY(t, 1.02, 1.3, 0.16) }),
      events: [[0, () => buddy.kick(-16)], [0.1, () => buddy.kick(14)], [0.62, () => buddy.kick(-26)], [1.02, () => buddy.kick(-18)], [1.3, () => buddy.kick(-10)]],
    },
    jelly: {
      label: 'Jelly', icon: '◍', dur: 0.9,
      at: () => ({}),
      events: [[0, () => buddy.kick(44)], [0.16, () => buddy.kick(-40)], [0.34, () => buddy.kick(22)]],
    },
    spin: {
      label: 'Spin', icon: '↻', dur: 1.2,
      at: (t) => ({ rot: 360 * Ease.inOutCubic(clamp(t / 0.85)), dy: hopY(t, 0, 0.85, 0.35) }),
      events: [[0, (t) => { buddy.kick(-12); spinEyes(t, 1, 1.0); }], [0.85, () => buddy.kick(-22)]],
    },
    shake: {
      label: 'Shake', icon: '≈', dur: 0.9,
      at: (t) => { const k = 1 - clamp(t / 0.9); return { rot: Math.sin(t * 34) * 11 * k, dx: Math.sin(t * 34) * 0.04 * k }; },
      events: [[0, (t) => lookFor(t, { yaw: -10, pitch: 0, wander: 0 }, 0.8, 0.12)]],
    },
    look: {
      label: 'Look around', icon: '◐', dur: 3,
      at: () => ({}),
      events: [
        [0, (t) => { buddy.setLook({ yaw: -42, pitch: 6, wander: 0 }, t, 0.3); lookLockUntil = t + 3; }],
        [0.7, (t) => buddy.setLook({ yaw: 44, pitch: 6, wander: 0 }, t, 0.35)],
        [1.4, (t) => buddy.setLook({ yaw: 6, pitch: 40, wander: 0 }, t, 0.3)],
        [1.75, (t) => buddy.blink(t)],
        [2.1, (t) => buddy.setLook({ yaw: 4, pitch: -34, wander: 0 }, t, 0.3)],
        [2.7, (t) => buddy.setLook(null, t, 0.4)],
      ],
    },
    blink: { label: 'Blink', icon: '‿', dur: 0.5, at: () => ({}), events: [[0, (t) => buddy.blink(t)], [0.26, (t) => buddy.blink(t)]] },
  };

  function playMotion(id, t = now()) {
    const def = MOTIONS[id];
    if (!def) return;
    script = { def, t0: t, fired: new Set() };
  }
  function motionOffset(t) {
    if (!script) return { dx: 0, dy: 0, rot: 0 };
    const local = t - script.t0;
    script.def.events.forEach((ev, i) => {
      if (!script.fired.has(i) && local >= ev[0]) { script.fired.add(i); ev[1](script.t0 + ev[0]); }
    });
    if (local >= script.def.dur) { script = null; return { dx: 0, dy: 0, rot: 0 }; }
    const o = script.def.at(local);
    return { dx: o.dx || 0, dy: o.dy || 0, rot: o.rot || 0 };
  }

  // ------------------------------------------------------------ slot behaviours
  const pg = { expr: 'neutral', state: 'idle', reel: false, reelIdx: 0, reelAt: 0, still: false };

  function enterSlot(el, t, fromHop) {
    clearTimers();
    const d = el.dataset;
    buddy.setState(d.state || 'idle', t);
    buddy.setExpression(d.expr || 'neutral', t);
    if (d.playground) { buddy.setExpression(pg.expr, t); buddy.setState(pg.state, t); }
    if (d.motion && (d.motion === 'entrance' ? !fromHop : true)) playMotion(d.motion === 'entrance' && fromHop ? 'hop' : d.motion, t);
    else if (d.slot === 'hero' && fromHop) playMotion('hop', t);
    if (d.cycle) {
      const list = d.cycle.split(','); let i = 0;
      const step = () => { buddy.setExpression(list[i++ % list.length], now()); if (i % 2) playMotion('hop'); later(1100, step); };
      step();
    }
    if (d.script === 'chat') chatScript();
    buddy.setLook(null, t, 0.4);
  }
  function leaveSlot(el) {
    clearTimers();
    if (el && el.dataset.script === 'chat') resetChat();
    pg.reel = false; updateReelBtn();
  }

  const bubble = $('#bubble'), msg = $('.msg', bubble);
  function resetChat() { bubble.classList.remove('show', 'typed'); msg.textContent = ''; }
  function chatScript() {
    resetChat();
    const t = now();
    // buddy turns to the bubble, it pops, "typing...", then the message lands and buddy winks
    buddy.setExpression('attentive', t);
    later(250, () => { bubble.classList.add('show'); buddy.kick(12); lookFor(now(), { yaw: 40, pitch: 2, wander: 0.15 }, 1.5); });
    later(900, () => buddy.blink(now()));
    later(1700, () => {
      buddy.setState('idle', now()); buddy.setExpression('happy', now()); playMotion('hop');
      bubble.classList.add('typed');
      const text = 'Hey! I’m all rigged up 👋';
      [...text].forEach((ch, i) => later(i * 32, () => { msg.textContent += ch; }));
    });
    later(2900, () => { buddy.setState('wink', now()); });
    later(4300, () => { buddy.setState('idle', now()); buddy.setExpression('neutral', now()); });
  }

  // ------------------------------------------------------------ choosing the active slot
  function pickSlot() {
    const mid = innerHeight * 0.5;
    let best = null, bestD = Infinity;
    for (const el of slots) {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.width === 0) continue;
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) { bestD = d; best = el; }
    }
    if (!best) return active;
    if (active && best !== active) {
      const r = active.getBoundingClientRect();
      const visible = r.bottom > 0 && r.top < innerHeight;
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (visible && d < bestD + 60) return active; // hysteresis
    }
    return best;
  }
  function goTo(el, t) {
    if (el === active) return;
    leaveSlot(active);
    const first = !active;
    active = el;
    if (first) {
      const r = rectOf(el);
      Object.assign(view, { x: r.x, y: r.y, size: r.size });
      enterSlot(el, t, false);
      return;
    }
    script = null;
    const r = rectOf(el);
    const dist = Math.hypot(r.x - view.x, r.y - view.y);
    hop = { from: { x: view.x, y: view.y, size: view.size }, t0: t + 0.07, dur: clamp(0.45 + dist / 2600, 0.45, 0.85), h: clamp(dist * 0.18, 30, 160) };
    buddy.kick(-14); // anticipation squash
  }

  // ------------------------------------------------------------ frame loop
  function frame() {
    const t = now(), dt = clamp(t - lastT, 1 / 240, 1 / 20);
    lastT = t;
    const scrollV = (scrollY - lastScrollY) / dt;
    lastScrollY = scrollY;

    const want = pickSlot();
    if (want && want !== active) goTo(want, t);

    let x = view.x, y = view.y, size = view.size;
    if (active) {
      const r = rectOf(active);
      if (hop) {
        const p = clamp((t - hop.t0) / hop.dur);
        const e = Ease.inOutCubic(p);
        x = lerp(hop.from.x, r.x, e);
        y = lerp(hop.from.y, r.y, e) - Math.sin(Math.PI * p) * hop.h;
        size = lerp(hop.from.size, r.size, e);
        if (p >= 1) { hop = null; buddy.kick(-26); enterSlot(active, t, true); }
      } else { x = r.x; y = r.y; size = r.size; }
    }
    const o = motionOffset(t);
    x += o.dx * size; y += o.dy * size;

    // path velocity (ignore movement that only comes from page scroll)
    const vx = (x - view.x) / dt, vy = (y - view.y) / dt + (hop || script ? 0 : scrollV);
    view.vx = lerp(view.vx, vx, 0.5); view.vy = lerp(view.vy, vy, 0.5);
    view.x = x; view.y = y; view.size = size;
    const speed = Math.hypot(view.vx, view.vy);
    const moving = (hop || script) && speed > 30;
    const targetStretch = moving ? 1 + Math.min(0.5, (speed / Math.max(size, 40)) * 0.032) : 1;
    view.stretch = lerp(view.stretch, targetStretch, 0.3);
    if (moving) view.sAng = (Math.atan2(view.vy, view.vx) * 180) / Math.PI;

    buddy.deform.rot = o.rot;
    buddy.deform.stretch = reduced ? 1 : view.stretch;
    buddy.deform.stretchAngle = view.sAng;

    // eyes: lead the travel direction while hopping, otherwise follow the cursor
    if (t > lookLockUntil) {
      if (hop && speed > 60) {
        const k = Math.max(size, 60) * 7;
        buddy.setLook({ yaw: clamp(view.vx / k, -1, 1) * 40, pitch: clamp(-view.vy / k, -1, 1) * 34, wander: 0 }, t, 0.15);
        buddy._looking = 'travel';
      } else if (followPointer && t - pointer.t < 2.2 && !script) {
        const dx = pointer.x - x, dy = pointer.y - y, k = 260 + size * 0.6;
        buddy.setLook({ yaw: clamp(dx / k, -1, 1) * 36, pitch: clamp(-dy / k, -1, 1) * 30, wander: 0.2 }, t, 0.3);
        buddy._looking = 'pointer';
      } else if (buddy._looking) {
        buddy.setLook(null, t, 0.6);
        buddy._looking = null;
      }
    }

    // playground: loop one-shot states / run the reel
    if (active && active.dataset.playground) tickPlayground(t);
    else if (active && active.dataset.repeat) {
      const def = STATES.find((s) => s.id === buddy.state);
      if (def && def.id !== 'idle' && t - buddy.tState > def.duration + 0.6) buddy.restart(t);
    }

    buddy.update(t, dt);
    const scale = size / 200;
    layer.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(5)})`);
    if (refOn) refLayer.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(size / 2 / G.radius).toFixed(6)}) translate(${-G.center.x} ${-G.center.y})`);
    requestAnimationFrame(frame);
  }

  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = now(); }, { passive: true });
  addEventListener('pointerdown', (e) => {
    // poke the buddy: jelly wobble + a happy blink
    const dx = e.clientX - view.x, dy = e.clientY - view.y;
    if (Math.hypot(dx, dy) < view.size * 0.55) { playMotion('jelly'); buddy.blink(now()); }
  });

  // ------------------------------------------------------------ playground UI
  let refOn = false;
  const nowLabel = $('#now');
  const label = () => {
    const s = STATES.find((x) => x.id === buddy.state), e = EXPRESSIONS.find((x) => x.id === pg.expr);
    nowLabel.textContent = `${s ? s.label : ''} · ${e ? e.label : ''}`;
  };
  const SNAP_T = { thinking: 0.8, alert: 1.1, notify: 1.2, exclaim: 1, sleep: 0.2, play: 0.8, orbit: 1.0, swirl: 0.45, burst: 0.9, comet: 1.0, wink: 1, wide: 1, egg: 1, hexagon: 1 };
  function thumb(cell, stateId, exprId) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-125 -125 250 250');
    cell.prepend(svg);
    const b = new window.Buddy(svg, { wander: 0 });
    b.snapshot(stateId, SNAP_T[stateId] || 0, exprId);
  }
  function makeCell(parent, text) {
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'cell';
    const s = document.createElement('span'); s.textContent = text; c.appendChild(s);
    parent.appendChild(c);
    return c;
  }
  const exprGrid = $('#tab-expr'), animGrid = $('#tab-anim'), moveGrid = $('#tab-move');
  for (const e of EXPRESSIONS) {
    const c = makeCell(exprGrid, e.label); c.dataset.id = e.id; thumb(c, 'idle', e.id);
    c.addEventListener('click', () => { pg.expr = e.id; pg.reel = false; updateReelBtn(); toStage(); buddy.setExpression(e.id, now()); if (!['idle', 'wink', 'swirl'].includes(buddy.state)) { pg.state = 'idle'; buddy.setState('idle', now()); } mark(); });
  }
  for (const s of STATES) {
    const c = makeCell(animGrid, s.label); c.dataset.id = s.id; thumb(c, s.id, 'neutral');
    c.addEventListener('click', () => { pg.reel = false; updateReelBtn(); toStage(); setPgState(s.id); });
  }
  for (const [id, m] of Object.entries(MOTIONS)) {
    const c = makeCell(moveGrid, m.label); c.dataset.id = id;
    const k = document.createElement('span'); k.className = 'k'; k.textContent = m.icon; c.prepend(k);
    c.addEventListener('click', () => { toStage(); playMotion(id); c.classList.add('on'); setTimeout(() => c.classList.remove('on'), m.dur * 1000); });
  }
  function setPgState(id) {
    pg.state = id;
    const t = now();
    if (buddy.state === id) buddy.restart(t); else buddy.setState(id, t);
    mark();
  }
  function mark() {
    $$('.cell', exprGrid).forEach((c) => c.classList.toggle('on', c.dataset.id === pg.expr));
    $$('.cell', animGrid).forEach((c) => c.classList.toggle('on', c.dataset.id === pg.state));
    label();
  }
  function toStage() {
    const st = $('.stage-slot');
    if (active !== st) { st.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
  function tickPlayground(t) {
    if (pg.reel) {
      const s = STATES[pg.reelIdx];
      if (t - pg.reelAt > s.duration) {
        pg.reelIdx = (pg.reelIdx + 1) % STATES.length;
        pg.reelAt = t;
        pg.state = STATES[pg.reelIdx].id;
        buddy.setState(pg.state, t);
        mark();
      }
      return;
    }
    const def = STATES.find((s) => s.id === buddy.state);
    // one-shot states replay so they can be watched again and again
    if (def && def.minDuration && t - buddy.tState > def.duration + 0.5) buddy.restart(t);
  }
  const reelBtn = $('#reel');
  function updateReelBtn() { reelBtn.classList.toggle('on', pg.reel); reelBtn.textContent = pg.reel ? '■ Stop reel' : '▶ Play reel'; }
  reelBtn.addEventListener('click', () => {
    pg.reel = !pg.reel;
    if (pg.reel) { pg.reelIdx = 0; pg.reelAt = now(); pg.state = STATES[0].id; buddy.setState(pg.state, now()); }
    else { pg.state = 'idle'; buddy.setState('idle', now()); }
    updateReelBtn(); mark();
  });
  $('#follow').addEventListener('change', (e) => { followPointer = e.target.checked; });
  $('#still').addEventListener('change', (e) => {
    pg.still = e.target.checked;
    buddy.wander = pg.still ? 0 : 1; buddy.blinking = !pg.still;
    followPointer = !pg.still && $('#follow').checked;
    if (pg.still) {
      pg.expr = 'neutral'; pg.state = 'idle'; pg.reel = false; updateReelBtn();
      buddy.setExpression('neutral', now()); buddy.setState('idle', now()); buddy.setLook(null, now(), 0.3); script = null;
      mark();
    }
  });
  $('#overlayRef').addEventListener('change', (e) => { refOn = e.target.checked; ref.setAttribute('opacity', refOn ? 0.5 : 0); });
  $$('.tab').forEach((b) => b.addEventListener('click', () => {
    $$('.tab').forEach((x) => x.classList.toggle('on', x === b));
    exprGrid.hidden = b.dataset.tab !== 'expr'; animGrid.hidden = b.dataset.tab !== 'anim'; moveGrid.hidden = b.dataset.tab !== 'move';
  }));
  mark();

  // start: put the buddy in the hero slot (entrance plays) or wherever the page was scrolled to
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  requestAnimationFrame(frame);
})();
