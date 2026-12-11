import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Edges, Html, OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import fontUrl from "@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff?url";
import { allRooms, getState, useStore } from "../lib/store";
import { enterRoom, inspect, setUi } from "../lib/ui";
import { LOBBY_ID } from "../rooms";
import type { Item } from "../types";
import * as sfx from "../lib/sfx";
import { BUILD_ID, buildLots, EYE, junctionCount, movesFrom, poseOf, SPACING, WH_D, WH_H, WH_W, type FpPose, type Lot, type Node } from "./layout";
import { flash, getWorld, registerCommands, setWorld, useWorld, world, type Dir } from "./state";
import { swatch } from "./swatch";

// ---------------------------------------------------------------------------
// World time: things only really move while you move (time crawls when you stand still).
const clock = { t: 0, scale: 0.08 };

const PAPER = "#f2f3f6";
const HOT = "#ff2a3d";

export function World({ active }: { active: boolean }) {
  const custom = useStore((s) => s.customRooms);
  const lots = useMemo(() => buildLots(allRooms().all), [custom]); // eslint-disable-line react-hooks/exhaustive-deps
  const switching = useWorld((w) => w.switching);
  const doorFade = useWorld((w) => w.doorFade);

  return (
    <div className="absolute inset-0 transition-[filter] duration-300" style={{ filter: switching ? "grayscale(1) contrast(1.15) brightness(1.05)" : "none" }}>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ fov: 62, near: 0.1, far: 600, position: [0, EYE, 4] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onPointerMissed={() => setWorld({ hover: null })}
      >
        <color attach="background" args={[PAPER]} />
        <fog attach="fog" args={[PAPER, 26, 160]} />
        <hemisphereLight args={["#ffffff", "#c2c6d2", 1.25]} />
        <directionalLight position={[40, 60, 25]} intensity={1.5} />
        <directionalLight position={[-30, 20, -40]} intensity={0.35} />

        <Ground lots={lots} />
        {lots.map((l) => (
          <Warehouse key={l.id} lot={l} />
        ))}
        <Shards length={junctionCount(lots) * SPACING} />
        <GroundArrows lots={lots} />
        <Clusters lots={lots} />
        <Director lots={lots} />
      </Canvas>
      {/* white-out while stepping through a door */}
      <div className="pointer-events-none absolute inset-0 bg-white transition-opacity duration-300" style={{ opacity: doorFade ? 1 : 0 }} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Camera director: walking, orbit map, and the three-step sky "switch".

interface Pose {
  p: THREE.Vector3;
  t: THREE.Vector3;
}
type Tween = {
  to: Pose | (() => Pose);
  dur: number;
  ease?: (k: number) => number;
  walk?: boolean;
  onStart?: () => void;
  onDone?: () => void;
  // filled in when the tween starts
  from?: Pose;
  dest?: Pose;
  e?: number;
};

const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOutExpo = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));
const easeWalk = (k: number) => k * k * (3 - 2 * k);

function fpToPose({ x, z, yaw }: FpPose, pitch = 0): Pose {
  const p = new THREE.Vector3(x, EYE, z);
  const t = new THREE.Vector3(x - Math.sin(yaw) * 4, EYE + pitch * 4, z - Math.cos(yaw) * 4);
  return { p, t };
}
const pose = (p: [number, number, number], t: [number, number, number]): Pose => ({ p: new THREE.Vector3(...p), t: new THREE.Vector3(...t) });

