import { PMREMGenerator, Vector3, type DirectionalLight, type Object3D, type Scene, type Texture, type WebGLRenderer } from 'three';
import { bakeAmbient, type SkyMeter } from '../render/ambient';
import type { Lamps } from '../render/lamps';
import { U } from '../render/materials';
import { setMood, STREET_MOOD, type Mood } from '../render/mood';
import { SUN_DIR } from '../render/palette';
import type { Post } from '../render/post';
import type { SunShadows } from '../render/shadows';
import type { LampSpot } from '../world/kit';
import type { Room } from './plan';
import { CX, CZ, TIDE } from './shape';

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

  /** Lights a room of the bathhouse. Called with the picture dark; whatever was lit before is thrown away. */
  open(h: Room, shown: Object3D[], casts: Object3D[], people: Object3D[]) {
    const { renderer, scene, shadows } = this.s, old = this.hall, pad = h.id === 'hall' ? 3 : 1; U.uRoom.value.set(CX, CZ, h.water.level, TIDE); U.uFloor.value.set(h.mosaic[0], h.mosaic[1], h.mosaic[2], 0); U.uOut.value.forEach((v) => v.set(0, -99, 0, 0));
    const p: Place = { mood: h.mood, min: h.min, max: h.max, shown: [h.group, ...shown], casts: [...h.casters], lamps: h.lamps, exposure: h.exposure, vol: null, volMin: new Vector3(), volInv: new Vector3(), meter: () => 0.3, env: null };
    if (old && this.inside) this.go(false, false); this.was.clear(); for (const o of [...p.shown, ...p.casts, ...casts]) o.visible = true; for (const c of casts) c.visible = false; const seen = people.map((o) => o.visible); for (const o of people) o.visible = false;
    this.hall = p; this.go(true, false); for (const o of people) o.visible = false;
    // A little margin keeps the edge of the baked light out of sight, and the light itself out of the walls.
    const lo = h.min.clone().add(new Vector3(pad, 1, pad)), hi = h.max.clone().sub(new Vector3(pad, 0, pad)); p.meter = bakeAmbient(renderer, shadows, SUN_DIR, lo, hi, 0.4, 60); if (old) { old.vol?.dispose(); old.env?.dispose(); }
    p.vol = U.uVol.value; p.volMin.copy(U.uVolMin.value); p.volInv.copy(U.uVolInv.value);
    // Reflections: the room itself, seen from the middle, with nobody in it.
    shadows.renderStatic(renderer, p.min, p.max);
    const gen = new PMREMGenerator(renderer); p.env = gen.fromScene(scene, 0.02, 0.1, 40, { position: new Vector3(CX, 1.5, CZ) }).texture; gen.dispose(); scene.environment = p.env; people.forEach((o, i) => (o.visible = seen[i]!));
    p.casts.push(...casts); for (const c of casts) c.visible = true;
  }
  /** Things that come and go while she is in the room. */
  add(o: Object3D, cast?: Object3D) { this.hall?.shown.push(o); if (cast) this.hall?.casts.push(cast); }
  drop(o: Object3D, cast?: Object3D) { const h = this.hall; if (!h) return; h.shown = h.shown.filter((q) => q !== o); h.casts = h.casts.filter((q) => q !== cast); }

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
