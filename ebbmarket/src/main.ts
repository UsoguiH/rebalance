import { DirectionalLight, MathUtils, NoToneMapping, Scene, Vector3, WebGLRenderer } from 'three';
import { assetFiles } from './assets/slots';
import { buildSignAtlas } from './assets/signs';
import { FreeCamera, SHOTS } from './camera/free';
import { bakeAmbient } from './render/ambient';
import { Lamps } from './render/lamps';
import { U } from './render/materials';
import { SUN_COLOR, SUN_DIR, SUN_INTENSITY } from './render/palette';
import { Post } from './render/post';
import { QUALITY, type QualityName } from './render/quality';
import { SunShadows } from './render/shadows';
import { skyDome, skyEnvironment } from './render/sky';
import { bakeTextures } from './render/textures';
import { Overlay } from './ui/overlay';
import { dustMotes } from './world/motes';
import { buildWorld } from './world/world';

const query = new URLSearchParams(location.search);
const ui = new Overlay();
const BASE_EXPOSURE = 0.84;

const stored = () => { try { return localStorage.getItem('ebbmarket.quality'); } catch { return null; } };
const pickQuality = (): QualityName => { const v = query.get('q') ?? stored(); return v && v in QUALITY ? (v as QualityName) : 'high'; };

async function start() {
  const canvas = document.getElementById('view') as HTMLCanvasElement;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
  if (!gl) throw new Error('Ebbmarket needs WebGL 2. Turn on hardware acceleration in your browser settings, then reload.');
  const renderer = new WebGLRenderer({ canvas, context: gl, antialias: false });
  renderer.toneMapping = NoToneMapping;
  renderer.info.autoReset = false;
  const quality = QUALITY[pickQuality()];

  await ui.progress('Mixing plaster and rust', 0.08);
  await Promise.all([document.fonts.load('800 40px "Big Shoulders Display"'), document.fonts.load('700 40px "Barlow Condensed"')]);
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
  scene.add(skyDome());

  const sun = new DirectionalLight(SUN_COLOR, SUN_INTENSITY);
  sun.position.copy(SUN_DIR).multiplyScalar(100);
  scene.add(sun);
  const lamps = new Lamps(world.lamps);
  scene.add(lamps.group);
  const pxH = { value: 1080 };
  scene.add(dustMotes(900, pxH));

  const cam = new FreeCamera(canvas), post = new Post(renderer, quality);
  cam.onInput = () => ui.wake();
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
  addEventListener('resize', resize);
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyI') ui.showStats = !ui.showStats;
    if (e.code === 'KeyO') {
      const names = Object.keys(QUALITY) as QualityName[], next = names[(names.indexOf(quality.name) + 1) % names.length]!;
      let kept = false;
      try { localStorage.setItem('ebbmarket.quality', next); kept = stored() === next; } catch { /* private window: the address carries the choice instead */ }
      if (kept && !query.has('q')) location.reload();
      else { const u = new URL(location.href); u.searchParams.set('q', next); location.href = u.href; }
    }
    const d = /^Digit([1-9])$/.exec(e.code); if (d && SHOTS[+d[1]! - 1]) ui.announce(SHOTS[+d[1]! - 1]!.name);
  });

  const stats = { view: 0, calls: 0, shadowCalls: 0, triangles: 0, ms: 0 };
  let fresh = true;
  const look = new Vector3(), probe = new Vector3();
  const metered = (c: FreeCamera['camera']) => {
    // Opens up when facing away from the sun or standing in shade; closes toward the light.
    c.getWorldDirection(look);
    let sky = 0;
    for (const d of [0, 4, 9]) sky += meter(probe.copy(c.position).addScaledVector(look, d)) / 3;
    const toward = MathUtils.smoothstep(look.dot(SUN_DIR), -0.35, 0.98);
    return BASE_EXPOSURE * MathUtils.lerp(1.75, 0.86, toward) * MathUtils.lerp(1.5, 0.86, Math.min(1, sky * 1.35));
  };
  const frame = (dt: number) => {
    U.uTime.value += dt;
    const c = cam.camera;
    c.updateMatrixWorld();
    renderer.info.reset();
    world.props.update(c.position, quality.lod, fresh);
    lamps.update(c.position, U.uTime.value);
    shadows.update(renderer, c, fresh);
    stats.shadowCalls = shadows.calls;
    const want = metered(c);
    post.exposure = fresh ? want : post.exposure + (want - post.exposure) * (1 - Math.exp(-dt * 3));
    post.render(scene, c, dt, cam.speed, fresh);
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

  await ui.progress('Opening the street', 1);
  // Test hook: tools/shoot.mjs drives frames by hand so that captures are repeatable.
  if (query.has('manual')) {
    ui.hide();
    document.getElementById('load')!.remove();
    Object.assign(window, { ebb: { frame, cam, post, stats, world: world.stats, SHOTS, U, shadows, go: (i: number) => { cam.go(SHOTS[i]!); fresh = true; } } });
    return;
  }
  frame(1 / 60);
  ui.ready();
  let last = performance.now();
  renderer.setAnimationLoop((now: number) => {
    const ms = now - last;
    last = now;
    const dt = Math.min(0.05, ms / 1000);
    cam.update(dt);
    frame(dt);
    adapt(ms);
    ui.readout(`${(1000 / Math.max(1, stats.ms || ms)).toFixed(0)} fps  ${quality.name}  ${(scale * 100).toFixed(0)}%\n${stats.calls} draws  ${(stats.view / 1e6).toFixed(2)} M triangles`);
  });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); renderer.setAnimationLoop(null); ui.fail('The graphics driver reset. Reload the page to continue.'); document.getElementById('load')!.classList.remove('gone'); });
}

start().catch((e: unknown) => { console.error(e); ui.fail(e instanceof Error ? e.message : String(e)); });
