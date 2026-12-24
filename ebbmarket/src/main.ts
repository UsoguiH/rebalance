import { DirectionalLight, MathUtils, NoToneMapping, Scene, Vector3, WebGLRenderer } from 'three';
import { assetFiles } from './assets/slots';
import { buildSignAtlas } from './assets/signs';
import { FollowCamera, type Subject } from './camera/follow';
import { FreeCamera, SHOTS } from './camera/free';
import { ITEMS } from './combat/kit';
import { groundAt, Mixer, Sound, type Source } from './audio/sound';
import { buildBank } from './audio/voices';
import { COUNT, Crowd } from './crowd/crowd';
import { buildAirs, Gulls } from './effects/airs';
import { Puffs } from './effects/puffs';
import { Face } from './player/face/face';
import { Hero, JOG, SPRINT, WALK, type Order } from './player/hero';
import { Input } from './player/input';
import { SuppliedHero } from './player/supplied';
import { Touch } from './player/touch';
import { bakeAmbient } from './render/ambient';
import { Lamps } from './render/lamps';
import { U } from './render/materials';
import { SUN_COLOR, SUN_DIR, SUN_INTENSITY } from './render/palette';
import type { Front } from './front/front';
import { onChart, PLACES, type Place } from './front/places';
import { half, pose, READER } from './front/signpost';
import { Post } from './render/post';
import { QUALITY, type QualityName } from './render/quality';
import { SunShadows } from './render/shadows';
import { skyDome, skyEnvironment } from './render/sky';
import { bakeTextures } from './render/textures';
import { Places } from './dungeon/places';
import { HERE } from './dungeon/shape';
import type { RoomId } from './dungeon/plan';
import { LOW_TIDE, TITLE, Visit } from './dungeon/visit';
import { muster } from './dungeon/crew';
import { hops, links, weave, type Port } from './dungeon/web';
import { Compass, type Mark } from './ui/compass';
import { dress, icon } from './ui/icons';
import { Overlay } from './ui/overlay';
import { Wheel } from './ui/wheel';
import { FIRE, KETTLE } from './world/dressing';
import { Fingerpost } from './world/fingerpost';
import { dustMotes } from './world/motes';
import { toStreet } from './world/collide';
import { toWorld } from './world/street';
import { buildWorld } from './world/world';

const query = new URLSearchParams(location.search);
const ui = new Overlay();
const BASE_EXPOSURE = 0.84;

const stored = () => { try { return localStorage.getItem('ebbmarket.quality'); } catch { return null; } };
const pickQuality = (): QualityName => { const v = query.get('q') ?? stored(); return v && v in QUALITY ? (v as QualityName) : matchMedia('(pointer: coarse)').matches ? 'low' : 'high'; };