function Director({ lots }: { lots: Lot[] }) {
  const { camera, gl, scene } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const mode = useWorld((w) => w.mode);
  const moving = useWorld((w) => w.moving);
  const queue = useRef<Tween[]>([]);
  const cur = useRef<Pose>(fpToPose(poseOf(getWorld().node, lots), 0.04));
  const look = useRef({ yaw: 0, pitch: 0, dragging: false, lastX: 0, lastY: 0 });
  const stepT = useRef(0);
  const lotsRef = useRef(lots);
  lotsRef.current = lots;

  const busy = () => queue.current.length > 0;

  const doorPitch = 0.12;
  const poseAt = (node: Node) => fpToPose(poseOf(node, lotsRef.current), node.kind === "door" ? doorPitch : 0.04);

  const push = (...t: Tween[]) => queue.current.push(...t);
  const hold = (dur: number, onDone?: () => void): Tween => ({ to: () => clonePose(cur.current), dur, onDone });

  const arrive = (node: Node) => {
    setWorld({ node, moving: false });
    if (node.kind === "door") {
      const lot = lotsRef.current.find((l) => l.id === node.id);
      if (lot) {
        const count = lot.id === LOBBY_ID ? useStoreCount() : lot.id === BUILD_ID ? -1 : roomCount(lot.id);
        flash(lot.id === BUILD_ID ? ["Build", "new"] : [...lot.room.name.split(/\s+/).slice(0, 3), count >= 0 ? String(count) : ""].filter(Boolean));
        sfx.blip();
      }
    }
  };

  const walkTo = (node: Node) => {
    const from = getWorld().node;
    const a = poseOf(from, lotsRef.current);
    const b = poseOf(node, lotsRef.current);
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    setWorld({ moving: true });
    const turnFirst = from.kind === "junction" && node.kind === "door";
    const turnLast = from.kind === "door" && node.kind === "junction";
    if (turnFirst) push({ to: fpToPose({ ...a, yaw: b.yaw }, 0.04), dur: 0.32, ease: easeInOut });
    if (turnLast) {
      // turn to face where you're going, walk, then face down the avenue
      const heading = Math.atan2(-(b.x - a.x), -(b.z - a.z));
      push({ to: fpToPose({ ...a, yaw: heading }, 0.04), dur: 0.28, ease: easeInOut });
      push({ to: fpToPose({ ...b, yaw: heading }, 0.04), dur: Math.max(0.45, dist / 11), ease: easeWalk, walk: true });
      push({ to: poseAt(node), dur: 0.3, ease: easeInOut, onDone: () => arrive(node) });
      return;
    }
    const backwards = node.kind === "junction" && from.kind === "junction" && node.j < from.j;
    push({
      to: poseAt(node),
      dur: Math.max(0.45, dist / (backwards ? 9 : 11)),
      ease: easeWalk,
      walk: true,
      onDone: () => arrive(node),
    });
  };

  const enter = (node: Node) => {
    if (node.kind !== "door") return;
    const lot = lotsRef.current.find((l) => l.id === node.id);
    if (!lot) return;
    if (lot.id === BUILD_ID) {
      setUi({ roomDialog: {} });
      return;
    }
    const a = poseOf(node, lotsRef.current);
    setWorld({ moving: true });
    push({
      to: fpToPose({ ...a, x: lot.facadeX + lot.side * 1.2 }, 0),
      dur: 0.7,
      ease: (k) => k * k,
      walk: true,
      onStart: () => setTimeout(() => setWorld({ doorFade: true }), 380),
      onDone: () => {
        enterRoom(lot.id);
        // stand back at the door, ready for when you come out
        cur.current = poseAt(node);
        setWorld({ moving: false });
        setTimeout(() => setWorld({ doorFade: false }), 250);
      },
    });
  };

  // One press is buffered while you're mid-step, so tapping ↑ ↑ → feels like a game, not a form.
  const buffered = useRef<Dir | null>(null);
  const move = (d: Dir) => {
    const w = getWorld();
    if (w.mode !== "walk" || w.switching) return;
    if (busy()) {
      buffered.current = d;
      return;
    }
    const m = movesFrom(w.node, lotsRef.current)[d];
    if (!m) return;
    if (m === "enter") enter(w.node);
    else walkTo(m);
  };

  // The map frames the neighbourhood you're standing in (not the whole avenue) so the
  // stacks stay big and readable. Scroll / pinch to zoom out for the full city.
  const mapPose = () => {
    const len = (junctionCount(lotsRef.current) - 1) * SPACING;
    const here = poseOf(getWorld().node, lotsRef.current);
    const cz = THREE.MathUtils.clamp(here.z - SPACING * 1.2, -len, 0);
    const far = camera instanceof THREE.PerspectiveCamera && camera.aspect < 1 ? 1.7 : 1; // phones: step back
    return pose([30 * far, 40 * far, cz + 40 * far], [0, 5, cz - 4]);
  };

  const toggleMap = (to?: "walk" | "orbit") => {
    const w = getWorld();
    if (w.switching || busy()) return;
    const next = to ?? (w.mode === "walk" ? "orbit" : "walk");
    if (next === w.mode) return;
    sfx.whoosh(next === "orbit");
    if (next === "orbit") {
      setWorld({ mode: "orbit", moving: true, hover: null });
      push({
        to: mapPose(),
        dur: 1.1,
        ease: easeInOut,
        onDone: () => {
          setWorld({ moving: false });
          controls.current?.target.copy(cur.current.t);
          controls.current?.update();
        },
      });
    } else {
      // pick up from wherever the orbit left the camera
      cur.current = { p: camera.position.clone(), t: controls.current?.target.clone() ?? cur.current.t.clone() };
      setWorld({ mode: "walk", moving: true, hover: null });
      push({ to: poseAt(w.node), dur: 1.1, ease: easeInOut, onDone: () => setWorld({ moving: false }) });
    }
  };

  // The switch: three jumps up into the sky, a pan, (a building rising), three jumps down.
  const dive = (id: string, opts: { build?: boolean } = {}) => {
    const w = getWorld();
    if (w.switching) return;
    const lot = lotsRef.current.find((l) => l.id === id);
    if (!lot) return;
    queue.current = [];
    if (w.mode === "orbit") cur.current = { p: camera.position.clone(), t: controls.current?.target.clone() ?? cur.current.t.clone() };
    const here = w.mode === "orbit" ? new THREE.Vector3(cur.current.t.x, 0, cur.current.t.z) : new THREE.Vector3(cur.current.p.x, 0, cur.current.p.z);
    const there = new THREE.Vector3(lot.x * 0.6, 0, lot.z);
    const door: Node = { kind: "door", id };
    setWorld({ switching: true, mode: "walk", moving: true, hover: null });

    const up = (g: THREE.Vector3, y: number, back: number): Pose => pose([g.x + back * 0.12, y, g.z + back], [g.x, 0, g.z]);
    const jumps = w.mode === "orbit" ? [[120, 0.4]] : [
      [16, 7],
      [52, 14],
      [130, 0.4],
    ];
    for (const [y, back] of jumps) {
      push({ to: up(here, y, back), dur: 0.42, ease: easeOutExpo, onStart: () => sfx.whoosh(true) }, hold(0.22));
    }
    const span = here.distanceTo(there);
    push({ to: up(there, 130, 0.4), dur: Math.min(1.6, 0.6 + span / 120), ease: easeInOut });
    if (opts.build) {
      push(
        hold(0.25, () => {
          setWorld({ rising: id, pending: null });
          sfx.build();
        }),
        hold(1.5),
      );
    } else push(hold(0.2));
    push(
      { to: up(there, 52, 14), dur: 0.42, ease: easeOutExpo, onStart: () => sfx.whoosh(false) },
      hold(0.2),
      { to: up(there, 16, 7), dur: 0.42, ease: easeOutExpo, onStart: () => sfx.whoosh(false) },
      hold(0.2),
      {
        to: poseAt(door),
        dur: 0.55,
        ease: easeOutExpo,
        onStart: () => sfx.whoosh(false),
        onDone: () => {
          setWorld({ switching: false, rising: null });
          arrive(door);
        },
      },
    );
  };

  useEffect(() => {
    registerCommands({ move, toggleMap, dive });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep the node valid if rooms are removed
  useEffect(() => {
    const n = getWorld().node;
    if (n.kind === "door" && !lots.some((l) => l.id === n.id)) {
      setWorld({ node: { kind: "junction", j: 0 } });
      cur.current = poseAt({ kind: "junction", j: 0 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lots]);

  // drag to look around (walk mode); springs back on release
  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => {
      if (getWorld().mode !== "walk") return;
      Object.assign(look.current, { dragging: true, lastX: e.clientX, lastY: e.clientY });
    };
    const moveFn = (e: PointerEvent) => {
      const l = look.current;
      if (!l.dragging) return;
      l.yaw = THREE.MathUtils.clamp(l.yaw + (e.clientX - l.lastX) * 0.004, -0.9, 0.9);
      l.pitch = THREE.MathUtils.clamp(l.pitch - (e.clientY - l.lastY) * 0.003, -0.35, 0.6);
      l.lastX = e.clientX;
      l.lastY = e.clientY;
    };
    const up = () => (look.current.dragging = false);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", moveFn);
    window.addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", moveFn);
      window.removeEventListener("pointerup", up);
    };
  }, [gl]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const w = getWorld();
    const moving = busy() || look.current.dragging;
    clock.scale = THREE.MathUtils.lerp(clock.scale, moving || w.mode === "orbit" ? 1 : 0.07, 1 - Math.pow(0.001, delta));
    clock.t += delta * clock.scale;

    const tw = queue.current[0];
    if (tw) {
      if (tw.e === undefined) {
        tw.e = 0;
        tw.from = clonePose(cur.current);
        tw.dest = typeof tw.to === "function" ? tw.to() : tw.to;
        tw.onStart?.();
      }
      tw.e += delta;
      const k = tw.dur <= 0 ? 1 : Math.min(1, tw.e / tw.dur);
      const ek = (tw.ease ?? easeInOut)(k);
      cur.current.p.lerpVectors(tw.from!.p, tw.dest!.p, ek);
      cur.current.t.lerpVectors(tw.from!.t, tw.dest!.t, ek);
      if (tw.walk) {
        stepT.current += delta;
        if (stepT.current > 0.34) {
          stepT.current = 0;
          sfx.step();
        }
      }
      if (k >= 1) {
        queue.current.shift();
        tw.onDone?.();
        if (!busy() && buffered.current) {
          const d = buffered.current;
          buffered.current = null;
          move(d);
        }
      }
    }

    // Fog follows altitude: thick and moody on the street, clear from the sky (map, switch).
    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      const h = Math.max(0, camera.position.y - EYE);
      fog.near = 26 + h * 1.6;
      fog.far = 160 + h * 2.6;
    }

    if (w.mode === "orbit" && !tw) return; // OrbitControls owns the camera

    // head bob while walking + free look offsets
    const bob = tw?.walk ? Math.sin(tw.e! * 13) * 0.045 : 0;
    const l = look.current;
    if (!l.dragging) {
      l.yaw *= 1 - Math.min(1, delta * 4);
      l.pitch *= 1 - Math.min(1, delta * 4);
    }
    camera.position.copy(cur.current.p);
    camera.position.y += bob;
    const dir = cur.current.t.clone().sub(cur.current.p);
    if (w.mode === "walk" && !w.switching && (l.yaw || l.pitch)) {
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), l.yaw);
      dir.y += l.pitch * dir.length();
    }
    camera.lookAt(camera.position.clone().add(dir));
  });

  return (
    <OrbitControls
      ref={controls}
      enabled={mode === "orbit" && !moving}
      enableDamping
      dampingFactor={0.08}
      maxPolarAngle={Math.PI / 2.15}
      minDistance={14}
      maxDistance={320}
      makeDefault={false}
    />
  );
}

