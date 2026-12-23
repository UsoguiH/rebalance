import { PMREMGenerator, Vector3, type DirectionalLight, type Object3D, type Scene, type Texture, type WebGLRenderer } from 'three';
import { bakeAmbient, type SkyMeter } from '../render/ambient';
import type { Lamps } from '../render/lamps';
import { U } from '../render/materials';
import { BATH_MOOD, setMood, STREET_MOOD, type Mood } from '../render/mood';
import { SUN_DIR } from '../render/palette';
import type { Post } from '../render/post';
import type { SunShadows } from '../render/shadows';
import type { LampSpot } from '../world/kit';
import type { Hall } from './hall';
import { CX, CZ, TIDE, WATER } from './shape';

interface Place { mood: Mood; min: Vector3; max: Vector3; shown: Object3D[]; casts: Object3D[]; lamps: LampSpot[]; exposure: number; vol: Texture | null; volMin: Vector3; volInv: Vector3; meter: SkyMeter; env: Texture | null }
interface Stage { renderer: WebGLRenderer; scene: Scene; shadows: SunShadows; post: Post; sun: DirectionalLight; lamps: Lamps }

/** Two places share one scene: only one of them is ever shown, lit, or casts a shadow. */
export class Places {
  inside = false;
  private street: Place;
  private hall: Place | null = null;
  constructor(private s: Stage, min: Vector3, max: Vector3, exposure: number, meter: SkyMeter) {
    this.street = { mood: STREET_MOOD, min, max, shown: [], casts: [], lamps: s.lamps.spots, exposure, vol: U.uVol.value, volMin: U.uVolMin.value.clone(), volInv: U.uVolInv.value.clone(), meter, env: s.scene.environment };
  }
  get now() { return this.inside ? this.hall! : this.street; }
  /** Everything that is in the street and nowhere else. */
  owns(shown: Object3D[], casts: Object3D[]) { this.street.shown = shown; this.street.casts = casts; }

  /** Lights the hall for the first time. Called with the picture dark. */
  open(h: Hall, shown: Object3D[], casts: Object3D[], people: Object3D[]) {
    const { renderer, scene, shadows } = this.s;
    U.uRoom.value.set(CX, CZ, WATER, TIDE);
    const p: Place = { mood: BATH_MOOD, min: new Vector3(CX - 12, -2, CZ - 12), max: new Vector3(CX + 12, 10, CZ + 12), shown: [h.group, ...shown], casts: [...h.casters], lamps: h.lamps, exposure: 1.25, vol: null, volMin: new Vector3(), volInv: new Vector3(), meter: () => 0.3, env: null };
    this.hall = p; this.go(true, false);
    p.meter = bakeAmbient(renderer, shadows, SUN_DIR, new Vector3(CX - 9, -1, CZ - 9), new Vector3(CX + 9, 10, CZ + 9), 0.4, 60);
    p.vol = U.uVol.value; p.volMin.copy(U.uVolMin.value); p.volInv.copy(U.uVolInv.value);
    // Reflections: the hall itself, seen from the middle, with nobody in it.
    const seen = people.map((o) => o.visible); for (const o of people) o.visible = false;
    shadows.renderStatic(renderer, p.min, p.max);
    const gen = new PMREMGenerator(renderer); p.env = gen.fromScene(scene, 0.02, 0.1, 40, { position: new Vector3(CX, 1.5, CZ) }).texture; gen.dispose(); scene.environment = p.env; people.forEach((o, i) => (o.visible = seen[i]!));
    p.casts.push(...casts); for (const c of casts) c.visible = true;
  }

  private was = new Map<Object3D, boolean>();
  go(inside: boolean, lit = true) {
    const from = this.inside ? this.hall! : this.street, to = inside ? this.hall! : this.street, { renderer, scene, shadows, post, sun, lamps } = this.s;
    if (from !== to) for (const o of [...from.shown, ...from.casts]) { this.was.set(o, o.visible); o.visible = false; }
    for (const o of [...to.shown, ...to.casts]) o.visible = this.was.get(o) ?? true;
    this.inside = inside; setMood(to.mood, sun, post); lamps.spots = to.lamps;
    if (to.vol) { U.uVol.value = to.vol as typeof U.uVol.value; U.uVolMin.value.copy(to.volMin); U.uVolInv.value.copy(to.volInv); }
    if (to.env) scene.environment = to.env;
    if (lit) shadows.renderStatic(renderer, to.min, to.max);
  }
}
