// =====================================================================
// 11n. INTERFACE: a title that is the place itself, a pause menu, two languages, line icons cut like the gate
// =====================================================================
const STR = {
  en: { title: 'Lantern of the Drowned Canyon', begin: 'Begin', paused: 'Paused', resume: 'Resume', options: 'Options', back: 'Back', graphics: 'Graphics', high: 'High', medium: 'Medium', low: 'Low', volume: 'Volume', controls: 'Controls', shake: 'Camera shake', lamp: 'Light indicator', on: 'On', off: 'Off', language: 'Language', move: 'Move', attack: 'Strike', roll: 'Roll', dash: 'Ember Dash', steps: 'Show the way', pause: 'Pause', slow: 'Walk slowly', stick: 'Left stick', drag: 'Drag anywhere', click: 'Click', space: 'Space', shift: 'Shift', enter: 'Enter', wait: 'The next place is being carved', light: 'Light', kindle: 'Strike a fire bowl. Its shield will break.', heart: 'Strike its heart!', end1: 'The Gatekeeper was never keeping you in.', end2: 'It was keeping this asleep.', end3: 'And you lit its way.' },
  ar: { title: 'فانوس الوادي الغارق', begin: 'ابدأ', paused: 'توقّف مؤقت', resume: 'تابع اللعب', options: 'الإعدادات', back: 'رجوع', graphics: 'جودة الرسوم', high: 'عالية', medium: 'متوسطة', low: 'منخفضة', volume: 'مستوى الصوت', controls: 'التحكّم', shake: 'اهتزاز الكاميرا', lamp: 'مؤشّر الضوء', on: 'مفعّل', off: 'متوقّف', language: 'اللغة', move: 'تحرّك', attack: 'اضرب', roll: 'تدحرج', dash: 'اندفاعة الجمر', steps: 'دلّني على الطريق', pause: 'إيقاف مؤقت', slow: 'امشِ ببطء', stick: 'العصا اليسرى', drag: 'اسحب في أي مكان', click: 'نقرة', space: 'المسافة', shift: 'Shift', enter: 'Enter', wait: 'يُنحت المكان التالي', light: 'الضوء', kindle: 'اضرب موقد النار ليشتعل… وينكسر درعه', heart: 'اضرب قلبه الآن!', end1: 'لم يكن الحارس يحبسك.', end2: 'كان يحرس نوم هذا.', end3: 'وأنت أشعلت له الطريق.',
    'Opening the canyon': 'نفتح الوادي', 'Mixing pigments': 'نمزج الأصباغ', 'Cutting stone': 'ننحت الحجر', 'Stacking the canyon': 'نرصّ طبقات الوادي', 'Letting the light settle': 'ندع الضوء يستقرّ', 'Planting reeds': 'نزرع القصب', 'Lighting the lantern': 'نوقد الفانوس' },
};
// every icon is built from the crow-step, the disc and the pillar of the gate
const ICON = {
  pause: 'M5 21H11M13 21H19M6.500 21V8.500H5V6H6.500V3.500H9.500V6H11V8.500H9.500V21M14.500 21V8.500H13V6H14.500V3.500H17.500V6H19V8.500H17.500V21',
  graphics: 'M12 7A5 5 0 1 1 12 17A5 5 0 1 1 12 7M12 10V14M10 12H14M10.500 4.500V2.500H13.500V4.500M10.500 19.500V21.500H13.500V19.500M4.500 10.500H2.500V13.500H4.500M19.500 10.500H21.500V13.500H19.500',
  volume: 'M3 9.500H6V7.500H8.500V5.500H11V18.500H8.500V16.500H6V14.500H3ZM14 9A4.500 4.500 0 0 1 14 15M16.500 6.500A8 8 0 0 1 16.500 17.500',
  controls: 'M12 9L15 12L12 15L9 12ZM10 6.500V5H11V3H13V5H14V6.500M10 17.500V19H11V21H13V19H14V17.500M6.500 10H5V11H3V13H5V14H6.500M17.500 10H19V11H21V13H19V14H17.500',
  shake: 'M3 20H7V16H5.500V12H8V8H7V4H11M21 20H17V16H18.500V12H16V8H17V4H13M12 9V15',
  lamp: 'M8 20H16M9 17.500H15M12 3C13 6 16 8 16 11.500A4 4 0 0 1 8 11.500C8 9.500 9 8.500 9.700 7.200C10 8.500 10.600 8.900 11 9.200C11.400 6.800 11 5.200 12 3Z',
  language: 'M3 21H21M5 21V11H3.500V9H5A7 7 0 0 1 19 9H20.500V11H19V21M9 21V13A3 3 0 0 1 15 13V21',
  back: 'M20 12H9M9 18V15.500H6.500V13.500H4V10.500H6.500V8.500H9V6',
  options: 'M4 21H20M6 21V17H18V21M8 17V13.500H16V17M10 13.500V10H14V13.500M12 3A2.200 2.200 0 1 1 12 7.400A2.200 2.200 0 1 1 12 3',
};
const icon = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const STEPS = `<svg class="steps" viewBox="0 0 240 16" aria-hidden="true"><path d="M0 14H92V11H100V7.500H108V4H116V1H124V4H132V7.500H140V11H148V14H240"/><circle cx="120" cy="10.500" r="2.200"/></svg>`, GEM = '<svg class="gem" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1L11 6L6 11L1 6Z"/></svg>';
class UI {
  constructor() {
    this.state = 'load'; this.view = ''; this.o = { lang: (navigator.language || '').toLowerCase().startsWith('ar') ? 'ar' : 'en', q: '', vol: CONFIG.sound.volume, shake: 1, lamp: 1 }; try { Object.assign(this.o, JSON.parse(localStorage.getItem('lantern') || '{}')); } catch (e) {} if (!STR[this.o.lang]) this.o.lang = 'en'; if (matchMedia('(prefers-reduced-motion:reduce)').matches && this.o.shakeSet === undefined) this.o.shake = 0;
    const $ = i => document.getElementById(i); this.t = $('title'); this.m = $('menu'); this.b = $('pausebtn'); this.lampE = $('lamps'); this.padT = 0; this.was = {}; this.lampT = 0; this.lampN = ''; this.part = ''; this.over = false; this.dirty = true;
    this.b.innerHTML = `<svg viewBox="-24 -24 48 48"><circle class="disc" r="21"/><circle r="21" stroke-opacity=".5"/><g transform="translate(-12 -12)"><path d="${ICON.pause}"/></g></svg>`; this.b.addEventListener('click', () => this.pause());
    this.t.addEventListener('pointerover', e => { const b = e.target.closest('.ray'); if (b && this.night) { const i = [...this.t.querySelectorAll('.ray')].indexOf(b); if (i !== menu.hot) { menu.pick(i); if (document.activeElement && document.activeElement !== b) document.activeElement.blur(); sound.play('swell', .05, 1.6, 0); } } }); this.t.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a) this.act(a.dataset.a, a); else this.begin(); }); this.m.addEventListener('click', e => { const a = e.target.closest('[data-a]'); if (a) this.act(a.dataset.a, a); }); this.m.addEventListener('input', e => { if (e.target.id === 'vol') { this.o.vol = +e.target.value / 100; e.target.style.setProperty('--v', e.target.value + '%'); this.apply(); } });
    addEventListener('keydown', e => { if (e.target.closest && e.target.closest('#dbg') || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (this.state === 'play') { if ((c === 'Escape' || c === 'KeyP') && !e.repeat) { e.preventDefault(); this.pause(); } return; } if (this.state === 'load') return; if (this.state === 'end') { if (!e.repeat && c !== 'F1' && c !== 'Tab') { input && (input.device = 'keys'); this.poke(); } return; } input && (input.device = 'keys');
      if (c === 'Escape' || c === 'KeyP') { e.preventDefault(); this.cancel(); } else if (c === 'ArrowDown' || c === 'KeyS') { e.preventDefault(); this.move(1); } else if (c === 'ArrowUp' || c === 'KeyW') { e.preventDefault(); this.move(-1); } else if (c === 'ArrowLeft' || c === 'ArrowRight' || c === 'KeyA' || c === 'KeyD') { if (this.side((c === 'ArrowRight' || c === 'KeyD' ? 1 : -1))) e.preventDefault(); }
      else if ((c === 'Enter' || c === 'Space') && !e.repeat && (document.activeElement === document.body || document.activeElement === null)) { e.preventDefault(); if (this.state === 'title' && !this.view) this.begin(); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.state === 'play') this.pause(); }); this.lang(this.o.lang);
  }
  s(k) { return STR[this.o.lang][k] || STR.en[k] || k; }
  get block() { return this.state !== 'play'; }
  get paused() { return this.state === 'pause' || this.over; }
  save() { try { localStorage.setItem('lantern', JSON.stringify(this.o)); } catch (e) {} }
  // what is chosen reaches the game here
  apply() { sound.setVol(this.o.vol); CONFIG.feel.shake = this.o.shake; this.save(); }
  lang(l) { this.o.lang = l; const d = document.documentElement; d.lang = l; d.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = this.s('title'); { const h = document.querySelector('#load h1'); if (h) h.textContent = this.s('title'); } this.msg(this.lastMsg || 'Opening the canyon'); for (const [i, k] of [['wait', 'wait'], ['a-hit', 'attack'], ['a-roll', 'roll'], ['a-dash', 'dash'], ['a-steps', 'steps'], ['pausebtn', 'pause'], ['lamps', 'light']]) { const e = document.getElementById(i); if (e) e.setAttribute('aria-label', this.s(k)); } this.draw(); this.save(); }
  msg(t) { this.lastMsg = t; }
  // --- pages ---------------------------------------------------------------------------------------------------------------
  draw() {
    const s = k => this.s(k), seg = (k, list, cur) => `<span class="seg" role="group" aria-label="${s(k)}">${list.map(([v, t, l]) => `<button data-a="${k}:${v}" aria-pressed="${String(v) === String(cur)}"${l ? ` lang="${l}"` : ''}>${t}${GEM}</button>`).join('')}</span>`, row = (i, k, c) => `<div class="line">${icon(i)}<span class="lb">${s(k)}</span>${c}</div>`, onoff = v => [[1, s('on')], [0, s('off')]];
    this.t.innerHTML = `<h1>${s('title')}</h1>${['begin', 'options', this.o.lang === 'ar' ? 'lang:en' : 'lang:ar'].map(a => `<button class="ray" data-a="${a}"${a[0] === 'l' ? ` lang="${a.slice(5)}"` : ''}>${a[0] === 'l' ? a.endsWith('en') ? 'English' : 'العربية' : s(a)}</button>`).join('')}`;
    const v = Math.round(this.o.vol * 100), title = this.state === 'title'; let h;
    if (this.view === 'controls') { const D = input ? input.device : 'touch', k = (...a) => a.map(t => `<kbd>${t}</kbd>`).join(''), g = i => `<svg class="gl" viewBox="-54 -54 108 108" aria-hidden="true"><circle r="46"/>${document.getElementById(i).innerHTML}</svg>`, pd = { attack: [-14, 0], roll: [0, 14], dash: [0, -14] }, pb = a => `<svg class="gl" viewBox="-26 -26 52 52" aria-hidden="true">${[[0, -14], [14, 0], [0, 14], [-14, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"${pd[a][0] === x && pd[a][1] === y ? ' class="on"' : ''}/>`).join('')}</svg>`;
      const T = { keys: { move: k('W', 'A', 'S', 'D') + k('↑', '←', '↓', '→'), attack: k('J', s('click')), roll: k(s('space')), dash: k('E'), steps: k('F'), slow: k('Shift'), pause: k('Esc') }, pad: { move: `<em>${s('stick')}</em>`, attack: pb('attack'), roll: pb('roll'), dash: pb('dash'), steps: k('R3'), pause: k('Start') }, touch: { move: `<em>${s('drag')}</em>`, attack: g('ic-hit'), roll: g('ic-roll'), dash: g('ic-dash'), steps: g('ic-steps'), pause: `<svg class="gl" viewBox="-6 -6 36 36" aria-hidden="true"><path d="${ICON.pause}"/></svg>` } }[D];
      h = `<h2>${s('controls')}</h2>${STEPS}${Object.entries(T).filter(([k]) => k !== 'dash' || window.D_ember()).map(([k, v]) => `<div class="line key"><span class="lb">${s(k)}</span><span class="keys">${v}</span></div>`).join('')}<button class="mid" data-a="back">${icon('back', 'flip')}${s('back')}</button>`; }
    else h = `<h2>${s(title ? 'options' : 'paused')}</h2>${STEPS}${title ? '' : `<button class="big" data-a="resume">${s('resume')}</button>`}${row('graphics', 'graphics', seg('q', [['high', s('high')], ['medium', s('medium')], ['low', s('low')]], quality))}${row('volume', 'volume', `<input id="vol" type="range" min="0" max="100" step="5" value="${v}" style="--v:${v}%" aria-label="${s('volume')}">`)}${row('shake', 'shake', seg('shake', onoff(), this.o.shake ? 1 : 0))}${row('lamp', 'lamp', seg('lamp', onoff(), this.o.lamp ? 1 : 0))}${row('language', 'language', seg('lang', [['en', 'English', 'en'], ['ar', 'العربية', 'ar']], this.o.lang))}<button class="mid" data-a="controls">${icon('controls')}${s('controls')}</button>${title ? `<button class="mid" data-a="back">${icon('back', 'flip')}${s('back')}</button>` : ''}`;
    this.m.innerHTML = `<div class="mb">${h}</div>`;
  }
  redraw(keep) { const a = document.activeElement, k = keep && a && a.dataset ? a.dataset.a || a.id : null; this.draw(); if (k) { const e = this.m.querySelector(`[data-a="${k}"]`) || document.getElementById(k); if (e) e.focus({ preventScroll: true }); } this.dirty = true; }
  open(v) { this.view = v; this.redraw(); this.m.classList.add('on'); this.m.inert = false; this.t.inert = true; this.t.classList.toggle('off', true); if (input && input.device !== 'touch') { setTimeout(() => { const f = this.m.querySelector('button'); if (f && this.view === v) f.focus({ preventScroll: true }); }, 40); } }
  close() { this.view = ''; this.m.classList.remove('on'); this.m.inert = true; this.t.inert = false; this.t.classList.toggle('off', false); if (document.activeElement) document.activeElement.blur(); }
  act(a) {
    const [k, v] = a.split(':'); sound.start(); sound.tap && sound.tap(k);
    if (k === 'begin') this.begin(); else if (k === 'resume') this.resume(); else if (k === 'options') this.open('menu'); else if (k === 'controls') this.open('controls'); else if (k === 'back') this.cancel(); else if (k === 'lang') { this.lang(v); this.redraw(); if (this.view && input.device !== 'touch') { const e = this.m.querySelector(`[data-a="lang:${v}"]`); if (e) e.focus(); } }
    else if (k === 'q') { autoQ = false; autoS = false; this.o.q = v; if (v !== quality) setQuality(v); this.save(); this.redraw(true); } else if (k === 'shake') { this.o.shake = +v; this.o.shakeSet = 1; this.apply(); this.redraw(true); } else if (k === 'lamp') { this.o.lamp = +v; this.save(); this.redraw(true); }
  }
  cancel() { if (this.view === 'controls') this.open('menu'); else if (this.state === 'pause') this.resume(); else if (this.view) this.close(); }
  // --- the title: the courier rests on the stair, the crane drifts; to begin is only to stand up ----------------------------------
  title(first) { this.state = 'title'; this.view = ''; this.night = true; world.eve = true; world.mood(true); menu.open(first); this.draw(); this.t.classList.add('on'); this.t.inert = false; rig.title = 1; rig.moved = 0; motion.sit = true; motion.sitK = 1; motion.sitYaw = SIT_YAW; motion.yaw = SIT_YAW; }
  begin() { if (this.state !== 'title' || this.over) return; sound.start(); this.close(); this.state = 'play'; this.t.classList.remove('on'); this.t.inert = true; motion.sit = false; hint.t = -2.2; if (this.night) { menu.begin(); this.night = false; } }
  pause() { if (this.state !== 'play' || D.down || passT >= 0 || keeper && keeper.through) return; this.state = 'pause'; input.drop(); input.keys.clear(); sound.pause(true); this.open('menu'); }
  resume() { if (this.state !== 'pause') return; this.close(); this.state = 'play'; this.t.classList.remove('off'); sound.pause(false); }
  // --- moving through a page without a pointer -------------------------------------------------------------------------------
  root() { return this.view ? this.m : this.t; }
  move(d) { const rows = [...this.root().querySelectorAll('.ray,.big,.mid,.seg,input,.sub')], a = document.activeElement; let i = rows.findIndex(r => r === a || r.contains(a)); if (i < 0 && this.night && !this.view) i = menu.hot; i = i < 0 ? (d > 0 ? 0 : rows.length - 1) : (i + d + rows.length) % rows.length; const r = rows[i], e = r.matches('button,input') ? r : r.querySelector('[aria-pressed=true]') || r.querySelector('button'); e.focus(); }
  side(d) { const a = document.activeElement; if (document.documentElement.dir === 'rtl') d = -d; if (a && a.id === 'vol') { a.value = +a.value + 5 * d; a.dispatchEvent(new Event('input', { bubbles: true })); return true; } const g = a && a.closest && a.closest('.seg,.sub'); if (!g) return false; const l = [...g.querySelectorAll('button')], n = l[clamp(l.indexOf(a) + d, 0, l.length - 1)]; if (n !== a) { n.focus(); if (g.matches('.seg')) this.act(n.dataset.a); } return true; }
  pad(dt) {
    if (!navigator.getGamepads) return; this.padT -= dt; for (const p of navigator.getGamepads()) { if (!p) continue; const now = {}, on = i => !!(p.buttons[i] && p.buttons[i].pressed); for (const i of [0, 1, 9]) now[i] = on(i); const ax = p.axes[0] || 0, ay = p.axes[1] || 0, dy = on(13) || ay > .6 ? 1 : on(12) || ay < -.6 ? -1 : 0, dx = on(15) || ax > .6 ? 1 : on(14) || ax < -.6 ? -1 : 0, w = this.was[p.index] || {}, hit = i => now[i] && !w[i]; this.was[p.index] = now;
      if (this.state === 'play') { if (hit(9)) { input.device = 'pad'; this.pause(); } continue; } if (this.state === 'end') { if (hit(0) || hit(1) || hit(9)) { input.device = 'pad'; this.poke(); } continue; } if (this.state !== 'title' && this.state !== 'pause') continue; if (hit(0) || hit(1) || hit(9) || dx || dy) input.device = 'pad';
      if (hit(9)) { this.state === 'pause' ? this.resume() : this.view ? this.close() : this.begin(); } else if (hit(1)) this.cancel(); else if (hit(0)) { const a = document.activeElement; if (a && a.dataset && a.dataset.a) this.act(a.dataset.a); else if (this.state === 'title' && !this.view) this.begin(); } else if ((dx || dy) && this.padT < 0) { this.padT = .19; dy ? this.move(dy) : this.side(dx); } if (!dx && !dy) this.padT = Math.min(this.padT, 0); }
  }
  // --- while playing: almost nothing ----------------------------------------------------------------------------------------------
  update(dt) {
    this.pad(dt); const play = this.state === 'play'; if (this.night && this.state === 'title') { menu.lay(); const E = this.t.querySelectorAll('.ray'), R = menu.rects(innerWidth, innerHeight); R.forEach((r, i) => { const e = E[i]; if (!e) return; const w = Math.max(64, r.w), h = Math.max(48, r.h); e.classList.add('at'); e.style.cssText = `transform:translate(${(r.x + r.w / 2 - w / 2).toFixed(1)}px,${(r.y + r.h / 2 - h / 2).toFixed(1)}px);width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`; }); const f = [...E].indexOf(document.activeElement); if (f >= 0 && !this.view) menu.pick(f); } this.b.classList.toggle('on', play && input.device === 'touch' && motion.sitK < .05); const L = lamp, low = L.hp < L.max; this.lampT = low ? 2.4 : this.lampT - dt; const show = play && this.o.lamp && this.lampT > 0 && !D.down, n = L.hp + '/' + L.max; this.lampE.classList.toggle('on', !!show); if (n !== this.lampN) { this.lampN = n; this.lampE.innerHTML = Array.from({ length: L.max }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < Math.ceil(L.hp - .01) ? 'lit' : ''}"><path d="M12 2L18 9V15L12 22L6 15V9Z"/><path class="c" d="M12 7L15 11V14L12 17.500L9 14V11Z"/></svg>`).join(''); this.lampE.setAttribute('aria-valuenow', L.hp); }
    if (this.part) this.ending();
  }
  // --- THE END. The gate goes black, and the first screen of the game is there again, as if nothing had been played ------------------
  // act: gate (the keeper leads) > black > again (it sleeps there, like the first time) > open (it wakes by itself) > gone (the menu of the night)
  end() { if (this.state !== 'play') return; this.state = 'end'; this.act_('gate'); input.drop(); INTRO.again.make(); }
  act_(a) { this.part = a; this.at0 = performance.now(); this.beat = -1; }
  black() { if (this.part !== 'gate') return; this.over = true; INTRO.again.dark([1, 2, 3].map(i => this.s('end' + i)), () => { input.device = 'touch'; this.poke(); }); this.act_('black'); }
  poke() {
    sound.start(); const t = (performance.now() - this.at0) / 1000; if (this.part === 'again' && t > .5) { INTRO.again.open(0); this.act_('open'); this.line = -1; sound.play('stone', .5, .5, 0); }
    // a touch turns to the next line, but never past the last one
    else if (this.part === 'open' && this.line >= 0 && this.line < 2 && t - END_T.said[this.line] > 1.3) { const to = END_T.said[this.line + 1] - .05; this.at0 = performance.now() - to * 1000; INTRO.again.open(to); this.beat = Math.floor((to - 1.4) / .6); }
  }
  ending() {
    const t = (performance.now() - this.at0) / 1000, L = INTRO.again, E = END_T; if (this.part === 'black') { if (t > 1.7) { L.rest(); this.act_('again'); } } else if (this.part === 'again') { if (t > 3.4) this.poke(); }
    else if (this.part === 'open') {
      let n = -1; if (t < E.dark - .35) for (const x of E.said) if (t >= x) n++; if (n !== this.line) { this.line = n; L.say(n); }
      // a heart, two beats at a time
      if (t > 1.4 && t < E.dark - .3) { const b = Math.floor((t - 1.4) / .6), u = (t - 1.4) % 1.2, two = u >= .288 && u < .6, id = b * 2 + (two ? 1 : 0), g = Math.min(1, (t - 1.4) / 9); if (id !== this.beat && (b % 2 === 0)) { this.beat = id; sound.play('stomp', (two ? .28 : .5) * (.4 + .9 * g), two ? .5 : .42, 0); sound.play('boom', (two ? .10 : .2) * g, .5, 0); } }
      if (t > E.dark && this.beat !== 1e6) { this.beat = 1e6; if (!L.blow(E.open - t, this.o.vol)) setTimeout(() => { sound.play('boom', 1, .5, 0); sound.play('horn', 1, .6, 0); sound.play('crack', .9, .5, 0); }, (E.open - t) * 1000); }
      if (t > E.shut) { this.act_('gone'); newGame(); this.title(true); for (let i = 0; i < 40; i++) { time += 1 / 60; tick(1 / 60, true); } rig.snap(cam.aspect); lamp.gut = 0; frame(1); }
    } else if (this.part === 'gone') { if (t > 1.6) { this.over = false; menu.t = menu.qt = 0; L.lift(); this.act_(''); } }
  }
}
window.D_ember = () => !!(D && D.ember);