const clonePose = (p: Pose): Pose => ({ p: p.p.clone(), t: p.t.clone() });
const roomCount = (id: string) => getState().items.reduce((n, i) => n + (i.room === id ? 1 : 0), 0);
const useStoreCount = () => getState().items.length;

// ---------------------------------------------------------------------------
// Scenery

function Ground({ lots }: { lots: Lot[] }) {
  const len = junctionCount(lots) * SPACING + 40;
  const dashes = Math.floor(len / 4);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -len / 2 + 20]}>
        <planeGeometry args={[600, len + 400]} />
        <meshStandardMaterial color="#f5f6f8" roughness={1} />
      </mesh>
      {/* avenue */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, -len / 2 + 20]}>
        <planeGeometry args={[6.4, len + 40]} />
        <meshStandardMaterial color="#e4e6ec" roughness={1} />
      </mesh>
      {Array.from({ length: dashes }).map((_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0.02, 18 - i * 4]}>
          <planeGeometry args={[0.12, 1.6]} />
          <meshBasicMaterial color="#cfd2db" />
        </mesh>
      ))}
      {/* side paths to every door + crossings */}
      {lots.map((l) => (
        <group key={l.id}>
          <mesh rotation-x={-Math.PI / 2} position={[(l.facadeX + l.side * 3.2) / 2, 0.012, l.z]}>
            <planeGeometry args={[Math.abs(l.facadeX) - 3.2 + 0.2, 3.6]} />
            <meshStandardMaterial color="#e4e6ec" roughness={1} />
          </mesh>
        </group>
      ))}
      {Array.from({ length: junctionCount(lots) }).map((_, j) =>
        [-2.4, -1.2, 0, 1.2, 2.4].map((x) => (
          <mesh key={`${j}-${x}`} rotation-x={-Math.PI / 2} position={[x, 0.022, -j * SPACING + 3.4]}>
            <planeGeometry args={[0.6, 1.8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        )),
      )}
      <ShadowBlobs lots={lots} />
    </group>
  );
}

