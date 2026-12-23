import { Color, Vector2, Vector3, Vector4, type DirectionalLight } from 'three';
import { U } from './materials';
import { SUN_COLOR, SUN_DIR, SUN_INTENSITY } from './palette';
import type { Post } from './post';

/** Everything that makes the light of one place: sun, air, shade and the colours the picture is pulled toward. */
export interface Mood {
  sun: Vector3; sunColor: Color; sunPower: number;
  haze: Vector4; warm: Color; mid: Color; cool: Color; bounce: Color;
  /** Least and most sky light a surface can get. */
  ambient: Vector2; rim: number;
  /** Colour of light shafts; how far they are followed, and the height at which the air thins. */
  shaft: Vector3; reach: Vector2;
  shadow: string; middle: string; high: string; lift: Vector3; ceiling: Vector3; hot: Vector3; grade: number; vignette: number; key: number;
}

export const STREET_MOOD: Mood = {
  sun: SUN_DIR.clone(), sunColor: SUN_COLOR.clone(), sunPower: SUN_INTENSITY,
  haze: U.uHaze.value.clone(), warm: U.uHazeWarm.value.clone(), mid: U.uHazeMid.value.clone(), cool: U.uHazeCool.value.clone(), bounce: U.uBounce.value.clone(),
  ambient: U.uAmb.value.clone(), rim: 1,
  shaft: new Vector3(1, 0.6, 0.31).multiplyScalar(0.1), reach: new Vector2(46, 5.5),
  shadow: '#1A1310', middle: '#6B5140', high: '#D8BC98', lift: new Vector3(0.050, 0.037, 0.030), ceiling: new Vector3(0.875, 0.755, 0.610), hot: new Vector3(0.985, 0.90, 0.76), grade: 0.26, vignette: 0.3, key: 0.19,
};

/** Noon falls straight down the broken dome into green, wet shade. */
export const BATH_MOOD: Mood = {
  sun: new Vector3(-0.42, 0.80, -0.43).normalize(), sunColor: new Color('#FFE3B4'), sunPower: 7.2,
  haze: new Vector4(0.022, 3.2, 0.008, 0.55), warm: new Color(0.62, 0.52, 0.34), mid: new Color(0.115, 0.150, 0.135), cool: new Color(0.052, 0.084, 0.086), bounce: new Color(1.25, 1.22, 0.92),
  ambient: new Vector2(2.3, 5.2), rim: 2.1,
  shaft: new Vector3(1.0, 0.84, 0.55).multiplyScalar(0.20), reach: new Vector2(17, 9),
  shadow: '#0F1A1C', middle: '#3E5450', high: '#C9B79A', lift: new Vector3(0.024, 0.036, 0.038), ceiling: new Vector3(0.90, 0.83, 0.70), hot: new Vector3(0.99, 0.95, 0.84), grade: 0.30, vignette: 0.34, key: 0.215,
};

/** SUN_DIR is shared by every shader and shadow camera, so it is changed in place. */
export function setMood(m: Mood, light: DirectionalLight, post: Post) {
  SUN_DIR.copy(m.sun); light.position.copy(m.sun).multiplyScalar(100); light.color.copy(m.sunColor); light.intensity = m.sunPower;
  U.uSunCol.value.set(m.sunColor.r, m.sunColor.g, m.sunColor.b).multiplyScalar(m.sunPower);
  U.uHaze.value.copy(m.haze); U.uHazeWarm.value.copy(m.warm); U.uHazeMid.value.copy(m.mid); U.uHazeCool.value.copy(m.cool); U.uBounce.value.copy(m.bounce);
  U.uAmb.value.copy(m.ambient); U.uRim.value = m.rim;
  post.mood(m);
}
