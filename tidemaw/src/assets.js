// Loads CC0 assets (Poly Haven) with progress: PBR texture sets, HDR sky, GLTF props.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

export const A = { tex: {}, models: {}, hdr: null, env: null, sunDir: new THREE.Vector3(0.3, 0.85, -0.4).normalize() };

const SETS = {
  sand: 'coast_sand_01',
  reef: 'coral_ground_02',
  rock: 'dark_rock',
  stone: 'coral_fort_wall_01',
  snow: 'snow_02',
  gravel: 'aerial_rocks_02',
};
const MODELS = { chest: 'treasure_chest', boulder: 'namaqualand_boulder_02', shell: 'lambis_shell' };

export async function loadAssets(renderer, onProgress) {
  const jobs = [];
  let done = 0;
  const step = () => { done++; onProgress(done / jobs.length); };
  const tl = new THREE.TextureLoader();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const [key, name] of Object.entries(SETS)) {
    A.tex[key] = {};
    for (const [slot, suffix] of [['d', 'diff'], ['n', 'nor_gl'], ['arm', 'arm']]) {
      jobs.push(tl.loadAsync(`assets/tex/${name}_${suffix}_1k.jpg`).then((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.anisotropy = aniso;
        if (slot === 'd') t.colorSpace = THREE.SRGBColorSpace;
        A.tex[key][slot] = t; step();
      }));
    }
  }
  // binary assets come base64-packed in assets/pack.js (see tools/pack.mjs)
  const PK = window.TIDEMAW_PACK;
  if (!PK) throw new Error('assets/pack.js missing');
  const bytes = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
  const hdrTex = () => new Promise((res) => setTimeout(() => {
    const hl = new HDRLoader(), t = new THREE.DataTexture();
    hl._applyTexData(t, hl.parse(bytes(PK.sky)));
    res(t);
  }, 0));
  jobs.push(hdrTex().then((t) => {
    t.mapping = THREE.EquirectangularReflectionMapping;
    A.hdr = t;
    // locate the sun (brightest texel) so lights, shafts and highlights match the sky
    const { data, width: W, height: H } = t.image;
    const f = t.type === THREE.HalfFloatType ? THREE.DataUtils.fromHalfFloat : (v) => v;
    let best = -1, bi = 0;
    for (let i = 0; i < W * H; i += 1) { const l = f(data[i * 4]) + f(data[i * 4 + 1]) + f(data[i * 4 + 2]); if (l > best) { best = l; bi = i; } }
    const u = ((bi % W) + 0.5) / W, v = 1 - (Math.floor(bi / W) + 0.5) / H;
    const el = (v - 0.5) * Math.PI, az = (u - 0.5) * Math.PI * 2;
    A.sunDir = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)).normalize();
    const pm = new THREE.PMREMGenerator(renderer);
    A.env = pm.fromEquirectangular(t).texture;
    pm.dispose();
    step();
  }));
  const gl = new GLTFLoader();
  for (const [key, name] of Object.entries(MODELS)) {
    jobs.push(gl.parseAsync(bytes(PK.models[name]), `assets/models/${name}/`).then((g) => { A.models[key] = g.scene; step(); }));
  }
  await Promise.all(jobs);
  return A;
}

// First mesh (geometry + material) found in a loaded model, with geometry centered on its base.
export function modelMesh(key) {
  let found = null;
  A.models[key].traverse((o) => { if (!found && o.isMesh) found = o; });
  return found;
}