let blobTex: THREE.Texture | null = null;
function shadowTexture() {
  if (blobTex) return blobTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 10, 64, 64, 64);
  grd.addColorStop(0, "rgba(20,22,35,0.28)");
  grd.addColorStop(1, "rgba(20,22,35,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  blobTex = new THREE.CanvasTexture(c);
  return blobTex;
}

function ShadowBlobs({ lots }: { lots: Lot[] }) {
  const tex = useMemo(shadowTexture, []);
  return (
    <>
      {lots
        .filter((l) => l.id !== BUILD_ID)
        .map((l) => (
          <mesh key={l.id} rotation-x={-Math.PI / 2} position={[l.x + 1.2, 0.03, l.z + 1.2]}>
            <planeGeometry args={[WH_W + 7, WH_D + 7]} />
            <meshBasicMaterial map={tex} transparent depthWrite={false} />
          </mesh>
        ))}
    </>
  );
}

function Warehouse({ lot }: { lot: Lot }) {
  const group = useRef<THREE.Group>(null);
  const crystal = useRef<THREE.Mesh>(null);
  const frame = useRef<THREE.Group>(null);
  const count = useStore((s) => (lot.id === LOBBY_ID ? s.items.length : s.items.reduce((n, i) => n + (i.room === lot.id ? 1 : 0), 0)));
  const here = useWorld((w) => w.node.kind === "door" && w.node.id === lot.id);
  const hidden = useWorld((w) => w.pending === lot.id);
  const rising = useWorld((w) => w.rising === lot.id);
  const hitRooms = useWorld((w) => w.hitRooms);
  const q = hitRooms !== null;
  const lit = !hitRooms || (hitRooms.get(lot.id) ?? 0) > 0 || (lot.id === LOBBY_ID && hitRooms.size > 0);
  const rise = useRef(hidden ? 0 : 1);
  const lobby = lot.id === LOBBY_ID;
  const s = lot.side;
  const facadeLocal = -s * (WH_W / 2);

  useFrame((_, d) => {
    if (rising) rise.current = Math.min(1, rise.current + d / 1.2);
    else if (!hidden) rise.current = 1;
    const k = hidden ? 0.0001 : 1 - Math.pow(1 - rise.current, 3);
    if (group.current) {
      group.current.scale.y = Math.max(0.0001, k);
      group.current.position.y = rising && rise.current < 1 ? (Math.random() - 0.5) * 0.08 : 0;
    }
    if (crystal.current) {
      crystal.current.rotation.y = clock.t * 0.8 + lot.z;
      crystal.current.rotation.x = clock.t * 0.35;
      crystal.current.position.y = WH_H + 2.4 + Math.sin(clock.t * 1.4 + lot.z) * 0.25;
      const target = q ? (lit ? 1.25 : 0.55) : 1;
      crystal.current.scale.setScalar(THREE.MathUtils.lerp(crystal.current.scale.x, target, 0.1));
    }
    if (frame.current) frame.current.visible = here;
  });

  if (lot.id === BUILD_ID) return <BuildPlot lot={lot} />;

  const body = lobby ? "#17181f" : "#fbfbfc";
  const ink = lobby ? "#ffffff" : "#0d0d14";
  const size = 0.55 + Math.min(1, count / 120) * 0.55;

  return (
    <group ref={group} position={[lot.x, 0, lot.z]}>
      <mesh position={[0, WH_H / 2, 0]}>
        <boxGeometry args={[WH_W, WH_H, WH_D]} />
        <meshStandardMaterial color={body} roughness={0.9} />
        <Edges color={lobby ? "#000000" : "#c4c8d2"} />
      </mesh>
      {/* roof lip */}
      <mesh position={[0, WH_H + 0.15, 0]}>
        <boxGeometry args={[WH_W + 0.5, 0.3, WH_D + 0.5]} />
        <meshStandardMaterial color={lobby ? "#0d0d12" : "#e9eaef"} roughness={0.8} />
      </mesh>
      {/* door */}
      <mesh position={[facadeLocal - s * 0.02, 1.7, 0]}>
        <boxGeometry args={[0.1, 3.4, 3.2]} />
        <meshStandardMaterial color={lobby ? HOT : "#15161c"} emissive={lobby ? HOT : "#000"} emissiveIntensity={lobby ? 0.4 : 0} />
      </mesh>
      {/* red frame around the door you're facing */}
      <group ref={frame} position={[facadeLocal - s * 0.08, 0, 0]} visible={false}>
        {[
          [0, 3.55, 0, 0.12, 0.16, 3.6],
          [0, 1.75, 1.75, 0.12, 3.6, 0.16],
          [0, 1.75, -1.75, 0.12, 3.6, 0.16],
        ].map(([x, y, z, w, h, d], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[w, h, d]} />
            <meshBasicMaterial color={HOT} />
          </mesh>
        ))}
      </group>
      {/* sign */}
      <group position={[facadeLocal - s * 0.03, 4.55, 0]} rotation-y={(-s * Math.PI) / 2}>
        <Text font={fontUrl} fontSize={lobby ? 0.82 : 0.62} color={ink} anchorX="center" anchorY="middle" maxWidth={WH_D - 1} letterSpacing={-0.02}>
          {(lobby ? "Lobby" : lot.room.name).toUpperCase()}
        </Text>
        <Text font={fontUrl} position={[0, -0.62, 0]} fontSize={0.32} color={HOT} anchorX="center" anchorY="middle" letterSpacing={0.12}>
          {`${count.toLocaleString()} ${lobby ? "IN EVERY WAREHOUSE" : count === 1 ? "COMPONENT" : "COMPONENTS"}`}
        </Text>
      </group>
      {/* the red crystal: bigger the fuller the room */}
      <mesh ref={crystal} position={[0, WH_H + 2.4, 0]} scale={1}>
        <icosahedronGeometry args={[size, 0]} />
        <meshStandardMaterial color={lit ? HOT : "#d9dbe2"} emissive={lit ? HOT : "#000"} emissiveIntensity={0.25} roughness={0.25} flatShading transparent opacity={0.92} />
      </mesh>
    </group>
  );
}

