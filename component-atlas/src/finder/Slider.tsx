import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Card } from "./state";
import { holdPosters, usePoster } from "../lib/posters";
import type { PreviewBg } from "../lib/preview";
import { useCoverTexture, usePosterTexture } from "./usePosterTexture";
import { blankTexture } from "./HoloCardMaterial";

/**
 * The second way to browse a shelf: the "ThreeJS Infinite Slider". Cards stack in one
 * endless column; scroll, drag or swipe and the stack bends toward you with the speed,
 * then flattens as it settles. Numbers and feel are the original's.
 */
export const SLIDER = {
  minHeight: 1,
  maxHeight: 1.5,
  aspectRatio: 1.5,
  gap: 0.05,
  smoothing: 0.05,
  distortionStrength: 2.5,
  distortionSmoothing: 0.1,
  momentumFriction: 0.95,
  momentumThreshold: 0.001,
  wheelSpeed: 0.01,
  wheelMax: 150,
  dragSpeed: 0.01,
  dragMomentum: 0.01,
  touchSpeed: 0.01,
  touchMomentum: 0.1,
};

const wrap = (value: number, range: number) => ((value % range) + range) % range;

/** Same card, same height, every visit (the original rolls a random height per slide). */
function heightFor(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const r = ((h >>> 0) % 1000) / 1000;
  return SLIDER.minHeight + r * (SLIDER.maxHeight - SLIDER.minHeight);
}

type Slide = { key: string; card: Card; index: number; h: number; w: number; offset: number };

/** Scroll state, shared by the input handlers and the frame loop (the original's globals). */
type Motion = {
  scrollPosition: number;
  scrollTarget: number;
  scrollMomentum: number;
  isScrolling: boolean;
  distortionAmount: number;
  distortionTarget: number;
  velocityPeak: number;
  scrollDirection: number;
  directionTarget: number;
  velocityHistory: number[];
  scrollTimer: ReturnType<typeof setTimeout> | null;
};

const newMotion = (): Motion => ({
  scrollPosition: 0,
  scrollTarget: 0,
  scrollMomentum: 0,
  isScrolling: false,
  distortionAmount: 0,
  distortionTarget: 0,
  velocityPeak: 0,
  scrollDirection: 0,
  directionTarget: 0,
  velocityHistory: [0, 0, 0, 0, 0],
  scrollTimer: null,
});

const addDistortionBurst = (m: Motion, amount: number) => {
  m.distortionTarget = Math.min(1, m.distortionTarget + amount);
};

const vertex = /* glsl */ `
uniform vec2 uSize;
uniform vec2 uFit;
uniform float uPosY;
uniform float uStrength;
varying vec2 vUv;
void main() {
  vUv = uv;
  // the original bends each vertex on the CPU; same formula, on the GPU
  vec3 p = vec3(position.xy * uSize, 0.0);
  float d = sqrt(p.x * p.x + (uPosY + p.y) * (uPosY + p.y));
  float falloff = max(0.0, 1.0 - d / 2.0);
  float bend = pow(sin(falloff * 1.5707963), 1.5);
  p.z = bend * uStrength;
  p.xy *= uFit;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const fragment = /* glsl */ `
