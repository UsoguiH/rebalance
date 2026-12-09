// Mascot playground: one Buddy living on the page, moving with the motion captured from the reference.
//   click / tap anywhere   walk there (captured smear, swoop, hover, drop and bounce)
//   Agent tab              states an AI agent goes through (idle, listening, thinking, coding, ...)
//   Morph tab              he turns into a lock, ?, !, loading dots, a light bulb, or codes on a laptop
//   Motion tab             the captured clips on their own + roam / eye-follow toggles
//   Face tab               every expression (his own eyes, regular size: only the lids change)
//   tap him                a little reaction; his eyes follow the cursor or your finger
// From the console or your own code: setAgentState('thinking'), mascot.walkTo(x, y), mascot.catchIt() ...
(function () {
  'use strict';
  const { EXPRESSIONS, STATES, clamp } = window.BuddyRig;
  const stage = document.getElementById('stage');
  const statusEl = document.getElementById('status');
  const hint = document.getElementById('hint');
  const dock = document.querySelector('.dock');
  const now = () => performance.now() / 1000;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sizeFor = () => clamp(Math.min(innerWidth, innerHeight) * 0.075, 38, 72);
  const mascot = new window.Mascot(stage, { radius: sizeFor(), wander: 0.35, float: false });
  const B = mascot.buddy;
  window.mascot = mascot;

  // the area he may stand in: clear of the header and the dock
  function safe(x, y) {
    const R = mascot.radius, top = 64 + R * 2.2, dockTop = dock.getBoundingClientRect().top;
    const bottom = Math.max(top + 10, dockTop - R * 1.4 - 12);
    return { x: clamp(x, R * 1.6, innerWidth - R * 1.6), y: clamp(y, top, bottom) };
  }
  const home = () => safe(innerWidth / 2, innerHeight * 0.45);

  // ---- agent states
  // morph: he turns into a symbol (shape morph + parts growing out of him), each with its own animation
  const AGENT = [
    { id: 'idle', label: 'Idle', key: '1', state: 'idle', expr: 'neutral', follow: 1 },
    { id: 'listening', label: 'Listening', key: '2', state: 'idle', expr: 'neutral', follow: 1.15, live: true },
    { id: 'thinking', label: 'Thinking', key: '3', state: 'spinner', expr: 'neutral', follow: 0, live: true, morph: true },
    { id: 'working', label: 'Coding', key: '4', state: 'coding', expr: 'neutral', follow: 0, live: true, morph: true },
    { id: 'idea', label: 'Got an idea', key: '5', state: 'idea', expr: 'neutral', follow: 0.4, morph: true },
    { id: 'question', label: 'Has a question', key: '6', state: 'question', expr: 'neutral', follow: 0, morph: true },
    { id: 'attention', label: 'Needs you', key: '7', state: 'exclaim', expr: 'neutral', follow: 0, morph: true },
    { id: 'locked', label: 'Needs permission', key: '8', state: 'lock', expr: 'neutral', follow: 0, morph: true },
    { id: 'message', label: 'New message', key: 'm', state: 'idle', expr: 'neutral', follow: 1, badge: '#2496e8', enter: () => B.blink(now() + 0.35) },
    { id: 'warning', label: 'Warning', key: 'x', state: 'idle', expr: 'suspicious', follow: 0.6, badge: '#ff8a1f' },
    { id: 'done', label: 'Done', key: '9', state: 'idle', expr: 'excited', follow: 0.6, enter: () => mascot.catchIt() },
    { id: 'error', label: 'Error', key: '0', state: 'idle', expr: 'sad', follow: 0.5, badge: '#f2433a', enter: () => shake() },
    { id: 'asleep', label: 'Asleep', key: 'z', state: 'idle', expr: 'closed', follow: 0, breath: 0.026, breathPeriod: 4.6 },
  ];
  const MORPHS = ['lock', 'question', 'exclaim', 'spinner', 'idea', 'coding'];
  let agent = AGENT[0];
  let oneShot = null; // a short reaction played over the agent state
  let shakeAt = -10;
  const shake = () => { shakeAt = now(); };
  let follow = true, roam = false, roamAt = 0;
  let pointer = null, lookOn = false, lookFixed = false, glance = null, glanceAt = 2;

  function setAgentState(id) {
    const a = AGENT.find((s) => s.id === id);
    if (!a) return;
    const t = now();
    agent = a; oneShot = null; lookFixed = false;
    B.setExpression(a.expr, t);
    B.setBadge(a.badge || null, t);
    if (B.state === a.state && a.state !== 'idle') B.restart(t); else B.setState(a.state, t);
    if (a.enter) a.enter();
    mascot.breath = a.breath ?? 0.01; B.breathPeriod = a.breathPeriod ?? 3.6;
    statusEl.querySelector('b').textContent = a.label;
    statusEl.classList.toggle('live', !!a.live);
    mark('agent', a.id); mark('morph', a.morph ? a.state : null);
  }
  window.setAgentState = setAgentState;

  // he travels as himself: a symbol morphs back first, and returns once he has landed
  function travel(x, y) {
    const a = agent;
    if (a.morph && B.state !== 'idle') B.setState('idle', now());
    return mascot.walkTo(x, y).then(() => { if (agent === a && a.morph && !mascot.busy) B.setState(a.state, now()); });
  }
  function walkSomewhere() {
    const R = mascot.radius;
    for (let i = 0; i < 12; i++) {
      const p = safe(R * 2 + Math.random() * (innerWidth - R * 4), Math.random() * innerHeight);
      if (Math.hypot(p.x - mascot.x, p.y - mascot.y) > R * 4) return travel(p.x, p.y);
    }
    const h = home();
    return travel(h.x, h.y);
  }

  const MOVES = [
    { id: 'enter', label: 'Enter', key: 'e', run: () => { const h = home(); mascot.enter(h.x, h.y); } },
    { id: 'walk', label: 'Walk', key: 'w', run: walkSomewhere },
    { id: 'blink', label: 'Blink', key: 'b', run: () => mascot.blink() },
    { id: 'catch', label: 'Catch', key: 'c', run: () => mascot.catchIt() },
    { id: 'roam', label: 'Roam', key: 'r', toggle: () => (roam = !roam, roamAt = now() + 0.4, roam) },
    { id: 'follow', label: 'Eyes follow you', key: 'f', toggle: () => (follow = !follow) },
  ];

  // ---- dock
  const rows = {};
  for (const id of ['agent', 'morph', 'move', 'face']) rows[id] = document.getElementById('tab-' + id);
  function chip(row, label, key, onClick, icon) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip';
    if (icon) b.appendChild(icon);
    b.appendChild(document.createTextNode(label));
    if (key) { const k = document.createElement('kbd'); k.textContent = key.toUpperCase(); b.appendChild(k); }
    b.addEventListener('click', (e) => { e.stopPropagation(); onClick(b); });
    rows[row].appendChild(b);
    return b;
  }
  const chips = { agent: new Map(), morph: new Map(), move: new Map(), face: new Map() };
  function mark(row, id) { for (const [k, b] of chips[row]) b.classList.toggle('on', k === id); }

  for (const a of AGENT) chips.agent.set(a.id, chip('agent', a.label, a.key, () => setAgentState(a.id)));
  const STATE_LABEL = Object.fromEntries(STATES.map((x) => [x.id, x.label]));
  for (const id of MORPHS) {
    chips.morph.set(id, chip('morph', STATE_LABEL[id], null, () => {
      const fromAgent = AGENT.find((a) => a.state === id);
      if (fromAgent) return setAgentState(fromAgent.id);
    }));
  }
  for (const m of MOVES) {
    const b = chip('move', m.label, m.key, (el) => { if (m.toggle) el.classList.toggle('on', m.toggle()); else m.run(); });
    if (m.id === 'follow') b.classList.add('on');
    chips.move.set(m.id, b);
    m.el = b;
  }
  // face chips carry a live thumbnail of the expression, rendered by the rig itself
  for (const e of EXPRESSIONS) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '-122 -122 244 244');
    svg.setAttribute('aria-hidden', 'true');
    const thumb = new window.Buddy(svg, { wander: 0, blink: false, float: false });
    thumb.snapshot('idle', 0, e.id);
    chips.face.set(e.id, chip('face', e.label, null, () => {
      const t = now();
      B.setExpression(e.id, t); B.setBadge(null, t);
      if (B.state !== 'idle') B.setState('idle', t);
      mascot.breath = 0.01; B.breathPeriod = 3.6;
      agent = { ...AGENT[0], expr: e.id }; oneShot = null; lookFixed = false;
      mark('face', e.id); mark('agent', null); mark('morph', null);
      statusEl.querySelector('b').textContent = e.label; statusEl.classList.remove('live');
    }, svg));
  }
  for (const tab of document.querySelectorAll('.tab')) {
    tab.addEventListener('click', (e) => {
      e.stopPropagation();
      for (const o of document.querySelectorAll('.tab')) o.classList.toggle('on', o === tab);
      for (const id in rows) rows[id].hidden = id !== tab.dataset.tab;
    });
  }

  // ---- input
  // poking him: a little reaction instead of a walk
  const POKES = [
    (t) => { B.setExpression('excited', t); mascot.catchIt(); return 2.2; },
    (t) => { B.setState('wink', t); return 1.6; },
    (t) => { B.setExpression('suspicious', t); mascot.blink(); return 1.3; },
    (t) => { B.setExpression('determined', t); shake(); return 1.2; },
  ];
  let pokeN = 0, pokeUntil = 0;
  stage.addEventListener('pointerdown', (e) => {
    hint.classList.add('gone');
    const t = now();
    if (Math.hypot(e.clientX - mascot.x, e.clientY - mascot.y) < mascot.radius * 1.15 && !mascot.moving) {
      if (t < pokeUntil) return;
      if (agent.morph) { B.restart(t); pokeUntil = t + 0.6; return; }
      const dur = POKES[pokeN++ % POKES.length](t);
      pokeUntil = t + dur;
      oneShot = { id: 'poke', until: t + dur };
      return;
    }
    const p = safe(e.clientX, e.clientY);
    travel(p.x, p.y);
    hint.classList.add('gone');
  });
  // eyes follow the mouse, and on phones whatever you touch (the page or the dock)
  const track = (e) => { pointer = { x: e.clientX, y: e.clientY, t: now() }; };
  addEventListener('pointermove', track);
  addEventListener('pointerdown', track, true);
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const a = AGENT.find((s) => s.key === k);
    if (a) return setAgentState(a.id);
    const m = MOVES.find((s) => s.key === k);
    if (m) m.el.click();
  });
  addEventListener('resize', () => {
    mascot.radius = sizeFor();
    if (!mascot.busy) { const p = safe(mascot.x, mascot.y); mascot.set(p.x, p.y); }
  });

  // ---- loop
  let last = now();
  function frame() {
    const t = now(), dt = Math.min(0.05, t - last);
    last = t;
    // states: one-shots fall back to the agent state, agent states loop while held
    if (oneShot && t > oneShot.until) { oneShot = null; B.setState(agent.state, t); B.setExpression(agent.expr, t); }
    // error shake: a quick damped side-to-side (body and eyes together)
    const sa = t - shakeAt;
    B.deform.ox = sa < 0.9 ? Math.sin(sa * Math.PI * 2 * 6) * 7 * Math.exp(-sa * 4) : 0;
    // with no pointer around (phones), he glances about on his own now and then
    if (!pointer || t - pointer.t > 5) {
      if (t > glanceAt) {
        glance = glance ? null : { x: mascot.x + (Math.random() - 0.5) * 700, y: mascot.y + (Math.random() - 0.6) * 500 };
        glanceAt = t + (glance ? 0.9 + Math.random() * 0.8 : 2.5 + Math.random() * 3);
      }
    } else glance = null;
    if (!oneShot && agent.loop) {
      const def = STATES.find((s) => s.id === B.state);
      if (def && def.id !== 'idle' && t - B.tState > def.duration + 0.6) B.restart(t);
    }
    // gaze: the captured motion owns the eyes while he moves; otherwise follow the cursor / hold a look
    if (mascot.moving) {
      if (lookOn || lookFixed) { B.setLook(null, t, 0.15); lookOn = lookFixed = false; }
    } else if (agent.look && !oneShot) {
      if (!lookFixed) { B.setLook(agent.look, t, 0.5); lookFixed = true; }
    } else if (follow && agent.follow && !oneShot && ((pointer && t - pointer.t < 5) || glance)) {
      const at = pointer && t - pointer.t < 5 ? pointer : glance;
      const f = agent.follow, dx = at.x - mascot.x, dy = at.y - mascot.y, k = 360;
      // a gentle range, so the eyes keep their size and stay well inside his face
      const ny = clamp(-dy / k, -1, 1);
      const nx = clamp(dx / k, -1, 1);
      B.setLook({ yaw: nx * (nx > 0 ? 18 : 14) * f, pitch: ny * (ny > 0 ? 12 : 5) * f, wander: 0.2 }, t, 0.3);
      lookOn = true; lookFixed = false;
    } else if (lookOn || lookFixed) {
      B.setLook(null, t, 0.6); lookOn = lookFixed = false;
    }
    if (roam && !mascot.busy && t > roamAt) { walkSomewhere(); roamAt = t + 3 + Math.random() * 4; }
    mascot.update(t, dt);
    requestAnimationFrame(frame);
  }

  // he arrives the way the reference does
  // The entrance waits until the page has settled (web font in, first frames painted), so nothing
  // else competes with it for the first frames and a late font swap can't reflow the page mid-swoop.
  // Meanwhile he is drawn hidden, which also warms up the rig code before it has to run at 60 fps.
  const h = home();
  if (reduced) mascot.set(h.x, h.y);
  else {
    mascot.set(-1e4, -1e4); mascot.layer.style.visibility = 'hidden';
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((r) => addEventListener('load', r, { once: true }));
    const settle = () => new Promise((r) => { let n = 0; const f = () => (++n >= 3 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
    Promise.race([Promise.all([fonts, loaded]), new Promise((r) => setTimeout(r, 2000))]).then(settle).then(() => {
      const p = home();
      mascot.enter(p.x, p.y, now() + 0.1);
      mascot.layer.style.visibility = '';
    });
  }
  setAgentState('idle');
  mark('face', 'neutral');
  requestAnimationFrame(frame);
})();