function BuildPlot({ lot }: { lot: Lot }) {
  const plus = useRef<THREE.Group>(null);
  useFrame(() => {
    if (plus.current) {
      plus.current.rotation.y = clock.t * 1.2;
      plus.current.position.y = 2.6 + Math.sin(clock.t * 2) * 0.3;
    }
  });
  const pts = useMemo(() => {
    const hw = WH_W / 2;
    const hd = WH_D / 2;
    const out: [number, number, number, number][] = [];
    // dashed outline of the empty plot
    for (let x = -hw; x < hw; x += 1.2) out.push([x + 0.3, -hd, 0.6, 0.12], [x + 0.3, hd, 0.6, 0.12]);
    for (let z = -hd; z < hd; z += 1.2) out.push([-hw, z + 0.3, 0.12, 0.6], [hw, z + 0.3, 0.12, 0.6]);
    return out;
  }, []);
  return (
    <group position={[lot.x, 0, lot.z]}>
      {pts.map(([x, z, w, d], i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[x, 0.03, z]}>
          <planeGeometry args={[w, d]} />
          <meshBasicMaterial color={HOT} />
        </mesh>
      ))}
      <group ref={plus}>
        <mesh>
          <boxGeometry args={[2.2, 0.5, 0.5]} />
          <meshStandardMaterial color={HOT} emissive={HOT} emissiveIntensity={0.3} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.5, 2.2, 0.5]} />
          <meshStandardMaterial color={HOT} emissive={HOT} emissiveIntensity={0.3} />
        </mesh>
      </group>
      <group position={[-lot.side * (WH_W / 2 - 0.2), 1.2, 0]} rotation-y={(-lot.side * Math.PI) / 2}>
        <Text font={fontUrl} fontSize={0.55} color="#0d0d14" anchorX="center">
          BUILD A WAREHOUSE
        </Text>
        <Text font={fontUrl} position={[0, -0.55, 0]} fontSize={0.26} color={HOT} anchorX="center" letterSpacing={0.1}>
          WALK IN TO CREATE A NEW ROOM
        </Text>
      </group>
    </group>
  );
}