uniform sampler2D uMap;
uniform float uHas;
uniform float uOpacity;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  vec4 t = texture2D(uMap, vUv);
  gl_FragColor = vec4(mix(uColor, t.rgb, uHas), uOpacity);
  #include <colorspace_fragment>
}`;

const geometry = new THREE.PlaneGeometry(1, 1, 32, 16);


function SlideMesh({ slide, bg, register }: { slide: Slide; bg: PreviewBg; register: (key: string, m: THREE.Mesh | null) => void }) {
  const { card } = slide;
  const poster = usePoster(card, bg, 6);
  const picture = usePosterTexture(card.label ? null : poster.url);
  const cover = useCoverTexture(card.label ? poster.url : null, card.name, card.caption ?? "", poster.failed, !!card.label);
  const tex = card.label ? cover : picture;
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        side: THREE.DoubleSide,
        transparent: true,
        uniforms: {
          uMap: { value: blankTexture },
          uHas: { value: 0 },
          uOpacity: { value: 1 },
          uColor: { value: new THREE.Color("#dcdce0") },
          uSize: { value: new THREE.Vector2(slide.w, slide.h) },
          uFit: { value: new THREE.Vector2(1, 1) },
          uPosY: { value: 0 },
          uStrength: { value: 0 },
        },
      }),
    [slide.w, slide.h],
  );
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    if (!tex) return;
    material.uniforms.uMap.value = tex;
    material.uniforms.uHas.value = 1;
    // the original's fit: shrink one side so the picture keeps its shape
    const img = tex.image as { width: number; height: number };
    const ratio = img.width / img.height / (slide.w / slide.h);
    material.uniforms.uFit.value.set(ratio > 1 ? 1 : ratio, ratio > 1 ? 1 / ratio : 1);
  }, [tex, material, slide.w, slide.h]);
  return (
    <mesh
      ref={(m) => register(slide.key, m)}
      geometry={geometry}
      material={material}
      userData={{ slide }}
      frustumCulled={false}
    />
  );
}

function Scene({
  slides,
  loopLength,
  m,
  bg,
  onCenter,
  entry,
}: {
  slides: Slide[];
  loopLength: number;
  m: Motion;
  bg: PreviewBg;
  onCenter: (index: number) => void;
  entry: number;
}) {
  const meshes = useRef(new Map<string, THREE.Mesh>());
  const register = (key: string, mesh: THREE.Mesh | null) => {
    if (mesh) meshes.current.set(key, mesh);
    else meshes.current.delete(key);
  };
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const active = useRef(-1);
  const enterAt = useRef(0);
  useEffect(() => {
    enterAt.current = performance.now();
  }, [entry]);

  // phones: step back until the widest slide fits
  useEffect(() => {
    const aspect = size.width / size.height;
    const k = 2 * Math.tan((cam.fov * Math.PI) / 360);
    const needH = (SLIDER.maxHeight * SLIDER.aspectRatio) / 0.86 / aspect;
    cam.position.z = Math.max(5, needH / k);
    cam.updateProjectionMatrix();
  }, [size.width, size.height, cam]);

  useFrame((_, dt) => {
    const deltaTime = Math.max(dt, 1 / 240);
    const previousScroll = m.scrollPosition;
    if (m.isScrolling) {
      m.scrollTarget += m.scrollMomentum;
      m.scrollMomentum *= SLIDER.momentumFriction;
      if (Math.abs(m.scrollMomentum) < SLIDER.momentumThreshold) m.scrollMomentum = 0;
    }
    m.scrollPosition += (m.scrollTarget - m.scrollPosition) * SLIDER.smoothing;
    const frameDelta = m.scrollPosition - previousScroll;
    if (Math.abs(frameDelta) > 0.00001) m.directionTarget = frameDelta > 0 ? 1 : -1;
    m.scrollDirection += (m.directionTarget - m.scrollDirection) * 0.08;

    const velocity = Math.abs(frameDelta) / deltaTime;
    m.velocityHistory.push(velocity);
    m.velocityHistory.shift();
    const averageVelocity = m.velocityHistory.reduce((a, b) => a + b) / m.velocityHistory.length;
    if (averageVelocity > m.velocityPeak) m.velocityPeak = averageVelocity;
    const isDecelerating = averageVelocity / (m.velocityPeak + 0.001) < 0.7 && m.velocityPeak > 0.5;
    m.velocityPeak *= 0.99;
    if (velocity > 0.05) m.distortionTarget = Math.max(m.distortionTarget, Math.min(1, velocity * 0.1));
    if (isDecelerating || averageVelocity < 0.2) m.distortionTarget *= isDecelerating ? 0.95 : 0.855;
    m.distortionAmount += (m.distortionTarget - m.distortionAmount) * SLIDER.distortionSmoothing;
    if (velocity > 0.2) holdPosters(250);

    const signed = m.distortionAmount * m.scrollDirection;
    const halfLoop = loopLength / 2;
    const viewH = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.z;
    // arriving: the stack fades up as it spins in
    const fade = Math.min(1, (performance.now() - enterAt.current) / 450);
    let closest = Infinity;
    let closestIndex = 0;
    for (const mesh of meshes.current.values()) {
      const slide = mesh.userData.slide as Slide;
      let y = -(slide.offset - wrap(m.scrollPosition, loopLength));
      y = wrap(y + halfLoop, loopLength) - halfLoop;
      mesh.position.y = y;
      if (Math.abs(y) < closest) {
        closest = Math.abs(y);
        closestIndex = slide.index;
      }
      const near = Math.abs(y) < viewH / 2 + SLIDER.maxHeight;
      mesh.visible = near;
      if (near) {
        const u = (mesh.material as THREE.ShaderMaterial).uniforms;
        u.uPosY.value = y;
        u.uStrength.value = SLIDER.distortionStrength * signed;
        u.uOpacity.value = fade;
      }
    }
    if (closestIndex !== active.current) {
      active.current = closestIndex;
      onCenter(closestIndex);
    }
  });

  return (
    <>
      {slides.map((s) => (
        <SlideMesh key={s.key} slide={s} bg={bg} register={register} />
      ))}
    </>
  );
}

export type SliderHandle = { go: (step: number) => void };

export function SliderStage({
  cards,
  bg,
  background,
  onCenter,
  onPick,
  entry,
  handle,
}: {
  cards: Card[];
  bg: PreviewBg;
  background: string;
  onCenter: (index: number) => void;
  onPick: (card: Card) => void;
  /** Changes whenever the stack should spin in again (new tab, new filter). */
  entry: string;
  handle?: React.MutableRefObject<SliderHandle | null>;
}) {
  const m = useRef<Motion>(newMotion()).current;
  const box = useRef<HTMLDivElement>(null);
  const centered = useRef(0);

  // the stack: a short shelf repeats until the loop is longer than three screens
  const { slides, loopLength } = useMemo(() => {
    const out: Slide[] = [];
    if (!cards.length) return { slides: out, loopLength: 1 };
    let stack = 0;
    let copy = 0;
    while (copy === 0 || (stack < 14 && copy < 12)) {
      cards.forEach((card, index) => {
        const h = heightFor(card.id);
        if (out.length === 0) {
          out.push({ key: `${card.id}#${copy}`, card, index, h, w: h * SLIDER.aspectRatio, offset: 0 });
          stack = h / 2;
        } else {
          stack += SLIDER.gap + h / 2;
          out.push({ key: `${card.id}#${copy}`, card, index, h, w: h * SLIDER.aspectRatio, offset: stack });
          stack += h / 2;
        }
      });
      copy++;
    }
    return { slides: out, loopLength: stack + SLIDER.gap + out[0].h / 2 };
  }, [cards]);

  // a new stack arrives with a spin: start a little way back and let the momentum land it
  const [spin, setSpin] = useState(0);
  useEffect(() => {
    m.scrollPosition = -3.2;
    m.scrollTarget = 0;
    m.scrollMomentum = 0;
    m.distortionTarget = 1;
    m.directionTarget = 1;
    m.scrollDirection = 1;
    setSpin((n) => n + 1);
  }, [entry, m]);

  const slidesRef = useRef(slides);
  slidesRef.current = slides;
  const loopRef = useRef(loopLength);
  loopRef.current = loopLength;
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  /** Glide to the copy of a slide nearest the current position. */
  const goTo = (slide: Slide) => {
    const L = loopRef.current;
    const at = wrap(m.scrollPosition, L);
    let d = slide.offset - at;
    d = wrap(d + L / 2, L) - L / 2;
    m.scrollTarget = m.scrollPosition + d;
    m.scrollMomentum = 0;
    addDistortionBurst(m, Math.min(0.6, Math.abs(d) * 0.25));
  };

  if (handle)
    handle.current = {
      go: (step) => {
        const list = slidesRef.current;
        if (!list.length) return;
        const L = loopRef.current;
        const at = wrap(m.scrollTarget, L);
        // nearest slide to where we are heading, then step from it
        let best = 0;
        let bestD = Infinity;
        list.forEach((s, i) => {
          const d = Math.abs(wrap(s.offset - at + L / 2, L) - L / 2);
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        });
        const next = list[(best + step + list.length) % list.length];
        const d = wrap(next.offset - at + L / 2, L) - L / 2;
        m.scrollTarget += d;
        m.scrollMomentum = 0;
        addDistortionBurst(m, 0.35);
      },
    };

  // input: wheel, mouse drag, touch swipe (the original listens on window; here, on the stage)
  useEffect(() => {
    const el = box.current!;
    let isDragging = false;
    let dragStartY = 0;
    let dragDelta = 0;
    let downAt = { x: 0, y: 0, t: 0 };
    let moved = 0;
    let touchStartY = 0;
    let touchLastY = 0;
    let isTouch = false;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const clampedDelta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), SLIDER.wheelMax);
      addDistortionBurst(m, Math.abs(clampedDelta) * 0.001);
      m.scrollTarget += clampedDelta * SLIDER.wheelSpeed;
      m.isScrolling = true;
      if (m.scrollTimer) clearTimeout(m.scrollTimer);
      m.scrollTimer = setTimeout(() => (m.isScrolling = false), 150);
    };
    const onDown = (e: PointerEvent) => {
      el.setPointerCapture(e.pointerId);
      downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
      moved = 0;
      isTouch = e.pointerType === "touch";
      m.scrollMomentum = 0;
      if (isTouch) {
        touchStartY = touchLastY = e.clientY;
        m.isScrolling = false;
      } else {
        isDragging = true;
        dragStartY = e.clientY;
        dragDelta = 0;
        el.style.cursor = "grabbing";
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      moved = Math.max(moved, Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y));
      if (isTouch) {
        const deltaY = e.clientY - touchLastY;
        touchLastY = e.clientY;
        addDistortionBurst(m, Math.abs(deltaY) * 0.02);
        m.scrollTarget -= deltaY * SLIDER.touchSpeed;
        m.isScrolling = true;
        return;
      }
      if (!isDragging) return;
      const deltaY = e.clientY - dragStartY;
      dragStartY = e.clientY;
      dragDelta = deltaY;
      addDistortionBurst(m, Math.abs(deltaY) * 0.02);
      m.scrollTarget -= deltaY * SLIDER.dragSpeed;
      m.isScrolling = true;
    };
    const onUp = (e: PointerEvent) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      el.releasePointerCapture(e.pointerId);
      if (moved < 6 && performance.now() - downAt.t < 450) {
        isDragging = false;
        el.style.cursor = "grab";
        return click(e);
      }
      if (isTouch) {
        const swipeVelocity = (touchLastY - touchStartY) * 0.005;
        if (Math.abs(swipeVelocity) > 0.5) {
          m.scrollMomentum = -swipeVelocity * SLIDER.touchMomentum;
          addDistortionBurst(m, Math.abs(swipeVelocity) * 0.45);
          m.isScrolling = true;
          setTimeout(() => (m.isScrolling = false), 800);
        }
        return;
      }
      if (!isDragging) return;
      isDragging = false;
      el.style.cursor = "grab";
      if (Math.abs(dragDelta) > 2) {
        m.scrollMomentum = -dragDelta * SLIDER.dragMomentum;
        addDistortionBurst(m, Math.abs(dragDelta) * 0.005);
        m.isScrolling = true;
        setTimeout(() => (m.isScrolling = false), 800);
      }
    };
    // a tap: the middle card opens, any other card glides to the middle
    const click = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      const camZ = Math.max(5, (SLIDER.maxHeight * SLIDER.aspectRatio) / 0.86 / (r.width / r.height) / (2 * Math.tan(Math.PI / 8)));
      const worldY = ny * Math.tan(Math.PI / 8) * camZ;
      const L = loopRef.current;
      let hit: Slide | null = null;
      let hitY = 0;
      for (const s of slidesRef.current) {
        let y = -(s.offset - wrap(m.scrollPosition, L));
        y = wrap(y + L / 2, L) - L / 2;
        if (Math.abs(worldY - y) <= s.h / 2 + SLIDER.gap / 2) {
          hit = s;
          hitY = y;
          break;
        }
      }
      if (!hit) return;
      if (Math.abs(hitY) < hit.h / 2 && hit.index === centered.current) pickRef.current(hit.card);
      else goTo(hit);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [m]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={box} className="slider-stage" style={{ position: "absolute", inset: 0, cursor: "grab", touchAction: "none" }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 45, near: 0.1, far: 100 }} dpr={[1, 2]} gl={{ antialias: true, toneMapping: THREE.NoToneMapping }}>
        <color attach="background" args={[background]} />
        <Scene
          slides={slides}
          loopLength={loopLength}
          m={m}
          bg={bg}
          entry={spin}
          onCenter={(i) => {
            centered.current = i;
            onCenter(i);
          }}
        />
      </Canvas>
    </div>
  );
}
