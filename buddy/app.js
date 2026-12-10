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
  const cap = document.getElementById('cap');
  const notch = document.getElementById('notch');
  const now = () => window.BuddyRig.Clock.now(); // his clock: stops while he is off screen
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sizeFor = () => clamp(Math.min(innerWidth, innerHeight) * 0.075, 38, 72);
  // compact: the small size an app would use as an avatar (calmer, bolder; see rig.js)
  // big: the spin screen, its own state (the button top right, L, or ?big / #spin in the address).
  // He is the size of the ball in the reference: wider than a phone, rising from the bottom edge.
  let big = /[?&]big\b/.test(location.search) || location.hash === '#spin';
  // spin screen: as big as fits with all of him in view (body, tail and eyes), below the caption.
  // (his whole figure, tail included, is about 2.05 radii across and tall)
  const capBottom = () => innerHeight * 0.23 + 64;
  const bigAvail = () => innerHeight - capBottom() - 36;
  const bigR = () => Math.round(clamp(Math.min(innerWidth * 0.38, bigAvail() * 0.42, 230), 70, 230));
  // as a symbol on a narrow screen he shrinks a little, so a laptop or the hop dots still fit
  const bigRFor = (raised) => (!raised ? bigR() : Math.min(bigR(), Math.max(agent.state === 'coding' ? 80 : 90, innerWidth * (agent.state === 'coding' ? 0.235 : 0.29))));
  const radiusNow = () => (mascot && mascot.buddy.compact ? clamp(sizeFor() * 0.42, 20, 30) : big ? bigRFor(agent && agent.morph) : sizeFor());
  let mascot = null;
  mascot = new window.Mascot(stage, { radius: big ? bigR() : sizeFor(), wander: 0.35, float: false });
  const B = mascot.buddy;
  window.mascot = mascot;

  // the area he may stand in: clear of the header and the dock
  function safe(x, y) {
    const R = mascot.radius, top = 64 + R * 2.2, dockTop = dock.getBoundingClientRect().top;
    const bottom = Math.max(top + 10, dockTop - R * 1.4 - 12);
    return { x: clamp(x, R * 1.6, innerWidth - R * 1.6), y: clamp(y, top, bottom) };
  }
  // where the big one sits: centred, rising from the bottom edge with his face well clear of it;
  // as a symbol (hopping dots, lock, ...) he rises to the middle so all of it shows
  function bigSpot(raised = agent && agent.morph) {
    const R = bigRFor(raised), H = innerHeight;
    if (raised) return { x: innerWidth / 2 - (agent.state === 'coding' ? R * 0.15 : 0), y: Math.max(64 + R * 1.6, H * 0.52) };
    return { x: innerWidth / 2, y: capBottom() + bigAvail() * 0.5 + R * 0.08 };
  }
  const home = () => (big ? bigSpot() : safe(innerWidth / 2, innerHeight * 0.45));

  // ---- agent states
  // morph: he turns into a symbol (shape morph + parts growing out of him), each with its own animation
  const AGENT = [
    { id: 'idle', label: 'Idle', key: '1', state: 'idle', expr: 'neutral', follow: 1 },
    { id: 'listening', label: 'Listening', key: '2', state: 'listening', expr: 'neutral', follow: 1.15, live: true },
    { id: 'muted', label: 'Muted', status: 'Mic off', key: null, state: 'muted', expr: 'neutral', follow: 0, morph: true },
    { id: 'speaking', label: 'Speaking', key: 's', state: 'speaking', expr: 'neutral', follow: 0.5, live: true },
    { id: 'interrupted', label: 'Interrupted', key: null, state: 'interrupted', expr: 'neutral', follow: 0.8, next: 'listening', hold: 1.15 },
    { id: 'connecting', label: 'Connecting', key: 'n', state: 'connecting', expr: 'neutral', follow: 0, live: true, morph: true },
    { id: 'waiting', label: 'Waiting', key: 't', state: 'typing', expr: 'neutral', follow: 0, live: true, morph: true, ack: true },
    { id: 'thinking', label: 'Thinking', key: '3', state: 'spinner', expr: 'neutral', follow: 0, live: true, morph: true, ack: true },
    { id: 'working', label: 'Coding', key: '4', state: 'coding', expr: 'neutral', follow: 0, live: true, morph: true, ack: true },
    { id: 'idea', label: 'Got an idea', key: '5', state: 'idea', expr: 'neutral', follow: 0.4, morph: true },
    { id: 'question', label: 'Has a question', key: '6', state: 'question', expr: 'neutral', follow: 0, morph: true },
    { id: 'blocked', label: 'Needs help', status: 'Blocked · needs your help', key: 'y', state: 'blocked', expr: 'neutral', follow: 0, morph: true, badge: '#ff8a1f' },
    { id: 'attention', label: 'Needs you', key: '7', state: 'exclaim', expr: 'neutral', follow: 0, morph: true },
    { id: 'locked', label: 'Needs permission', key: '8', state: 'lock', expr: 'neutral', follow: 0, morph: true },
    { id: 'message', label: 'New message', key: 'm', state: 'idle', expr: 'neutral', follow: 1, badge: '#2496e8', enter: () => B.blink(now() + 0.35) },
    { id: 'warning', label: 'Warning', key: 'x', state: 'idle', expr: 'suspicious', follow: 0.6, badge: '#ff8a1f' },
    // agentic work states
    { id: 'searching', label: 'Searching', status: 'Searching the web', key: 'a', state: 'searching', expr: 'neutral', follow: 0, live: true, morph: true, ack: true },
    { id: 'files', label: 'Files', status: 'Going through files', key: null, state: 'files', expr: 'neutral', follow: 0, live: true, morph: true, ack: true },
    { id: 'reading', label: 'Reading', key: 'd', state: 'reading', expr: 'neutral', follow: 0, live: true, morph: true, ack: true },
    { id: 'tool', label: 'Using a tool', key: 'q', state: 'tool', expr: 'neutral', follow: 0, live: true, morph: true, ack: true },
    { id: 'progress', label: 'Progress', key: null, state: 'progress', expr: 'neutral', follow: 0, live: true, ack: true },
    { id: 'gotit', label: 'Got it', key: null, state: 'gotit', expr: 'happy', follow: 0.5, enter: () => mascot.nod(), next: 'idle', hold: 2.2 },
    { id: 'celebrate', label: 'Celebrate', key: null, state: 'celebrate', expr: 'happy', follow: 0, morph: true, enter: () => confetti(36) },
    { id: 'confused', label: 'Confused', key: null, state: 'confused', expr: 'neutral', follow: 0, morph: true },
    { id: 'done', label: 'Done', key: '9', state: 'idle', expr: 'excited', follow: 0.6, enter: () => mascot.catchIt() },
    { id: 'error', label: 'Error', key: '0', state: 'idle', expr: 'sad', follow: 0.5, badge: '#f2433a', enter: () => shake() },
    { id: 'asleep', label: 'Asleep', key: 'z', state: 'idle', expr: 'closed', follow: 0, breath: 0.026, breathPeriod: 4.6 },
    { id: 'paused', label: 'Paused', status: 'Paused · tap to resume', key: 'p', state: 'paused', expr: 'neutral', follow: 0, morph: true, breath: 0, sway: 0.25 },
    { id: 'stopped', label: 'Stopped', key: null, state: 'stopped', expr: 'neutral', follow: 0.4, next: 'idle', hold: 2.3 },
    { id: 'memory', label: 'Saved to memory', key: null, state: 'memory', expr: 'neutral', follow: 0.4, next: 'idle', hold: 2.75 },
    { id: 'handoff', label: 'Handing off', status: 'Handed off · waiting', key: null, state: 'handoff', expr: 'neutral', follow: 0, live: true },
    { id: 'reminder', label: 'Reminder set', key: null, state: 'reminder', expr: 'neutral', follow: 0.4, next: 'idle', hold: 2.85 },
    { id: 'offline', label: 'Offline', key: 'o', state: 'offline', expr: 'neutral', follow: 0, morph: true, breath: 0.004, sway: 0.4 },
    // working for you on its own (a computer, a routine, other agents) and handing control back and forth
    { id: 'busy', label: 'Working', status: 'Working on it', key: null, state: 'busy', expr: 'neutral', follow: 0, live: true, ack: true },
    { id: 'computer', label: 'Using the computer', key: null, state: 'coding', expr: 'neutral', follow: 0, live: true, morph: true, ack: true },
    { id: 'takeover', label: 'You took over', status: 'You\u2019re in control', key: null, state: 'takeover', expr: 'neutral', follow: 0, sway: 0.5 },
    { id: 'handback', label: 'Handed back', status: 'Back to me \u00b7 thanks!', key: null, state: 'handback', expr: 'neutral', follow: 0.4, next: 'idle', hold: 2.3 },
    { id: 'routine', label: 'Running a routine', status: 'Running your routine', key: null, state: 'routine', expr: 'neutral', follow: 0, live: true, timer: true },
    { id: 'routinePaused', label: 'Routine paused', key: null, state: 'routinePaused', expr: 'neutral', follow: 0, breath: 0, sway: 0.3 },
    { id: 'huddle', label: 'Huddle', status: 'Huddling with 2 agents', key: null, state: 'huddle', expr: 'neutral', follow: 0, live: true },
    { id: 'workback', label: 'Work came back', status: 'Work came back', key: null, state: 'workback', expr: 'neutral', follow: 0.4, next: 'idle', hold: 2.75 },
    // voice
    { id: 'call', label: 'On a call', key: null, state: 'call', expr: 'neutral', follow: 0, live: true, morph: true, timer: true },
    { id: 'calling', label: 'Calling for you', status: 'Calling for you', key: null, state: 'calling', expr: 'neutral', follow: 0, live: true, morph: true },
    { id: 'memo', label: 'Voice memo', status: 'Recording a memo', key: null, state: 'memo', expr: 'neutral', follow: 0, live: true, timer: true },
    { id: 'meeting', label: 'In a meeting', status: 'In a meeting \u00b7 taking notes', key: null, state: 'meeting', expr: 'neutral', follow: 0, live: true, breath: 0.005, sway: 0.4, timer: true },
  ];
  const MORPHS = ['typing', 'spinner', 'connecting', 'coding', 'idea', 'question', 'exclaim', 'lock', 'paused', 'offline', 'muted', 'call', 'calling'];
  // work states he acknowledges with a nod before starting (when he wasn't already working)
  const WORK = new Set(['waiting', 'thinking', 'working', 'busy', 'computer']);
  let agent = AGENT[0];
  let oneShot = null; // a short reaction played over the agent state
  let shakeAt = -10;
  const shake = () => { shakeAt = now(); };
  let follow = true, roam = false, roamAt = 0;
  let pointer = null, lookOn = false, lookFixed = false, glance = null, glanceAt = 2;
  let pending = null;      // a state that starts once his acknowledging nod has landed
  let resumeTo = 'idle';   // what a tap on Paused goes back to
  let idleClip = null, idleNext = 6, lookScript = null;
  let autoNext = null;     // { id, at }: a state that hands over to another on its own (Done -> Idle)

  // the status line; timed states (a call, a memo, a routine, a meeting) count up: "On a call · 1:05"
  let agentAt = 0, statusKey = '';
  function statusText(t = now()) {
    const a = agent, base = a.status || a.label;
    if (!a.timer) return base;
    const s = Math.max(0, Math.floor(t - agentAt));
    return `${base} \u00b7 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  function setAgentState(id) {
    const a = AGENT.find((s) => s.id === id);
    if (!a) return;
    const t = now();
    if (a.id === 'paused' && agent.id !== 'paused') resumeTo = agent.id;
    const ack = a.ack && !WORK.has(agent.id) && !mascot.busy && !reduced;
    agent = a; oneShot = null; lookFixed = false; pending = null; stopIdleClip();
    autoNext = a.next ? { id: a.next, at: t + (a.hold || 3), leave: a.leave } : null;
    B.setExpression(a.expr, t);
    B.setBadge(a.badge || null, t);
    if (ack) {
      // "got it": a nod as himself, then he turns into the work state
      if (B.state !== 'idle') B.setState('idle', t);
      mascot.nod(); pending = { state: a.state, at: t + 0.5 };
    } else if (B.state === a.state && a.state !== 'idle') B.restart(t); else B.setState(a.state, t);
    if (!placeFor(a) && a.enter) a.enter();
    mascot.breath = a.breath ?? 0.01; B.breathPeriod = a.breathPeriod ?? 3.6; mascot.sway = a.sway ?? 1;
    agentAt = t; statusKey = '';
    statusEl.querySelector('b').textContent = statusText(t);
    statusEl.classList.toggle('live', !!a.live);
    statusEl.classList.toggle('help', a.id === 'blocked');
    mark('agent', a.id); mark('morph', a.morph ? a.state : null);
    showTag(a);
  }
  window.setAgentState = setAgentState;

  // he travels as himself: a symbol morphs back first, and returns once he has landed
  function travel(x, y) {
    const a = agent;
    if (a.morph && B.state !== 'idle') B.setState('idle', now());
    return mascot.walkTo(x, y).then(() => { if (agent === a && a.morph && !mascot.busy) B.setState(a.state, now()); });
  }
  function walkSomewhere() {
    if (big) return Promise.resolve();
    const R = mascot.radius;
    for (let i = 0; i < 12; i++) {
      const p = safe(R * 2 + Math.random() * (innerWidth - R * 4), Math.random() * innerHeight);
      if (Math.hypot(p.x - mascot.x, p.y - mascot.y) > R * 4) return travel(p.x, p.y);
    }
    const h = home();
    return travel(h.x, h.y);
  }

  // ---- one-shot reactions (played as himself; a symbol morphs back first and returns after)
  function react(run) {
    if (mascot.moving) return;
    stopIdleClip();
    const a = agent, t = now();
    if (a.morph && B.state !== 'idle') B.setState('idle', t);
    const p = run(t);
    if (p && p.then) p.then(() => { if (agent === a && a.morph && !mascot.busy) B.setState(a.state, now()); });
    return p;
  }
  // pop in: he vanishes and appears again out of a dot where he stands (cuts off any small move)
  function popInNow() {
    const k = mascot.act && mascot.act.kind;
    if (k === 'walk' || k === 'enter' || k === 'pop') return;
    if (mascot.act) mascot.set(mascot.act.ax, mascot.act.ay);
    B.spin = null; B.deform.smear = 0;
    return react(() => mascot.popIn());
  }
  // a button press cuts short a small in-place move (a wink, an idle hop...) so it always answers
  function clearSmallMove() { const a = mascot.act; if (a && IN_PLACE.has(a.kind) && !mascot.roll) takeHold(); }
  // wave: a little arm grows out of his side and waves (a one-shot over the agent state)
  function waveHi(t, line) {
    B.setState('wave', t); oneShot = { id: 'wave', until: t + window.BuddyRig.WAVE_LEN - 0.04 };
    if (line) sayLine(line);
  }
  // leave: a wave goodbye, then he springs off the top of the screen, and comes back in a moment
  function leaveNow() {
    clearSmallMove();
    if (mascot.moving) return;
    react((t) => {
      waveHi(t, 'Bye!');
      const back = () => { const h = home(); if (big) { mascot.set(h.x, h.y); mascot.popIn(); } else mascot.enter(h.x, h.y); };
      return mascot.leave(back, t + window.BuddyRig.WAVE_TUCK + 0.1); // off as soon as his hands are tucked away
    });
  }
  // surprise: his eyes pop open taller as he hops, then settle back to the agent's face
  function surprise(t = now()) {
    B.setExpression('surprised', t);
    oneShot = { id: 'surprise', until: t + 1.25 };
    return mascot.hop(0.3);
  }

  // ---- idle life: while he just stands there, small shuffled clips play now and then
  // (looks around, a deep breath, a little spin, a double blink, a wink, a hop, a spit)
  const IDLE_CLIPS = {
    lookAround: () => { lookAt([[0, -12, 10], [0.7, 4, -8], [1.35, 15, 9], [2.1, null]]); after(2.15, () => mascot.spin(1)); return 3.6; },
    swellTurn: () => { mascot.swell(); lookAt([[1.0, -13, 2], [1.6, 13, 2], [2.25, null]]); return 2.6; },
    upAndOver: () => { lookAt([[0, 0, 14], [0.6, 6, -6], [1.15, 16, 0], [1.7, 13, 12], [2.5, null]]); after(0.6, () => mascot.nod()); return 2.8; },
    doubleBlink: () => { mascot.blink(); after(0.26, () => B.blink(now())); return 0.8; },
    wink: (t) => { B.setState('wink', t); oneShot = { id: 'idle', until: t + 1.4 }; return 1.6; },
    hop: () => { mascot.hop(0.18); return 1.1; },
    spit: () => { mascot.spit(); return 1.6; },
  };
  let bag = [], later = [];
  // run fn a little later, but only while the same idle clip is still playing
  function after(sec, fn) { later.push({ at: now() + sec, fn }); }
  function nextIdleClip() {
    if (!bag.length) { bag = Object.keys(IDLE_CLIPS); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
    return bag.pop();
  }
  // a little script of looks: [time, yaw, pitch] ... [time, null] lets go
  function lookAt(keys) { lookScript = { t0: now(), keys, i: 0 }; }
  function stopIdleClip() {
    if (lookScript) { lookScript = null; B.setLook(null, now(), 0.4); }
    idleClip = null; later = [];
  }
  function runIdleLife(t) {
    if (idleClip && t > idleClip.until) { idleClip = null; later = []; idleNext = t + 4 + Math.random() * 5; }
    if (later.length) { const due = later.filter((l) => t >= l.at); later = later.filter((l) => t < l.at); for (const l of due) l.fn(); }
    if (lookScript) {
      const L = lookScript, lt = t - L.t0;
      while (L.i < L.keys.length && lt >= L.keys[L.i][0]) {
        const k = L.keys[L.i++];
        if (k[1] == null) { B.setLook(null, t, 0.5); lookScript = null; break; }
        B.setLook({ yaw: k[1], pitch: k[2], wander: 0.15 }, t, 0.42);
      }
    }
    // (after any move or reaction he stands quietly for a moment before the next clip)
    if (!idleClip && (mascot.busy || oneShot)) idleNext = Math.max(idleNext, t + 2.5);
    const calm = agent.id === 'idle' && B.state === 'idle' && !oneShot && !mascot.busy && !pending && !(pointer && t - pointer.t < 4);
    if (!idleClip && calm && t > idleNext && !reduced) {
      const id = nextIdleClip();
      idleClip = { id, until: t + IDLE_CLIPS[id](t) };
    }
  }

  // ---- microphone: Listening reacts to your real voice (Speaking can be fed TTS the same way:
  // mascot.buddy.voice(level) every frame). Without it both states play a made-up rhythm.
  let mic = null;
  async function startMic() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const an = ctx.createAnalyser(); an.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(an);
      mic = { stream, ctx, an, buf: new Float32Array(an.fftSize), floor: 0.01 };
      if (agent.id !== 'listening') setAgentState('listening');
      return true;
    } catch (err) { mic = null; return false; }
  }
  function stopMic() { if (!mic) return; mic.stream.getTracks().forEach((k) => k.stop()); mic.ctx.close(); mic = null; }
  function toggleMic() {
    if (mic) { stopMic(); if (agent.id === 'listening') setAgentState('muted'); return false; }
    startMic().then((ok) => { const m = MOVES.find((x) => x.id === 'mic'); if (m) m.el.classList.toggle('on', ok); });
    return true;
  }
  function feedMic(t) {
    if (!mic) return;
    mic.an.getFloatTimeDomainData(mic.buf);
    let sum = 0; for (const v of mic.buf) sum += v * v;
    const rms = Math.sqrt(sum / mic.buf.length);
    mic.floor = Math.min(rms, mic.floor * 1.002 + 1e-5); // follow the room's noise floor
    const lv = clamp((rms - mic.floor * 1.6) * 9);
    B.voice(lv, t);
    // you talk over him while he speaks: he stops and listens
    if (agent.id === 'speaking' && lv > 0.45) { mic.over = (mic.over || 0) + 1; if (mic.over > 18) { mic.over = 0; setAgentState('interrupted'); } }
    else mic.over = Math.max(0, (mic.over || 0) - 2);
  }

  const MOVES = [
    { id: 'enter', label: 'Jumping entry', key: 'e', run: () => { const h = home(); if (big) { mascot.set(h.x, h.y); popInNow(); } else mascot.enter(h.x, h.y); } },
    { id: 'walk', label: 'Walk', key: 'w', run: walkSomewhere },
    { id: 'blink', label: 'Blink', key: 'b', run: () => mascot.blink() },
    { id: 'catch', label: 'Catch', key: 'c', run: () => mascot.catchIt() },
    { id: 'spin', label: 'Spin', key: 'g', run: () => react(() => mascot.spin(Math.random() < 0.5 ? -1 : 1)) },
    { id: 'nod', label: 'Nod', key: 'k', run: () => react(() => mascot.nod()) },
    { id: 'summon', label: 'Summon', key: null, run: () => summon('his') },
    { id: 'summonClip', label: 'Summon · clip eyes', key: null, run: () => summon('clip') },
    { id: 'surprise', label: 'Surprise', key: 'h', run: () => react(surprise) },
    { id: 'spit', label: 'Spit', key: 'u', run: () => react(() => mascot.spit()) },
    { id: 'wave', label: 'Wave', key: null, run: () => { clearSmallMove(); react((t) => waveHi(t, 'Hi there!')); } },
    { id: 'no', label: 'Shake head', key: null, run: () => { clearSmallMove(); react(() => mascot.shakeNo()); } },
    { id: 'leave', label: 'Leave', key: null, run: leaveNow },
    { id: 'spinme', label: 'Give him a spin', key: 'j', run: () => { if (canRoll()) { takeHold(); mascot.spinDemo(); } } },
    { id: 'pop', label: 'Pop in', key: 'i', run: popInNow },
    { id: 'notice', label: 'Notice & bounce in', key: null, run: () => noticeBounce() },
    { id: 'tuck', label: 'Tuck away', key: null, toggle: () => setPlace('tuck') },
    { id: 'peek', label: 'Corner peek', key: null, toggle: () => setPlace('peek') },
    { id: 'cursor', label: 'Cursor buddy', key: null, toggle: () => setPlace('cursor') },
    { id: 'big', label: 'Spin screen', key: 'l', toggle: () => setBig(!big) },
    { id: 'compact', label: 'Compact', key: 'v', toggle: () => setCompact(!B.compact) },
    { id: 'mic', label: 'Use microphone', key: null, toggle: () => toggleMic() },
    { id: 'roam', label: 'Roam', key: 'r', toggle: () => (roam = !roam, roamAt = now() + 0.4, roam) },
    { id: 'follow', label: 'Eyes follow you', key: 'f', toggle: () => (follow = !follow) },
  ];

  // ---- dock
  const rows = {};
  for (const id of ['agent', 'morph', 'move', 'face', 'looks']) rows[id] = document.getElementById('tab-' + id);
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
  const chips = { agent: new Map(), morph: new Map(), move: new Map(), face: new Map(), looks: new Map() };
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
    if (m.id === 'follow' || (m.id === 'big' && big)) b.classList.add('on');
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
  // Looks: optional things he can wear (none by default; they never change him), and a name tag
  const { ACC_LIST } = window.BuddyRig;
  function wear(id, save = true) {
    B.setAccessory(id, now(), save); // (the putting-on plays when you pick it, not when the page opens wearing it)
    for (const [k, c] of chips.looks) if (k !== 'name') c.classList.toggle('on', k === (id || 'none'));
    if (save) try { localStorage.setItem('buddy-acc', id || ''); } catch (e) { /* private mode */ }
  }
  chips.looks.set('none', chip('looks', 'Just him', null, () => wear(null)));
  for (const a of ACC_LIST) chips.looks.set(a.id, chip('looks', a.label, null, () => wear(B.accessory === a.id ? null : a.id)));
  chips.looks.set('name', chip('looks', 'Name tag', null, () => setNameTag(!NT.on)));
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
    (t) => { surprise(t); return 1.25; },
    () => { mascot.spin(Math.random() < 0.5 ? -1 : 1); return 1.5; },
  ];
  let pokeN = 0, pokeUntil = 0;
  // press on him: drag to give him a spin (his face rolls under your finger), or just tap to poke him
  let press = null;
  const onHim = (e) => Math.hypot(e.clientX - mascot.x, e.clientY - mascot.y) < mascot.radius * 1.15;
  // (a wink from his idle life or a poke doesn't stop you: it is dropped when you take hold)
  // (nor does a small move in place: a hop, nod or spin of his idle life stops when you grab him)
  const IN_PLACE = new Set(['blink', 'hop', 'nod', 'no', 'spin', 'spit', 'swell']);
  const canRoll = () => !agent.morph && (B.state === 'idle' || B.state === 'wink') && !(mascot.act && !IN_PLACE.has(mascot.act.kind));
  function takeHold() {
    const t = now(), a = mascot.act;
    if (a && a.kind !== 'blink') { mascot.set(a.ax, a.ay); B.spin = null; B.deform.smear = 0; B.deform.oy = 0; }
    stopIdleClip(); oneShot = null;
    if (B.state !== agent.state) B.setState(agent.state, t);
    B.setExpression(agent.expr, t);
  }
  stage.addEventListener('pointerdown', (e) => {
    if (SUMMON.on) return;
    hint.classList.add('gone');
    if (big) { if (P.asleep) { wake(); return; } touched(); }
    if (PL.mode === 'peek' && onHim(e)) { setPlace('home'); return; }
    if (PL.mode === 'tuck' && !PL.out) return;
    if (onHim(e) && (!mascot.moving || canRoll())) {
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false, at: now(), squish: false };
      try { stage.setPointerCapture(e.pointerId); } catch (_) { /* fine without */ }
      if (mascot.roll && canRoll()) { takeHold(); press.drag = mascot.grab(e.clientX, e.clientY, now()); }
      return;
    }
    if (big) return; // the big one stays put: drag him to spin him, tap him to poke him
    if (PL.mode !== 'home') return; // (tucked away, peeking or following your cursor: he stays where he is)
    stopIdleClip();
    const p = safe(e.clientX, e.clientY);
    travel(p.x, p.y);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!press || e.pointerId !== press.id) return;
    if (!press.drag && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 7 && canRoll()) {
      takeHold(); // first, so the face he springs back to is the agent's own
      press.drag = mascot.grab(press.x, press.y, now());
    }
    if (press.drag) mascot.drag(e.clientX, e.clientY, now());
  });
  const letGo = (e) => {
    if (!press || e.pointerId !== press.id) return;
    const p = press; press = null;
    if (p.drag) { mascot.release(now()); return; }
    if (p.squish) return boing();
    if (e.type === 'pointerup') (big ? bigTap(e) : poke());
  };
  stage.addEventListener('pointerup', letGo);
  stage.addEventListener('pointercancel', letGo);
  function poke() {
    const t = now();
    {
      if (t < pokeUntil || mascot.moving) return;
      stopIdleClip(); showTag(agent);
      if (agent.id === 'paused') { setAgentState(resumeTo === 'paused' ? 'idle' : resumeTo); pokeUntil = t + 0.6; return; }
      if (agent.morph) { B.restart(t); pokeUntil = t + 0.6; return; }
      const dur = POKES[pokeN++ % POKES.length](t);
      pokeUntil = t + dur;
      oneShot = { id: 'poke', until: t + dur };
    }
  }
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
    if (e.key === 'Escape' && big) toggleBig();
  });
  addEventListener('resize', () => {
    mascot.radius = radiusNow();
    if (!mascot.busy) {
      const p = big ? bigSpot() : PL.mode === 'tuck' && !PL.out ? notchAt() : PL.mode === 'peek' ? peekSpot() : safe(mascot.x, mascot.y);
      mascot.set(p.x, p.y);
      if (PL.mode === 'tuck' && !PL.out) mascot.shrink = mascot.shrinkNow = NOTCH_R / mascot.radius;
    }
  });

  // ---- compact mode
  function setCompact(on) {
    if (on && big) { setBig(false); chips.move.get('big').classList.remove('on'); }
    B.compact = on;
    mascot.radius = radiusNow();
    if (!mascot.busy) { const p = safe(mascot.x, mascot.y); mascot.set(p.x, p.y); }
    return on;
  }
  // big <-> small: he pops back in at the new size, in his new spot
  function setBig(on) {
    if (on && PL.mode !== 'home') setPlace('home');
    big = on;
    if (on && B.compact) { B.compact = false; chips.move.get('compact').classList.remove('on'); }
    // the spin screen is its own state: he is just himself there (idle), and wakes up fresh
    if (agent.id !== 'idle') setAgentState('idle');
    P.asleep = false; P.lastTouch = now(); P.nudged = false; B.press = 0;
    setCap(...CAP_HOME);
    document.body.classList.toggle('big', on);
    spinBtn.setAttribute('aria-pressed', on);
    spinBtn.querySelector('span').textContent = on ? 'Done' : 'Give him a spin';
    T.until = -1;
    mascot.reach = on ? 0.35 : 1;
    mascot.radius = radiusNow();
    const k = mascot.act && mascot.act.kind;
    if (k === 'walk' || k === 'enter' || k === 'pop' || k === 'catch') mascot.act = null;
    mascot.roll = null; B.spin = null;
    const p = home(); mascot.set(p.x, p.y);
    if (!reduced) popInNow();
    P.show = on && !reduced ? now() + 0.5 : 0; // once he has popped in, he gives himself a spin
    return on;
  }
  document.body.classList.toggle('big', big);
  mascot.reach = big ? 0.35 : 1; // at the big size the catch and the pop-in hops stay on screen
  const spinBtn = document.getElementById('spinbtn');
  function toggleBig() { const on = setBig(!big); chips.move.get('big').classList.toggle('on', on); }
  spinBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleBig(); spinBtn.blur(); });
  if (big) { spinBtn.setAttribute('aria-pressed', true); spinBtn.querySelector('span').textContent = 'Done'; }

  // ---- the spin screen: things to do with him there
  //   drag / flick      give him a spin (see motion.js); every hard spin pays out: confetti and a line,
  //                     five in a row unlock a twirl, and spun again and again he stays dizzy longer
  //   press and hold    he squishes down under your finger; let go and he boings back up
  //   tap               boop (a different little reaction each time); on an eye: "hey!"; on top: bonk
  //   tap-tap-tap-tap   tickles: he giggles
  //   stroke (a mouse)  petting: he closes his eyes happily
  //   leave him alone   he looks up at the caption to remind you, and later naps (tap to wake him)
  const P = { lastTouch: 0, taps: [], spins: 0, lastSpin: -99, recent: [], asleep: false, nudged: false, pet: 0, petCool: 0, giggleAt: -9, gk: -1, twirlAt: 0, boop: 0, capKey: '', show: 0 };
  const capK = cap.querySelector('.k'), capM = cap.querySelector('.m');
  const CAP_HOME = ['Give him a spin', 'for a little surprise'];
  const REWARDS = ['Wheee!', 'Again! Again!', 'I\u2019m seeing stars', 'Round and round!', 'Best spin yet', 'You\u2019re really good at this'];
  function setCap(k, m, pop) {
    const key = k + '|' + m;
    if (key === P.capKey) { if (pop) { cap.classList.remove('pop'); void cap.offsetWidth; cap.classList.add('pop'); } return; }
    P.capKey = key;
    if (reduced || !big) { capK.textContent = k; capM.textContent = m; return; }
    cap.classList.add('swap'); cap.classList.remove('pop');
    clearTimeout(P.capT);
    P.capT = setTimeout(() => {
      capK.textContent = k; capM.textContent = m; cap.classList.remove('swap');
      if (pop) { void cap.offsetWidth; cap.classList.add('pop'); }
    }, 230);
  }
  // he says something short in his bubble
  function quip(text) { if (!tag) return; sayLine(text); T.until = now() + 1.4; }
  function touched() { P.lastTouch = now(); P.nudged = false; P.show = 0; }
  function wake() {
    const t = now();
    P.asleep = false; touched();
    setAgentState('idle'); T.until = -1;
    surprise(t); quip('Huh? I\u2019m up!');
    setCap(...CAP_HOME);
  }
  // every hard spin pays out
  mascot.onSpun = (e) => {
    if (!big) return;
    const t = now();
    touched();
    P.spins++; P.lastSpin = t;
    P.recent = P.recent.filter((x) => t - x < 12); P.recent.push(t);
    const n = P.spins;
    if (n % 5 === 0) {
      confetti(48); P.twirlAt = t + 0.75;
      setCap(`${n} spins!`, n === 5 ? 'Bonus twirl unlocked' : n === 10 ? 'He\u2019s your biggest fan now' : 'You\u2019re on a roll', true);
    } else if (e.extra > 0) {
      confetti(14);
      setCap('Okay\u2026 okay\u2026', 'he needs a second', true);
    } else {
      confetti(26);
      setCap(n === 1 ? '1 spin' : `${n} spins`, REWARDS[(n - 1) % REWARDS.length], true);
    }
  };
  // press and hold: he squishes; let go: boing
  function boing() {
    const t = now(), k = B.press;
    B.spring.x -= k * 20; B.press = 0; // the squash hands over to his jelly spring, which overshoots tall
    B.setExpression('happy', t, 0.1);
    oneShot = { id: 'boing', until: t + 1.1 };
    if (k > 0.5 && !reduced) { mascot.hop(0.2 + 0.25 * k); quip(k > 0.9 ? 'Boing!' : 'Boing'); }
  }
  const BOOPS = [
    (t) => { B.setExpression('happy', t, 0.1); quip('Boop!'); return 1.0; },
    (t) => { surprise(t); quip('Oh! Hi!'); return 1.25; },
    (t) => { mascot.nod(); quip('Yes?'); return 1.1; },
    (t) => { B.setExpression('wink', t, 0.12); quip('Hehe'); return 1.0; },
  ];
  function bigTap(e) {
    const t = now();
    P.taps = P.taps.filter((x) => t - x < 1.3); P.taps.push(t);
    if (mascot.roll || !canRoll()) return;
    if (t - P.giggleAt < 1.5) { P.giggleAt = t - 0.25; oneShot = { id: 'tickle', until: t + 1.4 }; return; } // more tickling: more giggles
    takeHold(); // (cuts short the last tap's little move, so quick taps all land)
    if (P.taps.length >= 4) { // tickles
      P.taps = []; P.giggleAt = t;
      B.setExpression('happy', t, 0.1); quip('Hehe, that tickles!');
      oneShot = { id: 'tickle', until: t + 1.6 };
      return;
    }
    if (t < pokeUntil) return;
    // where did you tap him?
    const eye = B.eyeEls.some((el) => {
      if (+el.getAttribute('opacity') < 0.5) return false;
      const r = el.getBoundingClientRect(), m = 0.12 * Math.max(r.width, r.height);
      return e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m;
    });
    const dy = (e.clientY - mascot.y) / mascot.radius;
    let dur;
    if (eye) { B.blink(t); B.setExpression('suspicious', t, 0.15); shake(); quip('Hey! Not the eyes'); dur = 1.5; }
    else if (dy < -0.55) { B.kick(-60); B.setExpression('excited', t, 0.08); quip('Bonk!'); dur = 0.8; }
    else { B.kick(-28); dur = BOOPS[P.boop++ % BOOPS.length](t); }
    oneShot = { id: 'tap', until: t + dur };
    pokeUntil = t + Math.min(dur, 0.5);
  }
  // petting with the mouse: stroke him without pressing
  let petLast = null;
  addEventListener('pointermove', (e) => {
    if (!big || e.pointerType !== 'mouse' || e.buttons || !onHim(e)) { petLast = null; return; }
    if (petLast) P.pet += Math.hypot(e.clientX - petLast.x, e.clientY - petLast.y);
    petLast = { x: e.clientX, y: e.clientY };
    touched();
  });
  // confetti: dots, pills and sparkles burst from behind his head, fall and fade
  const fx = document.getElementById('fx'), parts = [];
  const FX_COLORS = ['body', '#0d0d10', '#ff8a1f', '#2496e8', 'body', '#ffd23f']; // body: his colour
  function confetti(n) {
    if (reduced || !fx) return;
    const R = mascot.radius, cx = mascot.x, top = mascot.y - R * 0.85;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 520 + Math.random() * 640;
      const kind = i % 3, s = 4.5 + Math.random() * 4.5;
      const el = document.createElementNS('http://www.w3.org/2000/svg', kind === 2 ? 'path' : kind === 1 ? 'rect' : 'circle');
      if (kind === 0) el.setAttribute('r', (s * 0.85).toFixed(1));
      else if (kind === 1) { el.setAttribute('x', -s * 0.45); el.setAttribute('y', -s * 1.2); el.setAttribute('width', s * 0.9); el.setAttribute('height', s * 2.4); el.setAttribute('rx', s * 0.45); }
      else { const k = s * 1.5; el.setAttribute('d', `M0 ${-k}Q0 0 ${k} 0Q0 0 0 ${k}Q0 0 ${-k} 0Q0 0 0 ${-k}Z`); }
      const fc = FX_COLORS[i % FX_COLORS.length];
      el.setAttribute('fill', fc === 'body' ? B.colors.body : fc);
      fx.appendChild(el);
      parts.push({ el, x: cx + (Math.random() - 0.5) * R * 1.1, y: top + Math.random() * R * 0.35, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: Math.random() * 360, vr: (Math.random() - 0.5) * 900, age: -Math.random() * 0.08, life: 1.4 + Math.random() * 0.8 });
    }
  }
  function updateFx(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age > p.life) { p.el.remove(); parts.splice(i, 1); continue; }
      if (p.age < 0) { p.el.setAttribute('opacity', 0); continue; }
      p.vy += 1500 * dt; p.vx *= Math.exp(-dt * 1.4); p.vy *= Math.exp(-dt * 0.5);
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      const o = clamp((p.life - p.age) / 0.35), sc = clamp(p.age / 0.1);
      p.el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r.toFixed(0)}) scale(${sc.toFixed(2)})`);
      p.el.setAttribute('opacity', o.toFixed(2));
    }
  }
  // the spin screen, every frame
  function updateBig(t, dt) {
    updateFx(dt);
    if (!big) { B.press = 0; mascot.dizzyExtra = 0; return; }
    // spun again and again (a third time within 12 s): he stays dizzy longer
    mascot.dizzyExtra = P.recent.filter((x) => t - x < 12).length >= 2 ? 1.1 : 0;
    // press and hold: squish
    if (press && !press.drag && !press.squish && t - press.at > 0.16 && canRoll() && !P.asleep) {
      press.squish = true; takeHold(); B.setExpression('excited', t, 0.15);
    }
    const sq = press && press.squish && !press.drag ? 1 : 0;
    B.press += (sq - B.press) * (1 - Math.exp(-dt * (sq ? 5 : 12)));
    if (B.press < 1e-3 && !sq) B.press = 0;
    // tickled: a giggle (quick little jiggles and bounces)
    const gg = t - P.giggleAt;
    if (gg < 1.5) {
      B.deform.ox += Math.sin(gg * Math.PI * 2 * 8) * 4.5 * (1 - gg / 1.5);
      const k = Math.floor(gg / 0.19);
      if (k !== P.gk) { P.gk = k; B.kick(-12); }
    }
    // petted
    P.pet *= Math.exp(-dt * 1.3);
    if (P.pet > mascot.radius * 3 && t > P.petCool && !mascot.busy && !oneShot && !P.asleep && agent.id === 'idle') {
      P.pet = 0; P.petCool = t + 4;
      B.setExpression('happy', t, 0.2); B.kick(-10); quip(Math.random() < 0.5 ? 'Mmm, nice' : 'Aww');
      oneShot = { id: 'pet', until: t + 1.8 };
    }
    // the bonus twirl
    if (P.twirlAt && t > P.twirlAt && !mascot.busy) { P.twirlAt = 0; B.setExpression('excited', t, 0.1); oneShot = { id: 'twirl', until: t + 1.4 }; mascot.spin(1); confetti(18); }
    // after a while, back to inviting another spin
    if (P.spins && t - P.lastSpin > 8 && !P.asleep && !mascot.roll) setCap('Give him another spin', P.spins === 1 ? '1 spin so far' : `${P.spins} spins so far`);
    // left alone: a reminder, then a nap
    const idle = t - P.lastTouch, calm = agent.id === 'idle' && !mascot.busy && !oneShot && !press;
    if (calm && idle > 11 && !P.nudged) {
      P.nudged = true; stopIdleClip();
      lookAt([[0, 0, 16], [1.1, null]]); quip('Psst\u2026 like this!');
      setCap(capK.textContent, capM.textContent, true);
      if (!reduced) P.show = t + 1.4; // and shows you how
    }
    // he spins himself: when the spin screen opens, and when he shows you how
    if (P.show && t > P.show && agent.id === 'idle' && !mascot.busy && !press && canRoll()) { P.show = 0; oneShot = null; takeHold(); mascot.spinDemo(); }
    if (calm && idle > 30 && !P.asleep && !reduced) {
      P.asleep = true; stopIdleClip();
      setAgentState('asleep'); T.until = -1; quip('Zzz');
      setCap('Shh\u2026 he\u2019s napping', 'tap him to wake him up');
    }
  }

  // ---- mini Buddy in the header: the compact version, mirroring the big one (state, face, badge,
  // looks, blinks, nods and spins). It draws every other frame, which is plenty at that size.
  const miniSvg = document.getElementById('mini');
  const mini = miniSvg ? new window.Buddy(miniSvg, { compact: true, wander: 0.5, float: false }) : null;
  const M = { look: null, badge: null, ts: null, n: 0, dt: 0 };
  if (mini) mini.form = B.form;
  // (and the one in the tuck-away pill)
  const nminiSvg = document.getElementById('nmini');
  const nmini = nminiSvg ? new window.Buddy(nminiSvg, { compact: true, wander: 0.5, float: false }) : null;
  if (nmini) nmini.form = B.form;

  // ---- his colour: lime (his own) or blue, the switch at the top right (or ?color=blue). Remembered.
  const colorSw = document.getElementById('colorsw');
  const savedColor = (() => { try { return localStorage.getItem('buddy-color'); } catch (e) { return null; } })();
  function setColor(name, save = true) {
    name = name === 'blue' ? 'blue' : 'lime';
    B.setTheme(name);
    if (mini) mini.setTheme(name);
    if (nmini) nmini.setTheme(name);
    if (mascot.spitEl) mascot.spitEl.setAttribute('fill', B.colors.body);
    document.body.classList.toggle('theme-blue', name === 'blue');
    if (colorSw) colorSw.setAttribute('aria-checked', name === 'blue');
    if (save) try { localStorage.setItem('buddy-color', name); } catch (e) { /* private mode */ }
  }
  setColor(/[?&]color=blue\b/.test(location.search) ? 'blue' : savedColor, false);
  if (colorSw) colorSw.addEventListener('click', (e) => { e.stopPropagation(); setColor(B.theme === 'blue' ? 'lime' : 'blue'); colorSw.blur(); });
  // the mirrors: the header's mini Buddy, and the one in the tuck-away pill (updated only while it shows)
  const MIRRORS = [[mini, M], [nmini, { look: null, badge: null, ts: null, n: 1, dt: 0, when: () => notch.classList.contains('on') }]];
  function updateMini(t, dt) {
    for (const [m, S] of MIRRORS) if (m && (!S.when || S.when())) mirror(m, S, t, dt);
  }
  function mirror(mini, M, t, dt) {
    M.dt += dt;
    if (++M.n % 2) return;
    if (mini.state !== B.state) mini.setState(B.state, t);
    else if (M.ts !== B.tState && B.state !== 'idle') mini.restart(t);
    M.ts = B.tState;
    if (mini.expr !== B.expr) mini.setExpression(B.expr.id, t);
    const bc = B.badge && B.badge.on ? B.badge.color : null;
    if (bc !== M.badge) { mini.setBadge(bc, t); M.badge = bc; }
    if (B.look !== M.look) { M.look = B.look; mini.setLook(B.look.mix ? B.look : null, t, B.lookMorph); }
    if (mini.accessory !== B.accessory) mini.setAccessory(B.accessory, t, false);
    const k = mascot.roll ? 'spin' : mascot.act && mascot.act.kind; // (travel moves tumble the face: the mini keeps his upright)
    mini.blinkAt = B.blinkAt; mini.spin = k === 'spin' || k === 'nod' || k === 'hop' ? B.spin : null; mini.eyeOpen = B.eyeOpen;
    mini.deform.ox = B.deform.ox * 0.5; mini.deform.rot = B.deform.rot * 0.6; mini.deform.oy = B.deform.oy * 0.3;
    mini.breath = B.breath;
    mini.update(t, M.dt); M.dt = 0;
  }

  // ---- speech bubble over his head (like a thought coming out of him): only when there are words
  // to read, what he says, or what he needs from you (see NEEDS_TEXT). While he Speaks it types
  // his words in one by one. Your own app can make him say anything: buddySay('Hi, Sam!').
  const tag = document.getElementById('tag');
  const bub = tag && tag.querySelector('.bub'), txt = tag && tag.querySelector('.txt');
  const canHover = matchMedia('(hover: hover)').matches;
  const T = { until: -1, on: false, top: null, n: 0, key: '', say: null, keep: false };
  const LINES = ['Hi there!', 'What can I take off your plate?', 'I can write, plan and fix things.', 'Just tell me what you need.'];
  let lineN = 0;
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // swap the bubble's content; the bubble springs to its new size around it
  function fit(html) {
    const w0 = bub.offsetWidth, h0 = bub.offsetHeight;
    bub.style.width = ''; bub.style.height = '';
    txt.classList.remove('out');
    if (typeof html === 'function') html(); else if (html != null) txt.innerHTML = html;
    snug();
    if (!T.on || reduced) return;
    const w1 = bub.offsetWidth, h1 = bub.offsetHeight;
    if (Math.abs(w1 - w0) < 1 && Math.abs(h1 - h0) < 1) return;
    bub.style.width = w0 + 'px'; bub.style.height = h0 + 'px';
    void bub.offsetWidth;
    bub.style.width = w1 + 'px'; bub.style.height = h1 + 'px';
  }
  // on two or more lines, the narrowest width that keeps the same number of lines: even lines,
  // and the bubble hugs the text
  function snug() {
    txt.style.width = '';
    const h = txt.offsetHeight, line = parseFloat(getComputedStyle(txt).lineHeight) || 19;
    if (h < line * 1.5) return;
    let lo = 40, hi = txt.offsetWidth;
    while (hi - lo > 2) { const mid = (lo + hi) >> 1; txt.style.width = mid + 'px'; if (txt.offsetHeight > h) lo = mid; else hi = mid; }
    txt.style.width = hi + 'px';
  }
  function statusHtml(a) {
    const dot = a.badge ? `<i class="tag-dot" style="background:${a.badge}"></i>` : '';
    const ell = a.live && a.id !== 'speaking' ? '<span class="ell"><i></i><i></i><i></i></span>' : '';
    return `${dot}<span class="w">${esc(a.status || a.label)}</span>${ell}`;
  }
  // the bubble is only for words: while he speaks (or says a line), and for states that need you
  // to read something (he's stuck, has a question, needs permission, hit an error, is paused,
  // has a new message or a warning).
  // Everything else he shows with his body alone, no bubble.
  const NEEDS_TEXT = new Set(['blocked', 'attention', 'question', 'locked', 'error', 'paused', 'message', 'warning']);
  function showTag(a) {
    if (!tag) return;
    if (a.id !== 'speaking') T.say = null;
    if (a.id === 'speaking') { T.keep = true; if (!T.say) sayLine(); T.until = now() + 2.8; return; }
    if (!NEEDS_TEXT.has(a.id)) { T.keep = false; T.key = ''; T.until = -1; return; }
    T.keep = true;
    const key = a.id + '|' + (a.status || a.label);
    if (key !== T.key) { T.key = key; fit(statusHtml(a)); }
    T.until = now() + 2.8;
  }
  // he says a line: the words type in one by one, then it clears (Speaking goes on to the next line)
  function sayLine(text) {
    const own = text != null;
    T.say = { words: String(own ? text : LINES[lineN++ % LINES.length]).split(/\s+/), i: 0, next: now() + 0.15, own, doneAt: null };
    T.key = '';
    fit('');
  }
  window.buddySay = (text) => { if (!tag) return; sayLine(text); T.until = now() + 1e9; };
  function runSay(t) {
    const S = T.say;
    if (!S) return;
    if (S.i < S.words.length) {
      if (t < S.next) return;
      const w = S.words[S.i++];
      const span = `<span class="w">${esc(w)}</span>`;
      fit(() => txt.insertAdjacentHTML('beforeend', (S.i > 1 ? ' ' : '') + span)); // only the new word animates in
      // a beat longer after a comma or the end of a sentence, like the speech rhythm
      S.next = t + 0.2 + Math.min(0.12, w.length * 0.018) + (/[,.!?]$/.test(w) ? 0.22 : 0);
      if (S.i === S.words.length) S.doneAt = t;
      return;
    }
    const hold = S.own ? 3.2 : 1.7;
    if (t > S.doneAt + hold && !S.out) { S.out = true; txt.classList.add('out'); }
    if (t > S.doneAt + hold + 0.24) {
      if (S.own) { T.say = null; T.until = big ? -1 : t + 0.5; T.key = ''; if (!big) showTag(agent); }
      else if (agent.id === 'speaking') sayLine();
      else T.say = null;
    }
  }
  function updateTag(t) {
    if (!tag) return;
    runSay(t);
    const R = mascot.radius, k = mascot.act && mascot.act.kind;
    const travelling = k === 'walk' || k === 'enter' || k === 'catch' || k === 'pop' || !!mascot.roll;
    const on = (T.keep || T.say || t < T.until) && !travelling && mascot.layer.style.visibility !== 'hidden';
    if (on !== T.on) {
      T.on = on; tag.classList.toggle('on', on);
      if (on) { T.top = null; bub.style.width = ''; bub.style.height = ''; }
    }
    if (!on) return;
    // how far up his drawing reaches (symbols above his head...), measured now and then
    if (T.top == null || ++T.n % 8 === 0) {
      const bb = mascot.layer.getBBox(), top = Math.max(R * 1.05, -bb.y * (R * mascot.scale) / 100);
      T.top = T.top == null ? top : T.top + (top - T.top) * 0.5;
    }
    tag.style.transform = `translate(${mascot.x.toFixed(1)}px, ${(mascot.y - T.top - 6).toFixed(1)}px)`;
    // near an edge (the corner peek) the bubble slides back in on screen; its tail stays over his head
    const hw = bub.offsetWidth / 2, dx = clamp(mascot.x, hw + 10, Math.max(hw + 10, innerWidth - hw - 10)) - mascot.x;
    const ml = Math.abs(dx) > 0.5 ? dx.toFixed(1) + 'px' : '';
    if (bub.style.marginLeft !== ml) bub.style.marginLeft = ml;
  }

  // ---- where he lives on the page. Home: anywhere you send him. Or (Motion tab):
  //   Tuck away     he flies up into a little dark pill at the top and stays there, tiny. When something
  //                 needs you (a question, an error, done...) he pops out under it, and tucks back after.
  //                 Tap the pill and it opens into a small workspace: what he's doing, for how long,
  //                 and Pause / Stop.
  //   Corner peek   he leans in from the right edge, half out of view, watching
  //   Cursor buddy  he follows your pointer around, trailing a little behind it on a soft spring
  const PL = { mode: 'home', out: false, vx: 0, vy: 0 };
  const EMERGE = new Set(['blocked', 'attention', 'question', 'locked', 'error', 'done', 'message', 'warning', 'gotit', 'celebrate', 'workback', 'handback', 'speaking']);
  const NOTCH_R = 15; // his size inside the pill, in px
  const notchAt = () => ({ x: innerWidth / 2, y: 12 + 19 });
  function showHim(on) { mascot.layer.style.visibility = on ? '' : 'hidden'; notch.classList.toggle('has', !on); }
  function tuckIn() {
    PL.out = false;
    const n = notchAt();
    notch.classList.add('on');
    mascot.shrink = NOTCH_R / mascot.radius;
    if (mascot.layer.style.visibility === 'hidden') return Promise.resolve();
    if (B.state !== agent.state && !oneShot) B.setState(agent.state, now());
    return mascot.glide(n.x, n.y, 0.55).then(() => { if (PL.mode === 'tuck' && !PL.out) showHim(false); });
  }
  // out of the pill and down under it (then the state's own move, e.g. Done's catch)
  function emerge() {
    if (notch.classList.contains('open')) return Promise.resolve(false);
    const n = notchAt(), R = mascot.radius;
    if (!PL.out) { mascot.set(n.x, n.y); mascot.shrinkNow = NOTCH_R / R; }
    PL.out = true; showHim(true);
    mascot.shrink = 1;
    return mascot.glide(n.x, n.y + 26 + R * 2.4, 0.5).then(() => true);
  }
  function peekSpot() {
    const R = mascot.radius, dockTop = dock.getBoundingClientRect().top;
    return { x: innerWidth - R * 0.42, y: clamp(dockTop - R * 1.5, 64 + R * 2.2, innerHeight * 0.62) };
  }
  function setPlace(mode) {
    if (big || SUMMON.on) return false;
    if (mode === PL.mode) mode = 'home';
    const prev = PL.mode;
    PL.mode = mode;
    for (const id of ['tuck', 'peek', 'cursor']) { const c = chips.move.get(id); if (c) c.classList.toggle('on', id === mode); }
    if (prev === 'tuck') { notch.classList.remove('on', 'open', 'has'); mascot.layer.style.visibility = ''; }
    mascot.tilt = 0; mascot.shrink = 1; PL.vx = PL.vy = 0;
    stopIdleClip();
    if (mascot.act && mascot.act.kind !== 'blink') mascot.set(mascot.x, mascot.y);
    if (mode === 'tuck') {
      if (prev === 'tuck') return true;
      if (EMERGE.has(agent.id)) { notch.classList.add('on'); mascot.shrink = 1; PL.out = true; const n = notchAt(); mascot.glide(n.x, n.y + 26 + mascot.radius * 2.4, 0.6); }
      else tuckIn();
    } else if (mode === 'peek') {
      const p = peekSpot();
      mascot.tilt = -22;
      mascot.glide(p.x, p.y, 0.75).then(() => { if (PL.mode === 'peek') { B.blink(now()); B.kick(-14); } });
    } else if (mode === 'home' && prev !== 'cursor') {
      if (prev === 'tuck' && !PL.out) { const n = notchAt(); mascot.set(n.x, n.y); mascot.shrinkNow = NOTCH_R / mascot.radius; }
      const h = home(); travel(h.x, h.y);
    }
    PL.out = false;
    return mode !== 'home';
  }
  // a state changes while he is tucked away: out he comes when it needs you, back in when it doesn't
  function placeFor(a) {
    if (PL.mode !== 'tuck') return false;
    if (EMERGE.has(a.id)) {
      if (PL.out && !mascot.moving) return false;
      emerge().then((ok) => { if (ok && agent === a && a.enter && !reduced) a.enter(); });
      return true;
    }
    if (PL.out) tuckIn();
    return false;
  }
  // the workspace: the pill opens; its buttons pause / resume and stop him
  notch.addEventListener('pointerdown', (e) => e.stopPropagation());
  notch.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest('button');
    if (!b) { if (!notch.classList.contains('open')) openWorkspace(true); return; }
    const w = b.dataset.ws;
    if (w === 'close') openWorkspace(false);
    else if (w === 'pause') setAgentState(agent.id === 'paused' ? (resumeTo === 'paused' ? 'idle' : resumeTo) : 'paused');
    else if (w === 'stop') setAgentState('stopped');
  });
  function openWorkspace(on) {
    if (on && PL.out) { mascot.set(mascot.x, mascot.y); tuckIn(); }
    notch.classList.toggle('open', on);
  }
  const wsTime = document.getElementById('wsTime'), wsStatus = document.getElementById('wsStatus'), wsPause = notch.querySelector('[data-ws="pause"]');
  function updatePlace(t, dt) {
    if (notch.classList.contains('open')) {
      const s = Math.max(0, Math.floor(t - agentAt)), tx = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      if (wsTime.textContent !== tx) wsTime.textContent = tx;
      const st = agent.status || agent.label;
      if (wsStatus.textContent !== st) wsStatus.textContent = st;
      const pz = agent.id === 'paused' ? 'Resume' : 'Pause';
      if (wsPause.textContent !== pz) wsPause.textContent = pz;
    }
    // cursor buddy: a soft spring toward a spot just below-right of your pointer; he leans into the
    // way he is going and squashes a touch when he stops
    if (PL.mode === 'cursor' && pointer && !mascot.act && !mascot.roll && !press) {
      const R = mascot.radius, tx = clamp(pointer.x + R * 1.5, R * 1.2, innerWidth - R * 1.2), ty = clamp(pointer.y + R * 1.6, 64 + R * 1.4, innerHeight - R * 1.3);
      const k = 38, c = 10.5;
      PL.vx += ((tx - mascot.x) * k - PL.vx * c) * dt; PL.vy += ((ty - mascot.y) * k - PL.vy * c) * dt;
      mascot.x += PL.vx * dt; mascot.y += PL.vy * dt;
      mascot.tilt = clamp(PL.vx * 0.018, -14, 14);
      const sp = Math.hypot(PL.vx, PL.vy);
      B.deform.stretch = 1 + clamp(sp / 4000, 0, 0.12); B.deform.stretchAngle = Math.atan2(PL.vy, PL.vx) * 180 / Math.PI;
    }
  }

  // Notice & bounce in: he pops up off to one side, notices the app (a little start, looking at it),
  // then bounces over to his place in a few springy hops
  function noticeBounce() {
    if (big || SUMMON.on || mascot.roll) return;
    if (PL.mode !== 'home') setPlace('home');
    stopIdleClip(); oneShot = null;
    if (agent.id !== 'idle') setAgentState('idle');
    const h = home(), R = mascot.radius, side = Math.random() < 0.5 ? -1 : 1;
    const p = safe(h.x + side * Math.min(innerWidth * 0.32, R * 7), h.y - Math.min(innerHeight * 0.18, R * 2.2));
    mascot.set(p.x, p.y);
    mascot.popIn(p.x, p.y).then(() => {
      const t = now(), dir = Math.sign(h.x - p.x) || 1;
      B.setExpression('surprised', t, 0.08); B.kick(-25);
      B.setLook({ yaw: 20 * dir, pitch: -6, wander: 0 }, t, 0.25);
      oneShot = { id: 'notice', until: t + 1.6 };
      setTimeout(() => {
        B.setExpression(agent.expr, now(), 0.2);
        mascot.hopTo(h.x, h.y, 3).then(() => { B.setLook(null, now(), 0.4); B.setExpression('happy', now(), 0.1); oneShot = { id: 'landed', until: now() + 0.9 }; });
      }, 750);
    });
  }

  // ---- hover label (what he's doing, under him while your mouse is on him) and his name tag
  const hoverEl = document.getElementById('hoverlbl'), nameEl = document.getElementById('nametag');
  const NT = { on: false };
  try { const n = JSON.parse(localStorage.getItem('buddy-name') || 'null'); if (n) { nameEl.querySelector('.nm').textContent = n.name; nameEl.querySelector('.tt').textContent = n.title; NT.on = !!n.on; } } catch (e) { /* fine */ }
  nameEl.classList.toggle('on', NT.on);
  if (chips.looks.get('name')) chips.looks.get('name').classList.toggle('on', NT.on);
  wear((() => { try { return localStorage.getItem('buddy-acc') || null; } catch (e) { return null; } })(), false);
  const saveName = () => { try { localStorage.setItem('buddy-name', JSON.stringify({ name: nameEl.querySelector('.nm').textContent, title: nameEl.querySelector('.tt').textContent, on: NT.on })); } catch (e) { /* private mode */ } };
  nameEl.addEventListener('pointerdown', (e) => e.stopPropagation());
  nameEl.addEventListener('dblclick', (e) => {
    const f = e.target.closest('.nm, .tt') || nameEl.querySelector('.nm');
    f.contentEditable = 'true'; f.focus();
    const r = document.createRange(); r.selectNodeContents(f); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
  });
  for (const f of nameEl.querySelectorAll('.nm, .tt')) {
    f.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); f.blur(); } });
    f.addEventListener('blur', () => { f.contentEditable = 'false'; if (!f.textContent.trim()) f.textContent = f.classList.contains('nm') ? 'Buddy' : 'Chief of Staff'; saveName(); });
  }
  // from your own code: buddyName('Buddy', 'Chief of Staff') (shows the tag), buddyName(null) hides it
  window.buddyName = (name, title) => {
    if (name == null) { setNameTag(false); return; }
    nameEl.querySelector('.nm').textContent = name; if (title != null) nameEl.querySelector('.tt').textContent = title;
    setNameTag(true);
  };
  function setNameTag(on) { NT.on = on; nameEl.classList.toggle('on', on); const c = chips.looks.get('name'); if (c) c.classList.toggle('on', on); saveName(); return on; }
  const HV = { on: false, txt: '' };
  function updateLabels(t) {
    const R = mascot.radius * mascot.shrinkNow * (mascot.scale || 1), seen = mascot.layer.style.visibility !== 'hidden' && mascot.x > -R && mascot.x < innerWidth + R;
    let y = mascot.y + R * 1.12 + 6 + Math.min(0, B.deform.oy) * R / 100; // (up with him when he hops)
    if (NT.on) {
      const show = seen && !big && !SUMMON.on;
      nameEl.style.visibility = show ? '' : 'hidden';
      if (show) nameEl.style.transform = `translate(${mascot.x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      y += 30;
    }
    const near = canHover && pointer && t - pointer.t < 4 && Math.hypot(pointer.x - mascot.x, pointer.y - mascot.y) < R * 1.25;
    const on = !!near && seen && !T.on && !press && !mascot.moving && !big && !SUMMON.on;
    if (on) {
      const tx = statusText(t);
      if (tx !== HV.txt) { HV.txt = tx; hoverEl.textContent = tx; }
      hoverEl.style.transform = `translate(${mascot.x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    if (on !== HV.on) { HV.on = on; hoverEl.classList.toggle('on', on); }
    // the status line counts up for timed states
    if (agent.timer) { const s = statusText(t); if (s !== statusKey) { statusKey = s; statusEl.querySelector('b').textContent = s; } }
  }

  // ---- loop
  // ---- Summon, recreated frame by frame from the reference clip (60 fps, clip frames 190..486; the
  // rig's 'summon' state does his eyes and hands on the same clock). The page dims; he rises from the
  // bottom edge as a giant dome as wide as the screen and over half its height, looks right, then
  // left, then at you and winks (the dome sinks a little meanwhile). Right after the wink the dome
  // gives a little lift and dives straight back down out of sight, and he swoops in at once with his
  // jumping entry (mascot.enter, the same entrance as when the page opens) while the page brightens.
  // One move, no cut. His eyes are replayed off the clip frame by frame (rig: SUMMON_FACE), drawn as his own eyes ('summon') or as the clip's ('summonClip').
  const SUM = {
    rise: [[205, 0], [207, 0.237], [210, 0.56], [213, 0.706], [216, 0.817], [219, 0.891], [222, 0.944], [225, 0.97], [228, 0.99], [234, 1]],
    sink: [[255, 1], [258, 0.957], [261, 0.92], [264, 0.891], [267, 0.87], [270, 0.855], [273, 0.851], [276, 0.855]],
    dim: [[190, 0], [192, 0.29], [194, 0.45], [196, 0.58], [198, 0.64], [200, 0.67], [202, 0.68]], // it lifts from the dive on (DIVE)
  };
  // the dive: from clip frame DIVE.f0 the dome lifts a touch, then plunges out of the bottom edge
  // (an ease-in-back over DIVE.n frames); the page starts brightening as it goes (over DIVE.fade s)
  const DIVE = { ...window.BuddyRig.SUMMON_DIVE, fade: 1.2 };
  const tab = (rows, f, j = 1) => {
    if (f <= rows[0][0]) return rows[0][j];
    for (let i = 1; i < rows.length; i++) if (f <= rows[i][0]) { const a = rows[i - 1], b = rows[i]; return a[j] + ((b[j] - a[j]) * (f - a[0])) / (b[0] - a[0]); }
    return rows[rows.length - 1][j];
  };
  const sumDim = document.createElement('div'); sumDim.className = 'sumdim'; document.body.appendChild(sumDim);
  const SUMMON = { on: false, t0: 0 };
  // shape: 'his' (his own eyes) or 'clip' (the clip's plain rounded eyes)
  function summon(shape = 'his') {
    if (SUMMON.on || reduced) return;
    if (PL.mode !== 'home') setPlace('home');
    if (big) { setBig(false); chips.move.get('big').classList.remove('on'); }
    if (agent.id !== 'idle') setAgentState('idle');
    stopIdleClip(); oneShot = null; pending = null; autoNext = null;
    B.spin = null; mascot.roll = null; B.deform.smear = 0;
    const t = now();
    SUMMON.on = true; SUMMON.t0 = t; SUMMON.home = home(); SUMMON.fadeUntil = 0;
    mascot.act = { kind: 'summon', t0: t, dur: 1e9, ax: mascot.x, ay: mascot.y };
    mascot.sway = 0; mascot.breath = 0;
    B.setExpression('neutral', t); B.setState(shape === 'clip' ? 'summonClip' : 'summon', t);
    document.body.classList.add('summoning');
    T.until = -1; T.say = null;
  }
  window.buddySummon = summon;
  // the dome has dived out of sight: he swoops straight back in with his jumping entry
  function jumpHome() {
    SUMMON.on = false;
    mascot.act = null; mascot.radius = radiusNow();
    const p = home();
    setAgentState('idle');
    B.spin = null; B.deform.smear = 0;
    mascot.enter(p.x, p.y);
  }
  function runSummon(t, dt) {
    const f = 190 + (t - SUMMON.t0) * 60, W = innerWidth, H = innerHeight;
    if (f >= DIVE.f0 + DIVE.n) { jumpHome(); return; }
    if (f < DIVE.f0) sumDim.style.opacity = tab(SUM.dim, f).toFixed(3);
    else if (!SUMMON.fadeUntil) { SUMMON.fadeAt = t; SUMMON.fadeUntil = t + DIVE.fade; }
    // the dome: a circle through the screen's bottom corners, its top 58% of the way up, as in the clip
    // (on a narrow screen the dome is wider than the screen, so it still stands half its height and
    // the notch under his tail stays below the edge)
    const hMax = Math.min(H * 0.58, W), cw = Math.max(W, hMax * 1.6), Rd = (cw * cw) / 4 / (2 * hMax) + hMax / 2;
    let x = W / 2, R = Rd;
    let h = hMax * tab(SUM.rise, f) * (f > 255 ? tab(SUM.sink, f) : 1);
    if (f >= DIVE.f0) {
      const u = clamp((f - DIVE.f0) / DIVE.n), c = DIVE.c;
      h *= 1 - u * u * ((c + 1) * u - c);
    }
    let y = H - h + Rd;
    if (f < 205) {
      // (he was on the page: he drops out of sight as it dims)
      const u = clamp((f - 190) / 11), Rh = radiusNow();
      x = SUMMON.home.x; y = SUMMON.home.y + Rh * 0.4 * u * u;
      R = Rh * (1 - u * u * u);
    }
    mascot.x = x; mascot.y = y; mascot.radius = Math.max(R, 0.5);
    mascot.act.ax = x; mascot.act.ay = y;
  }

  function frame(t, dt) {
    if (SUMMON.on) runSummon(t, dt);
    if (SUMMON.fadeUntil) {
      const u = clamp((t - SUMMON.fadeAt) / (SUMMON.fadeUntil - SUMMON.fadeAt));
      sumDim.style.opacity = (0.68 * (1 - window.BuddyRig.Ease.inOutSine(u))).toFixed(3);
      if (u >= 1) { SUMMON.fadeUntil = 0; document.body.classList.remove('summoning'); }
    }
    // states: one-shots fall back to the agent state, agent states loop while held
    if (oneShot && t > oneShot.until) { oneShot = null; B.setState(agent.state, t); B.setExpression(agent.expr, t); }
    if (pending && t >= pending.at) { B.setState(pending.state, t); pending = null; }
    if (autoNext && t >= autoNext.at && !mascot.busy && !oneShot && !pending) {
      const n = autoNext; autoNext = null;
      setAgentState(n.id);
      if (n.leave && !reduced) n.leave();
    }
    runIdleLife(t);
    feedMic(t);
    // big: he glides up to the middle for the symbols and back down to his seat after
    if (big && !mascot.act) {
      const p = bigSpot(), k = 1 - Math.exp(-5 * dt);
      mascot.x += (p.x - mascot.x) * k; mascot.y += (p.y - mascot.y) * k;
      mascot.radius += (radiusNow() - mascot.radius) * k;
    }
    if (big) cap.classList.toggle('hide', agent.id !== 'idle' && agent.id !== 'asleep');
    // error shake: a quick damped side-to-side (body and eyes together)
    const sa = t - shakeAt;
    B.deform.ox = sa < 0.9 ? Math.sin(sa * Math.PI * 2 * 6) * 7 * Math.exp(-sa * 4) : 0;
    updateBig(t, dt);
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
    if (lookScript) {
      // an idle clip is steering his eyes
    } else if (mascot.moving) {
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
    if (roam && PL.mode === 'home' && !mascot.busy && t > roamAt) { walkSomewhere(); roamAt = t + 3 + Math.random() * 4; }
    updatePlace(t, dt);
    mascot.update(t, dt);
    updateMini(t, dt);
    updateTag(t);
    updateLabels(t);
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
      if (big) { mascot.set(p.x, p.y); mascot.popIn(); if (!reduced) P.show = now() + 0.5; } else mascot.enter(p.x, p.y, now() + 0.1);
      mascot.layer.style.visibility = '';
    });
  }
  setAgentState('idle'); T.until = -1; T.keep = false; // no label for the first state, he is still on his way in
  mark('face', 'neutral');
  // draws only while he can be seen; a hidden tab (or an embed scrolled away) costs nothing
  window.BuddyLoop(frame, stage);
})();