/** Red shards hanging in the air. They drift only while you move. */
function Shards({ length }: { length: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const N = 70;
  const seeds = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const r = (n: number) => ((Math.sin(i * 91.7 + n * 47.3) * 43758.5453) % 1 + 1) % 1;
        return { x: (r(1) - 0.5) * 60, y: 2 + r(2) * 14, z: 14 - r(3) * (length + 30), s: 0.08 + r(4) * 0.22, sp: 0.4 + r(5) * 1.2, ph: r(6) * 10 };
      }),
    [length],
  );
  const m = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const im = mesh.current;
    if (!im) return;
    seeds.forEach((sd, i) => {
      m.position.set(sd.x + Math.sin(clock.t * 0.3 + sd.ph) * 1.5, sd.y + Math.sin(clock.t * sd.sp + sd.ph) * 0.8, sd.z);
      m.rotation.set(clock.t * sd.sp, clock.t * sd.sp * 0.7 + sd.ph, 0);
      m.scale.setScalar(sd.s);
      m.updateMatrix();
      im.setMatrixAt(i, m.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, N]}>
      <tetrahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={HOT} emissive={HOT} emissiveIntensity={0.35} flatShading roughness={0.3} />
    </instancedMesh>
  );
}

// ---------------------------------------------------------------------------
// Ground arrows: the red chevrons from the sketch. Click them or use the keys.

const chevronGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0.9);
  s.lineTo(0.85, -0.2);
  s.lineTo(0.42, -0.2);
  s.lineTo(0, 0.35);
  s.lineTo(-0.42, -0.2);
  s.lineTo(-0.85, -0.2);
  s.closePath();
  return new THREE.ShapeGeometry(s);
})();

function GroundArrows({ lots }: { lots: Lot[] }) {
  const node = useWorld((w) => w.node);
  const mode = useWorld((w) => w.mode);
  const moving = useWorld((w) => w.moving || w.switching);
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    group.current.children.forEach((c, i) => {
      const mat = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
      if (mat) mat.opacity = 0.55 + Math.sin(performance.now() / 260 + i) * 0.3;
    });
  });
  if (mode !== "walk" || moving) return null;
  const p = poseOf(node, lots);
  const moves = movesFrom(node, lots);
  const fwd = new THREE.Vector2(-Math.sin(p.yaw), -Math.cos(p.yaw));
  const right = new THREE.Vector2(Math.cos(p.yaw), -Math.sin(p.yaw));
  const items: { d: Dir; at: THREE.Vector2; rot: number }[] = [];
  const angle = (v: THREE.Vector2) => Math.atan2(-v.x, -v.y);
  if (moves.up) items.push({ d: "up", at: fwd.clone().multiplyScalar(3.4), rot: angle(fwd) });
  if (moves.left) items.push({ d: "left", at: fwd.clone().multiplyScalar(2.6).addScaledVector(right, -1.9), rot: angle(right.clone().negate()) });
  if (moves.right) items.push({ d: "right", at: fwd.clone().multiplyScalar(2.6).addScaledVector(right, 1.9), rot: angle(right) });
  return (
    <group ref={group}>
      {items.map((a) => (
        <mesh
          key={a.d}
          geometry={chevronGeo}
          position={[p.x + a.at.x, 0.05, p.z + a.at.y]}
          rotation={[-Math.PI / 2, 0, a.rot]}
          scale={0.62}
          onClick={(e) => {
            e.stopPropagation();
            world.move(a.d);
          }}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "")}
        >
          <meshBasicMaterial color={HOT} transparent opacity={0.8} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// Map view: every component as a disc, stacked in a block above its warehouse.

const COLS = 6;
const ROWS = 4;
const GAP = 1.38;

let discTex: THREE.Texture | null = null;
function discTexture() {
  if (discTex) return discTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(46, 40, 6, 64, 64, 64);
  grd.addColorStop(0, "#ffffff");
  grd.addColorStop(0.45, "#c8c8c8");
  grd.addColorStop(1, "#6a6a6a");
  g.fillStyle = grd;
  g.beginPath();
  g.arc(64, 64, 62, 0, Math.PI * 2);
  g.fill();
  discTex = new THREE.CanvasTexture(c);
  discTex.colorSpace = THREE.SRGBColorSpace;
  return discTex;
}

function Clusters({ lots }: { lots: Lot[] }) {
  const items = useStore((s) => s.items);
  const mode = useWorld((w) => w.mode);
  const switching = useWorld((w) => w.switching);
  const hits = useWorld((w) => w.hitIds);
  const { camera } = useThree();
  const inner = useRef<THREE.InstancedMesh>(null);
  const ring = useRef<THREE.InstancedMesh>(null);
  const show = useRef(0);
  const visible = mode === "orbit" || switching;

  // group items by room, in lot order
  const layout = useMemo(() => {
    const byRoom = new Map<string, Item[]>();
    for (const it of items) {
      const arr = byRoom.get(it.room);
      if (arr) arr.push(it);
      else byRoom.set(it.room, [it]);
    }
    const placed: { item: Item; pos: THREE.Vector3 }[] = [];
    const labels: { lot: Lot; count: number; top: THREE.Vector3 }[] = [];
    for (const lot of lots) {
      const list = lot.id === LOBBY_ID ? byRoom.get(LOBBY_ID) ?? [] : byRoom.get(lot.id) ?? [];
      if (!list.length && lot.id === LOBBY_ID) continue;
      if (lot.id === BUILD_ID) continue;
      const per = COLS * ROWS;
      const layers = Math.max(1, Math.ceil(list.length / per));
      list.forEach((item, i) => {
        const layer = Math.floor(i / per);
        const r = Math.floor((i % per) / COLS);
        const c = i % COLS;
        placed.push({
          item,
          pos: new THREE.Vector3(lot.x + lot.side * (layer * 0.9 - (layers * 0.9) / 2 + 0.4), WH_H + 2.2 + r * GAP, lot.z + (c - (COLS - 1) / 2) * GAP),
        });
      });
      labels.push({ lot, count: list.length, top: new THREE.Vector3(lot.x, WH_H + 2.4 + Math.min(list.length / COLS, ROWS) * GAP + 0.6, lot.z) });
    }
    return { placed, labels };
  }, [items, lots]);

  // colours
  useEffect(() => {
    const im = inner.current;
    const rm = ring.current;
    if (!im || !rm) return;
    const col = new THREE.Color();
    const wash = new THREE.Color("#dfe2ea");
    layout.placed.forEach(({ item }, i) => {
      const [accent, base] = swatch(item.code);
      col.set(accent).lerp(new THREE.Color(base), 0.25);
      if (hits && !hits.has(item.id)) col.lerp(wash, 0.85);
      im.setColorAt(i, col);
      rm.setColorAt(i, new THREE.Color(hits?.has(item.id) ? HOT : "#ffffff"));
    });
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    if (rm.instanceColor) rm.instanceColor.needsUpdate = true;
  }, [layout, hits]);

  const m = useMemo(() => new THREE.Object3D(), []);
  useFrame((_, d) => {
    show.current = THREE.MathUtils.lerp(show.current, visible ? 1 : 0, 1 - Math.pow(0.002, d));
    const im = inner.current;
    const rm = ring.current;
    if (!im || !rm) return;
    im.visible = rm.visible = show.current > 0.01;
    if (!im.visible) return;
    layout.placed.forEach(({ item, pos }, i) => {
      const hit = hits?.has(item.id);
      const s = show.current * (hit ? 1.25 : hits ? 0.8 : 1);
      m.position.copy(pos);
      m.position.y += (1 - show.current) * -4;
      m.quaternion.copy(camera.quaternion);
      m.scale.setScalar(Math.max(0.0001, s));
      m.updateMatrix();
      im.setMatrixAt(i, m.matrix);
      m.scale.multiplyScalar(1.16);
      m.position.addScaledVector(new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), 0.02);
      m.updateMatrix();
      rm.setMatrixAt(i, m.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    rm.instanceMatrix.needsUpdate = true;
  });

  const n = Math.max(1, layout.placed.length);
  const tex = useMemo(discTexture, []);

  const pick = (e: ThreeEvent<PointerEvent | MouseEvent>) => (e.instanceId !== undefined ? layout.placed[e.instanceId]?.item : undefined);

  return (
    <group>
      <instancedMesh key={"r" + n} ref={ring} args={[undefined, undefined, n]} frustumCulled={false}>
        <circleGeometry args={[0.62, 32]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh
        key={"i" + n}
        ref={inner}
        args={[undefined, undefined, n]}
        frustumCulled={false}
        onPointerMove={(e) => {
          if (getWorld().mode !== "orbit") return;
          e.stopPropagation();
          const it = pick(e);
          if (it) setWorld({ hover: { id: it.id, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY } });
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setWorld({ hover: null });
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          if (getWorld().mode !== "orbit" || e.delta > 5) return;
          e.stopPropagation();
          const it = pick(e);
          if (!it) return;
          const ids = layout.placed.filter((p) => p.item.room === it.room).map((p) => p.item.id);
          inspect(it.id, ids);
        }}
      >
        <circleGeometry args={[0.54, 32]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </instancedMesh>
      {visible &&
        mode === "orbit" &&
        layout.labels.map(({ lot, count, top }) => (
          <Html key={lot.id} position={top} center zIndexRange={[20, 0]}>
            <button
              onClick={() => world.dive(lot.id)}
              className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white/95 px-3 py-1.5 text-[12px] font-semibold text-[#0d0d14] shadow-[0_6px_20px_-8px_rgba(20,22,40,.45)] ring-1 ring-black/5 transition-transform hover:scale-105"
            >
              <span className="h-2 w-2 rounded-full" style={{ background: lot.id === LOBBY_ID ? "#0d0d14" : lot.room.color }} />
              {lot.id === LOBBY_ID ? "Unsorted" : lot.room.name}
              <span className="font-medium text-[#8a8fa3]">{count}</span>
            </button>
          </Html>
        ))}
    </group>
  );
}