async function start(front: Front | null) {
  if (front) ui.also = (l, t) => front.progress(l, t);
  const canvas = document.getElementById('view') as HTMLCanvasElement;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  if (!gl) throw new Error('Ebbmarket needs WebGL 2. Turn on hardware acceleration in your browser settings, then reload.');
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: false });
  renderer.toneMapping = NoToneMapping;
  renderer.info.autoReset = false;
  const quality = QUALITY[pickQuality()];

  await ui.progress('Mixing plaster and rust', 0.08);
  dress(); await Promise.all([document.fonts.load('40px "Ebb Tall"'), document.fonts.load('40px "Ebb Wide"'), document.fonts.load('500 40px "Saira Semi Condensed"'), document.fonts.load('700 40px "Almendra"'), document.fonts.load('700 40px "Grenze"'), document.fonts.load('500 40px "Grenze"')]);
  const tex = await bakeTextures(renderer, quality.textureSize, assetFiles);
  U.uAlb.value = tex.albedo;
  U.uNrm.value = tex.nrm;
  U.uMacro.value = tex.macro;
  U.uSigns.value = buildSignAtlas(renderer.capabilities.getMaxAnisotropy());

  const scene = new Scene(), shadows = new SunShadows(quality.shadowTile);
  U.uShadow.value = shadows.target.depthTexture;
  U.uShadowM.value = shadows.matrices;
  U.uShadowTexel.value = shadows.texel;
  U.uShadowPx.value = 1 / (quality.shadowTile * 2);
  U.uShadowTaps.value = quality.shadowTaps;

  const world = await buildWorld(scene, shadows, (l, t) => ui.progress(l, t));
  await ui.progress('Waiting for the sun to drop', 0.84);
  const min = new Vector3(-26, -1, -104), max = new Vector3(14, 15, 20);
  shadows.renderStatic(renderer, new Vector3(-30, -1, -104), new Vector3(15, 16, 20));
  const meter = bakeAmbient(renderer, shadows, SUN_DIR, min, max);
  scene.environment = skyEnvironment(renderer);
  const sky = skyDome(); scene.add(sky);

  const sun = new DirectionalLight(SUN_COLOR, SUN_INTENSITY);
  sun.position.copy(SUN_DIR).multiplyScalar(100);
  scene.add(sun);
  const lamps = new Lamps(world.lamps);
  scene.add(lamps.group);
  const pxH = { value: 1080 };
  scene.add(dustMotes(900, pxH));

  // Oda joins after the fixed shadow tile and the ambient bake, so she leaves no ghost in either.
  await ui.progress('Lacing her boots', 0.92);
  const streetCasts = [...shadows.scene.children];
  const hero = new Hero(shadows, world.collider), puffs = new Puffs();
  scene.add(hero.group, puffs.mesh);
  const supplied = await SuppliedHero.load(scene, shadows);
  if (supplied) hero.use(supplied);
  else hero.wear(await Face.load(hero.rig.skeleton, shadows, quality.name === 'low' ? 4 : 8));

  await ui.progress('Waking the street', 0.95);
  const before = new Set([...scene.children, ...shadows.scene.children]);
  const crowd = await Crowd.build(scene, shadows, world.collider, hero, COUNT[quality.name], quality.lod, async () => { await ui.progress('Waking the street', 0.96); });
  hero.others = crowd.block;

  const spot = (s: number, t: number, y: number) => { const [x, z] = toWorld(s, t); return new Vector3(x, world.collider.height(x, z) + y, z); }, gulls = new Gulls();
  scene.add(gulls.mesh, buildAirs({ chimneys: world.flues, fires: [spot(...FIRE, 0.62), spot(...KETTLE, 0.60)], steam: [spot(KETTLE[0] + 0.1, KETTLE[1] + 0.16, 0.80), spot(0.6, 3.38, 0.84), spot(-3.1, -2.3, 0.55)], eaves: [spot(5.4, 3.1, 4.6), spot(16.6, 2.9, 5.1), spot(-4.2, 2.9, 4.8), spot(25.0, 2.8, 5.4), spot(17.8, -2.6, 4.3)] }, { low: 0.55, medium: 0.8, high: 1 }[quality.name]));

  await ui.progress('Tuning the harbour bell', 0.97);
  const bank = await buildBank(() => ui.progress('Tuning the harbour bell', 0.98));
  // What sounds all the time: talk, fires, the lamp overhead and the water below the quay.
  const ear = { x: 0, y: 1.6, z: 0, rx: 1, rz: 0 }, fixed = (p: Vector3) => () => p;
  const sources: Source[] = crowd.people.filter((p) => !p.job.startsWith('carry')).map((p) => ({ loop: 'talk' + (p.speaks % 4), at: () => p.fig.head, gain: () => 0.34 * p.talks.level, near: 1.5, far: 17 }));
  for (const [s, t] of [FIRE, KETTLE]) sources.push({ loop: 'fire', at: fixed(spot(s, t, 0.7)), gain: () => 0.42, near: 1.3, far: 13 });
  const under = new Vector3(), lit = new Vector3();
  sources.push({ loop: 'water', at: () => { const [s] = toStreet(ear.x, ear.z), [x, z] = toWorld(Math.min(60, Math.max(-12, s)), -7.4); return under.set(x, -1.2, z); }, gain: () => 0.34, near: 2.2, far: 16 });
  sources.push({ loop: 'lamp', at: () => { let d = 1e9; for (const l of world.lamps) { const q = Math.hypot(l.pos.x - ear.x, l.pos.y - ear.y, l.pos.z - ear.z); if (q < d) { d = q; lit.copy(l.pos); } } return lit; }, gain: () => 0.11, near: 0.8, far: 5 });
  const sound = new Sound(bank, sources, { bell: spot(74, -14, 24), buoy: spot(30, -60, 0), creaks: [spot(12.1, -4.9, 0.4), spot(17.5, 0, 4.2), spot(4, -5.8, 5), spot(27, -5.8, 5)], flaps: [spot(4.1, -4, 2.4), spot(9.6, -4, 2.4), spot(14.6, -4, 2.4), spot(11, 0, 5.8), spot(-0.4, -4, 2.4), spot(30.6, -4, 2.4), spot(20, 0, 6.4)] });

  const cam = new FreeCamera(canvas), post = new Post(renderer, quality);
  cam.onInput = () => ui.wake();
  const places = new Places({ renderer, scene, shadows, post, sun, lamps }, min, max, BASE_EXPOSURE, meter);
  // The main menu is a signpost by her door. It stands there only while it is wanted.
  const sign = front || query.has('manual') ? new Fingerpost(shadows, renderer.capabilities.getMaxAnisotropy()) : null;
  if (sign) { scene.add(sign.group); world.lamps.push(sign.spot); hero.others = (p) => { const a = crowd.block(p), b = sign.block(p); return a || b; }; }
  const everywhere = new Set<unknown>([hero.group, puffs.mesh, sun, lamps.group, sky]);
  /** What a boot meets, wherever she is. */
  const underfoot = (x: number, z: number) => (places.inside ? (HERE.depth(x, z) > 0.015 ? 'wet' : 'flags') : groundAt(x, z));
  places.owns(scene.children.filter((o) => !everywhere.has(o)), [...streetCasts, ...shadows.scene.children.filter((o) => !before.has(o))]);
  hero.motion.onStep = (p, force, yaw) => {
    if (puffs.step(p, force, yaw)) post.ripple(p.x, p.z, U.uTime.value, Math.min(1, 0.35 + force * 0.4));
    if (force > 1.4) follow.shake(0.32); visit.heard(p, force);
    sound.shot(underfoot(p.x, p.z), p.x, p.y, p.z, Math.min(1.5, 0.35 + force * 0.55)); sound.shot('cloth', p.x, p.y + 0.8, p.z, 0.4 + 0.8 * force);
  };
  // She turns her head toward what she hears. The townspeople's noises go out with their own voices.
  let heard = 0;
  sound.onNotice = (p) => { if (U.uTime.value - heard < 4 || cam.enabled) return; heard = U.uTime.value; hero.motion.lookToward(new Vector3(p.x, p.y, p.z), hero.pos); };
  crowd.onSound = (kind, x, y, z, force, voice) => {
    if (kind === 'mutter') return;
    if (kind === 'step') { sound.shot(groundAt(x, z), x, y, z, force * 0.8); const d = Math.hypot(x - hero.pos.x, z - hero.pos.z); if (d < 9) puffs.step(new Vector3(x, y, z), 0.30, 0); return; }
    const n = kind === 'call' ? 6 : kind === 'laugh' ? 4 : 0;
    sound.shot(kind, x, y, z, force, n ? { pick: (voice % n + 0.5) / n, gap: kind === 'call' ? 2.2 : 0.6 } : {});
    if ((kind === 'call' || kind === 'laugh') && Math.hypot(x - hero.pos.x, z - hero.pos.z) < 11) sound.onNotice({ x, y, z });
  };
  const follow = new FollowCamera(cam.camera, world.collider), visit = new Visit({ hero, follow, puffs, sound, post, places, shadows, street: world.collider, block: crowd.block, fine: quality.name === 'low' ? 4 : 8, small: quality.name === 'low', add: (o) => scene.add(o), pack: () => { fresh = true; } }), touch = new Touch(canvas), input = new Input(canvas, touch);
  cam.touch = touch;
  follow.onHud = (on) => ui.aside(!on);
  const subject = (): Subject => ({ pos: hero.pos, vel: hero.vel, yaw: hero.yaw, phase: hero.motion.phase, dodging: !!hero.dodging });
  const at = (s: number, t: number, y: number) => { const [x, z] = toWorld(s, t); return new Vector3(x, y, z); };
  let fresh = true;
  const begin = (reveal: boolean) => {
    fresh = true;
    const p = at(0.9, 0.35, 0);
    hero.place(p.x, p.z, Math.PI); follow.snap(subject());
    if (reveal) follow.reveal(at(-3.5, 2.05, 0.34), at(-5.2, 1.7, 1.6), at(-5.0, 0.2, 5.4), at(5, 0.2, 1.1), at(22, -3.5, 3.4));
    follow.update(0, subject(), 0, 0, 9, false);
  };
  /** Oda in front of the signpost and the lens behind her, a little way back. */
  const stage = { eye: new Vector3(), at: new Vector3(), up: 0.6 }, lean = { x: 0, y: 0 };
  const frameMenu = (dt: number) => {
    const c = cam.camera, p = pose(c.aspect), f = sign!.foot, T = U.uTime.value, g = front?.glance ?? { x: 0, y: 0 }, k = 1 - Math.exp(-dt * 5), calm = front?.calm ? 0 : 1; lean.x += (g.x - lean.x) * k; lean.y += (g.y - lean.y) * k;
    stage.eye.set(f.x + p.eye[0] + lean.x * 0.30 + calm * 0.012 * Math.sin(T * 0.43), f.y + p.eye[1] - lean.y * 0.14 + calm * 0.010 * Math.sin(T * 0.61 + 1), f.z + p.eye[2]); stage.at.set(f.x + p.at[0] + lean.x * 0.10, f.y + p.at[1] - lean.y * 0.05, f.z + p.at[2]); stage.up = half(p, c.aspect);
  };
  const toPost = (pick = 0) => {
    const s = sign!, r = at(READER.s, READER.t, 0); s.show(true); s.pick = pick; s.settle(); crowd.post = s.foot; hero.place(r.x, r.z, Math.PI + READER.turn); follow.snap(subject(), 0); lean.x = lean.y = 0; frameMenu(0); follow.sit(stage); follow.update(0, subject(), 0, 0, 9, false); fresh = true;
  };
  /** A close look at her, until she walks off or it is asked for again. */
  const meet = (on: boolean) => {
    if (on === follow.close) return;
    follow.skip(); follow.meet(on, subject(), hero.motion.joint('Head'));
    const b = document.getElementById('t-face')!; b.textContent = on ? 'Step back' : 'Look at Oda'; b.setAttribute('aria-pressed', String(on));
  };
  const free = (on: boolean) => {
    meet(false);
    if (on && !cam.enabled) cam.take();
    cam.enabled = on;
    if (!on) follow.snap(subject(), follow.yaw, follow.pitch);
    document.body.classList.toggle('roaming', on);
    tell();
  };
  /** What the controls are, for the hands in use. */
  const tell = () => {
    const on = cam.enabled;
    if (touch.on) ui.hints(visit.inside && visit.seen.length > 1 ? [] : visit.inside ? [['Strike', 'three make a combo'], ['Dodge', 'when one glows, it costs breath'], ['Strike a thrown shell', 'it flies back'], ['Hold Leave', 'to be hauled out']] : touch.taught ? [] : [['Left thumb', 'move'], ['Right thumb', 'look']]);
    else ui.hints(on ? [['WASD', 'move'], ['Q E', 'down, up'], ['Drag', 'look'], ['Shift', 'faster'], ['1 to 8', 'views'], ['V', 'back to Oda'], ['O', 'quality'], ['I', 'frame stats']]
      : visit.inside ? [['Click', 'strike'], ['Right click', 'heavy'], ['Space', 'dodge'], ['Q', 'pole or blade'], ['Hold Q', 'weapon ring'], ['F', 'focus'], ['T', 'tonic'], ['R', 'use item'], ['Wheel', 'next item'], ['C', 'walk softly'], ['E', 'take, use'], ['Tab', 'pack'], ['M', 'map'], ['Hold H', 'be hauled out'], ['P', 'settings']]
      : [['WASD', 'jog'], ['M', 'map'], ['Shift', 'sprint'], ['C', 'walk'], ['Space', 'dodge'], ['F', 'look at Oda'], ['[ ]', 'empty, fill pack'], ['R', 'opening shot'], ['V', 'free camera'], ['P', 'settings'], ['O', 'quality']]);
  };
  touch.onMode = tell;
  begin(false);
  free(query.has('view') || query.has('manual'));
  const order: Order = { x: 0, z: 0, pace: 0, dodge: false }, ahead = new Vector3();
  let wantDodge = false;
  input.onAny = touch.onAny = () => { if (!cam.enabled) { ui.wake(); follow.skip(); } };
  // Down to Old Marrow and back, behind a dark screen.
  const dark = document.getElementById('dark')!, line = document.getElementById('dark-line')!, use = document.getElementById('use') as HTMLButtonElement, wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const door = at(5.45, 3.25, 0); let passing = false, dim = 0, offered = '';
  const pass = async (down: boolean, covered = false, word: string | Homecoming = '') => {
    if (passing || down === visit.inside) return;
    passing = true; meet(false); if (cam.enabled) free(false); ui.toggleSettings(false); visit.run.show(false); input.release(); follow.skip(); line.textContent = ''; if (!covered) { dark.classList.add('on'); await wait(query.has('manual') ? 0 : 330); }
    try {
      if (down) { line.textContent = 'Down the wet stair'; await visit.prepare(async (t) => { line.textContent = `Down the wet stair  ${Math.round(t * 100)}%`; await wait(16); }); visit.enter(); }
      else { visit.leave(); hero.place(door.x, door.z, Math.PI * 1.5); const a = at(5.45, 0, 0); hero.yaw = Math.atan2(a.x - door.x, a.z - door.z); follow.snap(subject()); }
      fresh = true; dim = 1; ui.rename('t-bath', visit.inside ? 'Back to the street' : 'Go down to Old Marrow'); tell(); line.textContent = ''; dark.classList.remove('on'); ui.wake(); if (visit.inside) return; if (typeof word !== 'string') { const w = word; setTimeout(() => { visit.run.banner(w.small, w.big, w.under, w.kind); sound.shot(w.kind === 'done' ? 'won' : 'toll', hero.pos.x, 2, hero.pos.z, 0.9); }, 350); } else if (word || !covered) ui.announce(word || 'Ebbmarket');
    } catch (e) { console.error(e); line.textContent = e instanceof Error ? e.message : String(e); await wait(3200); line.textContent = ''; dark.classList.remove('on'); }
    finally { passing = false; }
  };
  /** Through a gate and down to the next room, in the dark between two lamps. */
  const onward = async (port: Port = 'gate', far?: RoomId) => {
    const to = far ? { id: far } : visit.beyond(port); if (passing || !visit.inside || !to) return; passing = true; visit.run.show(false); input.release(); const name = TITLE[to.id], fare = far ? visit.fare(far) : 0; dark.classList.add('on'); line.textContent = name; await wait(query.has('manual') ? 0 : 330);
    try { const say = async (t: number) => { line.textContent = `${name}  ${Math.round(t * 100)}%`; await wait(16); }; if (far) { visit.tide += Math.max(0, fare); await visit.go(far, 'door', say); } else await visit.through(port, say); tell(); fresh = true; dim = 1; line.textContent = ''; dark.classList.remove('on'); ui.wake(); ui.announce(name); }
    catch (e) { console.error(e); line.textContent = e instanceof Error ? e.message : String(e); await wait(3200); passing = false; await pass(false, true); line.textContent = ''; dark.classList.remove('on'); }
    finally { passing = false; }
  };
  /** She went down. Her line holds once; after that the water has her, and half of what she carried. */
  const lost = async (after: number) => {
    if (passing) return; passing = true; await wait(after); if (!visit.inside) { passing = false; return; } dark.classList.add('on'); line.textContent = ''; await wait(330);
    if (visit.line) { visit.again(); fresh = true; dim = 1; dark.classList.remove('on'); passing = false; ui.wake(); } else { passing = false; await pass(false, false, home('washed')); }
  };
  // Two doors that are on the chart and on the street, but not yet open: the smith and the Saltwitch.
  const doors = PLACES.filter((p) => p.door).map((p) => ({ p, at: at(...p.door!, 0) }));
  const offer = () => {
    if (passing || menu || cam.enabled || follow.shot >= 0 || follow.still > 0.3) return null;
    if (visit.inside) return visit.offer();
    const near = (d: Vector3, r: number) => Math.hypot(hero.pos.x - d.x, hero.pos.z - d.z) < r;
    if (near(door, 1.7)) return { text: 'Go down to Old Marrow', code: 'enter' as const };
    const shut = doors.find((d) => near(d.at, 1.9)); return shut ? { text: `Knock: ${shut.p.name}`, code: 'knock' as const, shut } : null;
  };
  let knocked = -9;
  const knock = (d: (typeof doors)[number]) => { if (U.uTime.value - knocked < 1.6) return; knocked = U.uTime.value; hero.motion.lookToward(new Vector3(d.at.x, 1.6, d.at.z), hero.pos); for (const ms of [0, 190, 400]) setTimeout(() => sound.shot('tap', d.at.x, 1.3, d.at.z, 0.9), ms); setTimeout(() => ui.announce(d.p.shut!), 900); };
  /** Sets her down at a place on the chart, facing what she came for. Nobody sees it happen: the lens is in thick haze. */
  const travel = async (p: Place) => {
    if (visit.inside) await pass(false, true); if (cam.enabled) free(false); meet(false); follow.skip(); const a = at(...p.at, 0), l = at(...p.look, 0);
    const v = a.clone(); for (let i = 0; i < 8 && (world.collider.resolve(v, 0.34) || crowd.block(v)); i++); hero.place(v.x, v.z, Math.atan2(l.x - v.x, l.z - v.z)); follow.snap(subject()); fresh = true; crowd.update(0.02); frame(1 / 60); ui.wake(); setTimeout(() => ui.announce(p.name), 700);
  };
  let held = false, menu = false;
  const hold = (on: boolean) => { held = on; wheel.shut(); input.release(); input.clear(); touch.clear(); wantDodge = false; sound.quiet = on; };
  const chart = () => { if (front && !passing && !held && !menu) { ui.toggleSettings(false); front.showChart('game'); } };
  const prompt = () => { const o = offer(), text = o?.text ?? ''; if (text === offered) return; offered = text; use.hidden = !o; if (o) { const b = document.createElement('kbd'), s = document.createElement('span'); b.textContent = 'E'; s.textContent = text; b.className = 'disc'; use.innerHTML = `<i class="disc">${icon('hand')}</i>`; use.append(b, s); } };
  const useIt = () => { const o = offer(); if (!o) return false; if (o.code === 'enter') void pass(true); else if (o.code === 'leave' || o.code === 'climb') void pass(false, false, home('climbed')); else if (o.code === 'on') void onward('gate'); else if (o.code === 'aside') void onward('hatch'); else if (o.code === 'back') void onward('door'); else if (o.code === 'knock') knock(o.shut); else visit.use(o); return true; };
  hero.fight.onChange = () => { const pole = hero.fight.weapon === 'pole'; sound.shot('draw', hero.pos.x, 1.2, hero.pos.z, 1); ui.announce(pole ? 'Salvage pole' : 'Pry-blade'); };
  // The weapon button and Q: a tap changes hands, held they bring up the ring.
  const wheel = new Wheel(), compass = new Compass(), spots: Mark[] = [{ x: door.x, z: door.z, kind: 'way' }, ...doors.map((d): Mark => ({ x: d.at.x, z: d.at.z, kind: 'door' })), ...[FIRE, KETTLE].map(([s, t]): Mark => { const [x, z] = toWorld(s, t); return { x, z, kind: 'fire' }; })];
  wheel.set(hero.fight.kit, () => hero.fight.weapon); wheel.can = () => visit.inside && !passing && !held && !menu && !cam.enabled && hero.fight.state !== 'down'; wheel.onSwap = () => { if (wheel.can()) hero.fight.change(); }; wheel.onTick = visit.loot.onTick = () => sound.shot('tap', hero.pos.x, 1.2, hero.pos.z, 0.35); wheel.onSharpen = () => visit.belt('stone');
  wheel.onOpen = (on) => { if (on) { visit.run.show(false); sound.shot('cloth', hero.pos.x, 1, hero.pos.z, 0.8); } }; wheel.onPick = (q) => { if (q.weapon) { if (q.weapon !== hero.fight.weapon) hero.fight.change(); } else if (q.item === 'tonic') visit.belt('tonic'); else if (q.item) { hero.fight.kit.choose(q.item); ui.announce(ITEMS[q.item].name); } };
  input.onLift = (code) => { if (code === 'KeyQ' && visit.inside && !cam.enabled) wheel.release(); };
  // Held for a moment, so that nobody rings for it by accident in the middle of a fight.
  const bell = document.getElementById('t-leave')!; let pull = 0, rung = false;
  const haul = (dt: number) => {
    const on = input.holds('KeyH') && visit.inside && !passing && !held && !menu; if (!on) rung = false; const was = pull; pull = on && !rung && !visit.lift.busy ? pull + dt / 0.6 : Math.max(0, pull - dt * 4); if (pull !== was) bell.style.setProperty('--k', String(Math.min(1, pull))); if (pull >= 1) { pull = 0; rung = true; bell.style.setProperty('--k', '0'); if (visit.ring()) ui.announce('The bell is heard up on the quay'); }
  };
  visit.onRise = () => { setTimeout(() => { if (visit.inside && !passing) void pass(false, false, home('hauled')); }, query.has('manual') ? 0 : 900); };
  /** How it went, for the banner in the street: the hunt done, or only a haul. */
  const home = (how: 'climbed' | 'washed' | 'hauled'): string | Homecoming => { const won = visit.beaten, any = visit.pack.length > 0, line = visit.tally(how); return won && how !== 'washed' ? { small: 'Home from the hunt', big: 'Hunt complete', under: line, kind: 'done' } : how === 'washed' ? { small: 'The sea came back', big: 'Washed out', under: line.replace('Washed out with', 'She kept'), kind: 'lost' } : any ? { small: 'Out of Old Marrow', big: 'Back on the quay', under: line, kind: 'start' } : ''; };
  let shotNo = 0, loud = '0.8';
  input.onPress = touch.onPress = (code) => {
    if (code === 'KeyI') { ui.showStats = !ui.showStats; return; }
    if (code === 'KeyO') { nextQuality(); return; }
    if (code === 'Menu') { ui.toggleSettings(false); if (!held && !menu) front?.showMenu(); return; }
    if (held || menu) return;
    if (code === 'KeyM') { chart(); return; }
    if (code === 'KeyN') { const i = document.getElementById('set-sound') as HTMLInputElement; if (+i.value) { loud = i.value; i.value = '0'; } else i.value = loud; i.dispatchEvent(new Event('input')); ui.announce(+i.value ? 'Sound on' : 'Sound off'); return; }
    if (code === 'Full') { void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).catch(() => {}); return; }
    if (code === 'NextView') { shotNo = (shotNo + 1) % SHOTS.length; cam.go(SHOTS[shotNo]!); fresh = true; ui.announce(SHOTS[shotNo]!.name); return; }
    if (touch.on && ui.settingsOpen && (code === 'KeyR' || code === 'KeyV')) ui.toggleSettings(false);
    if (code === 'KeyP') { ui.toggleSettings(); input.release(); return; }
    if (code === 'Bath') { if (visit.inside) void pass(false, false, home('climbed')); else void pass(true); return; }
    if (code === 'Tab') { if (visit.inside) visit.run.show(); if (visit.run.open) input.release(); return; }
    if (code === 'KeyV') { free(!cam.enabled); ui.announce(cam.enabled ? 'Free camera' : 'Oda Venn'); return; }
    if (cam.enabled) return;
    if (wheel.open) { if (code === 'PouchPrev' || code === 'PouchNext') wheel.step(code === 'PouchNext' ? 1 : -1); else if (code === 'Escape') wheel.shut(); return; }
    if (!visit.run.open && visit.loot.key(code)) return;
    if (code === 'KeyE') { useIt(); return; }
    if (code === 'PadA') { if (visit.run.open && visit.run.press()) return; if (!useIt()) wantDodge = true; return; }
    if (visit.run.open && ['KeyQ', 'PadDown', 'PouchNext', 'PouchPrev', 'KeyX'].includes(code)) { if (code === 'KeyX') visit.run.press(); else visit.run.step(code === 'KeyQ' || code === 'PouchPrev' ? -1 : 1); return; }
    if (code === 'PadDown') { if (visit.inside) { visit.run.show(true); } return; }
    if (code === 'Space' && visit.run.open) visit.run.show(false);
    if (code === 'Space') wantDodge = true;
    if (visit.inside) {
      if (code === 'Light' || code === 'KeyJ') hero.fight.press('light'); else if (code === 'Heavy' || code === 'KeyK' || code === 'PadY') hero.fight.press('heavy');
      else if (code === 'KeyQ') wheel.press(); else if (code === 'KeyF') visit.bout!.target();
      else if (code === 'KeyR') visit.belt(); else if (code === 'KeyT') visit.belt('tonic'); else if (code === 'PouchPrev' || code === 'PouchNext') { hero.fight.kit.step(code === 'PouchPrev' ? -1 : 1); sound.shot('cloth', hero.pos.x, 1, hero.pos.z, 0.7); }
      return;
    }
    if (code === 'KeyF') { meet(!follow.close); return; }
    if (code === 'BracketLeft' || code === 'BracketRight') { hero.cargo = Math.min(1, Math.max(0, hero.cargo + (code === 'BracketRight' ? 0.125 : -0.125))); }
    if (code === 'KeyR') { meet(false); begin(true); }
  };
  /** One step of play: input to body to lens. */
  let told = false;
  const play = (dt: number) => {
    if (touch.taught && !told) { told = true; tell(); }
    if (cam.enabled || menu) { hero.view = null; order.x = order.z = order.pace = 0; order.dodge = false; }
    else {
      input.poll(dt);
      follow.forward(ahead);
      const held = follow.shot >= 0 && follow.shot < 4.2;
      order.x = held ? 0 : ahead.x * input.y - ahead.z * input.x; order.z = held ? 0 : ahead.z * input.y + ahead.x * input.x;
      if (visit.inside && visit.rising) order.x = order.z = 0; order.pace = input.sprint ? SPRINT : input.walk ? WALK : JOG; order.dodge = wantDodge && !held;
      if (follow.close && (wantDodge || Math.hypot(order.x, order.z) > 0.25)) meet(false);
      hero.view = follow.close ? null : ahead;
    }
    wantDodge = false;
    // The ring stops the hunt almost dead, but not quite.
    if (wheel.open) { if (!wheel.can()) wheel.shut(); else { if (!touch.on) wheel.nudge(input.lookX * 430, input.lookY * 430); input.lookX = input.lookY = 0; } } const slow = wheel.open ? dt * 0.1 : dt;
    const k = visit.inside ? visit.bout!.time(slow) : dt;
    hero.lens.copy(cam.camera.position); if (k > 0) hero.update(k, order); else if (order.dodge) wantDodge = true;
    if (visit.inside) { haul(slow); visit.update(k, slow); }
    if (menu) frameMenu(dt);
    if (sign?.up) { sign.update(dt); if (!menu) { sign.forget(cam.camera); if (!sign.up) crowd.post = null; } }
    if (cam.enabled) cam.update(dt);
    else if (menu) follow.update(dt, subject(), 0, 0, 9, false, hero.motion.joint('Head'));
    else follow.update(dt, subject(), input.lookX, input.lookY, input.sinceLook, input.sprint, hero.motion.joint('Head'));
    settle(dt);
  };
  let shelter = 0;
  const listen = (dt: number) => {
    const c = cam.camera, m = c.matrixWorld.elements, k = cam.enabled ? 0 : 0.4, h = hero.pos;
    ear.x = c.position.x + (h.x - c.position.x) * k; ear.y = c.position.y + (h.y + 1.5 - c.position.y) * k; ear.z = c.position.z + (h.z - c.position.z) * k; ear.rx = m[0]!; ear.rz = m[2]!;
    const roof = 1 - MathUtils.smoothstep(places.now.meter(probe.set(ear.x, ear.y, ear.z)), 0.10, 0.42); shelter += (roof - shelter) * (1 - Math.exp(-dt * 2.5));
    let about = 0; if (!visit.inside) for (const p of crowd.people) if (Math.hypot(p.fig.x - ear.x, p.fig.z - ear.z) < 16) about++;
    sound.update(dt, U.uTime.value, ear, shelter, about);
  };
  const settle = (dt: number) => { listen(dt); prompt(); if (!menu && !cam.enabled) { follow.forward(ahead); compass.update(hero.pos, ahead.x, ahead.z, visit.inside ? visit.bearings() : spots, visit.inside && visit.bout!.state === 'fight'); } if (!visit.inside) crowd.update(dt); puffs.update(dt, U.uTime.value); U.uFade.value = follow.opacity(subject()); ui.carry(hero.load); };
  cam.go(SHOTS[Math.max(0, Math.min(SHOTS.length - 1, Number(query.get('view') ?? 1) - 1))]!);

  let scale = quality.maxScale;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(1);
    renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false);
    // Render at no more than 1080p worth of pixels per screen, then let the final pass upscale.
    const cap = Math.min(1, Math.sqrt((1920 * 1080 * 1.05) / (w * dpr * h * dpr))) * scale;
    post.setSize(Math.max(320, Math.round(w * dpr * cap)), Math.max(180, Math.round(h * dpr * cap)));
    pxH.value = h * dpr * cap;
    cam.camera.aspect = w / h;
    cam.camera.updateProjectionMatrix();
  };
  resize();
  // Kept in this browser if it allows it.
  const saved = (k: string, d: number) => { try { const v = localStorage.getItem('ebbmarket.' + k); return v === null || !Number.isFinite(+v) ? d : +v; } catch { return d; } };
  const keep = (k: string, v: number) => { try { localStorage.setItem('ebbmarket.' + k, String(v)); } catch { /* private window */ } };
  const setting = (id: string, d: number, set: (v: number) => void) => ui.slider('set-' + id, saved(id, d), (v) => { set(v); keep(id, v); });
  setting('sound', 0.8, (v) => { sound.volume = v; if (front) front.sound = v; });
  setting('shake', 0.6, (v) => (follow.shakeAmount = v));
  setting('blur', 1, (v) => (post.motionBlur = v));
  setting('look', 1, (v) => (input.sensitivity = v));
  setting('text', 1, (v) => document.body.style.setProperty('--text', String(v)));
  const nextQuality = () => {
    const names = Object.keys(QUALITY) as QualityName[], next = names[(names.indexOf(quality.name) + 1) % names.length]!;
    let kept = false;
    try { localStorage.setItem('ebbmarket.quality', next); kept = stored() === next; } catch { /* private window: the address carries the choice instead */ }
    if (kept && !query.has('q')) location.reload();
    else { const u = new URL(location.href); u.searchParams.set('q', next); location.href = u.href; }
  };
  ui.rename('t-quality', `Quality: ${quality.name}`);
  if (!document.fullscreenEnabled) document.getElementById('t-full')!.remove();
  canvas.addEventListener('pointerdown', () => { if (touch.on && ui.settingsOpen) ui.toggleSettings(false); });
  addEventListener('resize', resize);
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && ui.settingsOpen) ui.toggleSettings(false);
    if (e.target instanceof HTMLInputElement) { if (e.code === 'KeyP') ui.toggleSettings(false); return; }
    const d = /^Digit([1-9])$/.exec(e.code); if (d && cam.enabled && SHOTS[+d[1]! - 1]) ui.announce(SHOTS[+d[1]! - 1]!.name);
  });

  const stats = { view: 0, calls: 0, shadowCalls: 0, triangles: 0, ms: 0 };
  const look = new Vector3(), probe = new Vector3();
  const metered = (c: FreeCamera['camera']) => {
    // Opens up when facing away from the sun or standing in shade; closes toward the light.
    c.getWorldDirection(look);
    let sky = 0;
    for (const d of [0, 4, 9]) sky += places.now.meter(probe.copy(c.position).addScaledVector(look, d)) / 3;
    const toward = MathUtils.smoothstep(look.dot(SUN_DIR), -0.35, 0.98);
    return places.now.exposure * MathUtils.lerp(1.75, 1.08, toward) * MathUtils.lerp(1.5, 0.86, Math.min(1, sky * 1.35));
  };
  const frame = (dt: number) => {
    U.uTime.value += dt;
    const c = cam.camera;
    c.updateMatrixWorld();
    renderer.info.reset();
    if (places.inside) visit.room?.props.update(c.position, quality.lod, fresh);
    else { world.props.update(c.position, quality.lod, fresh); crowd.view(c, !cam.enabled); gulls.update(U.uTime.value); }
    lamps.update(c.position, U.uTime.value);
    shadows.update(renderer, c, fresh);
    stats.shadowCalls = shadows.calls;
    const want = metered(c);
    post.exposure = fresh ? want : post.exposure + (want - post.exposure) * (1 - Math.exp(-dt * 3));
    post.render(scene, c, dt, cam.enabled ? cam.speed : follow.speed, fresh);
    if (dim > 0) { dim = 0; post.exposure *= 0.18; }
    fresh = false;
    stats.calls = renderer.info.render.calls;
    stats.triangles = renderer.info.render.triangles;
    stats.view = post.viewTriangles;
  };

  // Automatic resolution: drop quickly when frames run long, climb back slowly, and remember what failed.
  let acc = 0, n = 0, good = 0, ceiling = quality.maxScale;
  const adapt = (ms: number) => {
    if (document.hidden || ms > 1000) return;
    acc += ms;
    if (++n < 45 && acc < 3000) return;
    const avg = (stats.ms = acc / n);
    acc = n = 0;
    if (avg > 18.6 && scale > quality.minScale) { ceiling = Math.max(quality.minScale, scale - 0.02); scale = Math.max(quality.minScale, scale * Math.max(0.82, Math.sqrt(16.7 / avg))); good = 0; resize(); }
    else if (avg < 17.4 && ++good > 6 && scale < ceiling) { scale = Math.min(ceiling, scale + 0.05); good = 0; resize(); }
  };

  visit.wire({ lost, ui });
  await ui.progress('Opening the street', 1);
  // Test hook: tools/shoot.mjs drives frames by hand so that captures are repeatable.
  if (query.has('manual')) {
    ui.hide();
    document.getElementById('load')!.remove();
    Object.assign(window, { ebb: { dungeon: { weave, links, hops, muster }, visit, pass, onward, lost, HERE, LOW_TIDE, places, frame, cam, post, stats, world: world.stats, SHOTS, U, shadows, hero, follow, meet, puffs, crowd, sound, bank, sources, ear, Mixer, listen, collider: world.collider, subject, settle, free, begin, at, input, play, sign, toPost, stage, menu: (on: boolean) => { menu = on; if (!on) follow.stage = null; }, cut: () => (fresh = true), go: (i: number) => { cam.go(SHOTS[i]!); fresh = true; } } });
    return;
  }
  if (!front && !cam.enabled) begin(!matchMedia('(prefers-reduced-motion: reduce)').matches);
  frame(1 / 60);
  ui.ready();
  if (!front) { document.getElementById('t-map')!.remove(); document.getElementById('t-main')!.remove(); }
  else {
    const s = sign!; s.onSound = (kind, p, force) => sound.shot(kind, p.x, p.y, p.z, force);
    ui.onSheet = (on) => { if (!on) { ui.rename('t-main', 'Main menu'); front.sheetClosed(); } };
    /** Out of the menu: the signpost stays where it is until she has passed it. */
    const leave = () => { menu = false; follow.stage = null; input.release(); input.clear(); touch.clear(); wantDodge = false; };
    menu = true; toPost(front.picked);
    front.attach({
      hold, choose: (i) => s.choose(i), press: (i) => s.press(i), sheet: (on) => { ui.rename('t-main', on ? 'Back to the signpost' : 'Main menu'); ui.toggleSettings(on); },
      travel: async (p) => { menu = false; s.show(false); crowd.post = null; await travel(p); },
      play: () => { leave(); ui.wake(); }, meet: () => { leave(); meet(true); }, descend: async () => { await pass(true); menu = false; s.show(false); crowd.post = null; },
      menu: async (pick) => { if (passing) return false; passing = true; dark.classList.add('on'); line.textContent = ''; await wait(330); passing = false; if (visit.inside) await pass(false, true); meet(false); if (cam.enabled) free(false); menu = true; toPost(pick); dim = 1; dark.classList.remove('on'); return true; },
      where: () => { const [s, t] = toStreet(hero.pos.x, hero.pos.z), [a, b] = onChart(s, t), [q, w] = toStreet(hero.pos.x + Math.sin(hero.yaw), hero.pos.z + Math.cos(hero.yaw)), [c, d] = onChart(q, w); return { s, t, yaw: Math.atan2((c - a) * 1536, (b - d) * 2280), below: visit.inside }; },
      plan: () => (visit.inside ? visit.plan() : null), walk: (id) => onward('gate', id as RoomId), ring: () => { if (visit.ring()) ui.announce('The bell is heard up on the quay'); },
      stuck: () => (visit.inside && visit.bout!.state === 'fight' ? 'Not while it is hunting you' : ''),
    });
    fresh = true; frame(1 / 60);
  }
  if (query.has('probe') || query.has('state')) { // Read-only state for tools/touch.mjs.
    let dodges = 0, was = false;
    Object.assign(window, { below: { visit, onward, pass, hero, input }, probe: () => ({ s: +toStreet(hero.pos.x, hero.pos.z)[0].toFixed(2), t: +toStreet(hero.pos.x, hero.pos.z)[1].toFixed(2), clear: +hero.world.clearance(hero.pos.x, hero.pos.z).toFixed(2), quality: quality.name, touch: touch.on, speed: +Math.hypot(hero.vel.x, hero.vel.z).toFixed(2), yaw: follow.yaw, dodges, sprint: touch.sprint, kg: Math.round(hero.load * 38), free: cam.enabled, close: follow.close, still: follow.still, post: !!sign?.up, sheet: ui.settingsOpen, sound: sound.state, voices: sound.mixer?.stats ?? null, people: crowd.people.length, hall: visit.inside, weapon: hero.fight.weapon, swings: hero.fight.swings, health: Math.round(hero.fight.health), room: visit.inside ? visit.room!.id : '', hauling: visit.run.open, pack: visit.pack.length }) });
    setInterval(() => { const d = !!hero.dodging; if (d && !was) dodges++; was = d; }, 20);
  }
  let last = -1;
  renderer.setAnimationLoop((now: number) => {
    // The first timestamp can predate a slow first frame, so the clock starts from it and never runs backwards.
    const ms = last < 0 ? 1000 / 60 : Math.max(0, now - last);
    last = now;
    if (held) return;
    const dt = Math.min(0.05, ms / 1000);
    if (menu) front?.beat();
    play(dt);
    frame(dt);
    adapt(ms);
    ui.readout(`${(1000 / Math.max(1, stats.ms || ms)).toFixed(0)} fps  ${quality.name}  ${(scale * 100).toFixed(0)}%\n${stats.calls} draws  ${(stats.view / 1e6).toFixed(2)} M triangles`);
  });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); renderer.setAnimationLoop(null); front?.fail(); ui.fail('The graphics driver reset. Reload the page to continue.'); document.getElementById('load')!.classList.remove('gone'); });
}

interface Homecoming { small: string; big: string; under: string; kind: 'start' | 'done' | 'lost' }
/** Called once by boot.ts, with the pages in front of the game or without them. */
export const run = start;
