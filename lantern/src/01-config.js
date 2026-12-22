// =====================================================================
// 1. CONFIG: every lighting and image value lives here
// =====================================================================
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';

const CONFIG = {
  seed: 7,
  camera: { fov: 24, pitch: 38, yaw: 45, dist: 31, target: [0.5, 1.9, -4.1] },
  move: { run: 2.95, accel: 13, brake: 17, pivot: .17 },                 // m/s, m/s2, seconds
  follow: { dist: 23.5, pitch: 38, fx: .15, fy: .85, fz: -.65, ahead: 1.15 },
  fight: {                                                                // seconds, metres, points of light
    swing: [[.090, .070, .180], [.070, .070, .180], [.180, .080, .320]],  // anticipation, strike, recovery
    step: [.18, .18, .46], damage: [1, 1, 2], reach: .84, link: .55, buffer: .150,
    roll: { time: .380, safe: [.040, .260], dist: 2.15 },
    stop: [.067, .067, .083, .083], flash: 1, light: 5, rebuild: 16,
    sweeper: { raise: .52, hold: .26, sweep: .27, recover: 1.05, damage: 1 },
    sentinel: { wind: 1.15, warn: .34, thrust: .13, lunge: .62, recover: 1.45, damage: 2 },
  },
  feel: { shake: 1 },
  views: [                                                                // camera zones: place, radius, distance factor, pitch change, shift into the scene / right
    { x: .9, z: -8.6, r: 5.2, dist: 1.24, pitch: -.6, fwd: 1.3, right: .4 },     // the arch: pull back, let the gate in
    { x: 9.6, z: -1.6, r: 5.0, dist: 1.0, pitch: .5, fwd: .6, right: -1.6 },     // the beach
    { x: 1.0, z: 1.6, r: 4.0, dist: .97, pitch: .8, fwd: .2, right: 0 },         // wading
  ],
  sound: { volume: 0.8 },
  sun: {
    color: '#FFB87A', intensity: 3.5,
    elevation: 25,      // degrees above horizon
    azimuth: 75,        // degrees from "straight behind the scene", towards screen right
    softness: 0.016,    // penumbra growth per metre between blocker and receiver
    cloud: 0.18,        // strength of drifting cloud shadows
  },
  ambient: {
    sky: '#5C93B8', skyI: 0.62,
    ground: '#C9784E', groundI: 0.10,
    env: 0.30,          // directional ambient from the procedural sky
    bounce: 0.75,        // baked one-bounce light
    aoPower: 1.25,
  },
  fog: {
    warm: '#D89A7C', cool: '#3D5F82', density: 0.0125, base: -58, height: 30,
    mist: 0.05, inscatter: 0.62,
  },
  shafts: { strength: 0.11, steps: 22 },
  water: { shallow: '#4FC3B5', deep: '#0F4C5C', clarity: 0.62, waves: 1.0, reflect: 1.0, glint: 1.0, foam: 0.9 },
  lantern: { color: '#FFC36B', intensity: 3.9, radius: 5.0 },
  ao: { radius: 0.8, strength: 1.0, tint: '#14282c' },
  dof: { amount: 1.0, near: 12, far: 40, max: 2.4 },
  bloom: { threshold: 1.55, strength: 0.16 },
  grade: {
    tonemap: 'aces',    // 'aces' | 'agx' | 'neutral'
    exposure: 1.0, lift: '#1F4E5F', liftI: 0.05, gain: '#FFD9B0', gainI: 0.35, contrast: 0.22, saturation: 1.03,
    vignette: 0.16, grain: 0.012,
  },
  wind: { dir: [-0.86, 0.5], strength: 1.0 },
  quality: {
    high:   { scale: 1.0,  msaa: 4, shadow: 4096, taps: 26, dof: true,  vol: 0.5,  volSteps: 22, ao: 0.5,  aoTaps: 14, lanternShadow: true },
    medium: { scale: 1.0,  msaa: 2, shadow: 2048, taps: 10, dof: true,  vol: 0.33, volSteps: 16, ao: 0.5,  aoTaps: 9,  lanternShadow: false },
    low:    { scale: 0.75, msaa: 0, shadow: 1024, taps: 7,  dof: false, vol: 0.25, volSteps: 12, ao: 0.34, aoTaps: 7,  lanternShadow: false },
  },
};
