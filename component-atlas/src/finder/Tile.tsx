import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, Text } from "@react-three/drei";
import * as THREE from "three";
import { easing } from "maath";
import fontUrl from "@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff?url";
import { CONFIG, DEFAULT_CONFIG } from "./config";
import { rigState, type Tile as TileData } from "./state";
import { POSTER_DIMS, usePoster } from "../lib/posters";
import type { PreviewBg } from "../lib/preview";
import { usePosterTexture } from "./usePosterTexture";
import "./HoloCardMaterial";

type Props = {
  data: TileData;
  index: number;
  basePos: { x: number; y: number };
  gridVisible: boolean;
  transitionStartTime: number;
  interactive: boolean;
  matchesFilter?: boolean;
  gridHeight: number;
  bg: PreviewBg;
};

/** One component on the shelf. Same motion as the demo's shoe tile; the picture is the component. */
export function Tile({ data, index, basePos, gridVisible, transitionStartTime, interactive, matchesFilter = true, gridHeight, bg }: Props) {
  const ref = useRef<THREE.Group>(null);
  const imageRef = useRef<THREE.Mesh>(null);
  const hitRef = useRef<THREE.Mesh>(null);
  const titleRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const subRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [hovered, setHovered] = useState(false);
  // tiles near the middle get their picture first
  const priority = 10 - Math.min(10, Math.hypot(basePos.x, basePos.y) / 3);
  const poster = usePoster(data, bg, priority);
  const texture = usePosterTexture(poster.url);

  const focusZ = useRef(0);
  const rotationX = useRef(0);
  const rotationY = useRef(0);
  const curveZ = useRef(0);
  const transitionZ = useRef(0);
  const transitionY = useRef(0);
  const breathScale = useRef(1);
  const animatedPos = useRef({ x: basePos.x, y: basePos.y });
  const filterOpacity = useRef(1);
  const filterScale = useRef(1);
  const isSleep = useRef(false);
  const wasDimmedByFocus = useRef(false);
  const dims = useRef<{ w: number; h: number } | null>(null);

  // the name pill is a plain DOM node over the canvas, placed from the card's projected position
  const labelGroup = useRef<THREE.Group>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const gl = useThree((st) => st.gl);
  useEffect(() => {
    if (!data.label) return;
    const host = gl.domElement.parentElement;
    if (!host) return;
    if (!host.style.position) host.style.position = "relative";
    const el = document.createElement("div");
    el.className = "shelf-label";
    el.style.cssText = "position:absolute;left:0;top:0;opacity:0;pointer-events:none;z-index:10;will-change:transform";
    const b = document.createElement("b");
    b.textContent = data.name;
    el.appendChild(b);
    if (data.caption) {
      const sp = document.createElement("span");
      sp.textContent = data.caption;
      el.appendChild(sp);
    }
    host.appendChild(el);
    labelRef.current = el;
    return () => {
      el.remove();
      labelRef.current = null;
    };
  }, [gl, data.label, data.name, data.caption]);
  const wp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    const el = labelRef.current;
    if (!el || !labelGroup.current) return;
    const vis = !!ref.current?.visible && !isSleep.current;
    // the focused card's live preview sits a little proud of the poster, so its pill steps down
    if (dims.current) labelGroup.current.position.y = -dims.current.h / 2 - (rigState.activeId === index ? 0.3 : 0.12);
    labelGroup.current.getWorldPosition(wp).project(camera);
    const on = vis && wp.z < 1;
    el.style.opacity = on ? String(Math.min(1, mat()?.uOpacity ?? 1)) : "0";
    if (!on) return;
    el.style.transform = `translate(${((wp.x + 1) / 2) * size.width}px, ${((1 - wp.y) / 2) * size.height}px) translateX(-50%)`;
    // never wider than the slot it sits under
    const z = Math.max(1, rigState.camZ - (ref.current?.position.z ?? 0));
    const px = (size.height / (2 * Math.tan((45 * Math.PI) / 360) * z)) * (CONFIG.itemSize + CONFIG.gap) * (ref.current?.scale.x ?? 1);
    el.style.maxWidth = Math.max(64, px - 10) + "px";
    el.classList.toggle("tight", px < 140);
  });

  const mat = () => (imageRef.current?.material as any) ?? null; // eslint-disable-line @typescript-eslint/no-explicit-any

  useLayoutEffect(() => {
    const normalizedY = gridHeight > 0 ? basePos.y / (gridHeight / 2) : 0;
    if (gridVisible) {
      transitionZ.current = CONFIG.enterStartZ;
      transitionY.current = normalizedY * CONFIG.enterSpreadY;
      if (mat()) mat().uOpacity = CONFIG.enterStartOpacity;
      isSleep.current = false;
    } else {
      transitionZ.current = 0;
      transitionY.current = 0;
      if (mat()) mat().uOpacity = 1;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // size: fit the picture inside the tile, like the demo fits each shoe photo
  const imageDims = useMemo(() => {
    const maxSize = CONFIG.itemSize * 0.9;
    const img = texture?.image as { width: number; height: number } | undefined;
    const v = POSTER_DIMS[data.viewport];
    const imgAspect = img ? img.width / img.height : v.w / v.h;
    return imgAspect > 1 ? { width: maxSize, height: maxSize / imgAspect } : { width: maxSize * imgAspect, height: maxSize };
  }, [texture, data.viewport]);

  useFrame((state, delta) => {
    if (!ref.current || isSleep.current) return;
    const m = mat();

    // picture size eases when the real poster replaces the placeholder
    if (!dims.current) dims.current = { w: imageDims.width, h: imageDims.height };
    easing.damp(dims.current, "w", imageDims.width, 0.15, delta);
    easing.damp(dims.current, "h", imageDims.height, 0.15, delta);
    imageRef.current?.scale.set(dims.current.w, dims.current.h, 1);
    hitRef.current?.scale.set(dims.current.w * 1.1, dims.current.h * 1.1, 1);
    if (m) {
      m.uSize.set(dims.current.w, dims.current.h);
      m.uRadius = data.viewport === "mobile" ? 0.12 : 0.07;
      if (texture && m.uTexture !== texture) m.uTexture = texture;
      easing.damp(m, "uReady", texture ? 1 : 0, 0.2, delta);
    }

    // --- 0. Filter animation ---
    easing.damp(animatedPos.current, "x", basePos.x, 0.2, delta);
    easing.damp(animatedPos.current, "y", basePos.y, 0.2, delta);
    easing.damp(filterOpacity, "current", matchesFilter ? 1 : 0, CONFIG.filterOpacityDamp, delta);
    easing.damp(filterScale, "current", matchesFilter ? 1 : CONFIG.filterScaleTarget, CONFIG.filterOpacityDamp, delta);
    const actualOpacity = m?.uOpacity ?? 1;
    if (actualOpacity < 0.01 && !matchesFilter) {
      ref.current.visible = false;
      return;
    }

    // --- 1. Stagger ---
    const timeSinceTrigger = Date.now() - transitionStartTime;
    const canTransition = timeSinceTrigger > (data.randomDelay || 0);

    // --- 2. Targets ---
    let targetTransitionOpacity = 1.0;
    let targetTransitionZ = 0;
    let targetTransitionY = 0;
    const normalizedY = gridHeight > 0 ? basePos.y / (gridHeight / 2) : 0;
    if (gridVisible) {
      if (!canTransition) {
        targetTransitionOpacity = CONFIG.enterStartOpacity;
        targetTransitionZ = CONFIG.enterStartZ;
        targetTransitionY = normalizedY * CONFIG.enterSpreadY;
      }
    } else if (canTransition) {
      targetTransitionOpacity = 0.0;
      targetTransitionZ = CONFIG.exitEndZ;
      targetTransitionY = normalizedY * CONFIG.exitSpreadY;
    }

    // --- 3. Base position ---
    const x = animatedPos.current.x + rigState.current.x;
    const y = animatedPos.current.y + rigState.current.y;

    // --- 4. Culling ---
    const currentCull = CONFIG.cullDistance * (rigState.zoom / 8);
    const isPositionVisible = Math.abs(x) < currentCull && Math.abs(y) < currentCull;
    if (!gridVisible && targetTransitionOpacity < 0.01 && filterOpacity.current < 0.01) {
      ref.current.visible = false;
      isSleep.current = true;
      return;
    }
    if (!isPositionVisible && !(!gridVisible && canTransition)) {
      ref.current.visible = false;
      return;
    }
    if (m && m.uOpacity < 0.01 && targetTransitionOpacity < 0.01) {
      ref.current.visible = false;
      return;
    }
    ref.current.visible = true;

    // --- 5. Curvature & zoom ---
    const isZoomedIn = rigState.zoom <= CONFIG.zoomIn + 0.5;
    const maxZoom = CONFIG.zoomOut || 50;
    const zoomRatio = isZoomedIn ? 0 : THREE.MathUtils.clamp((rigState.zoom - CONFIG.zoomIn) / (maxZoom - CONFIG.zoomIn), 0, 1);
    const smoothRatio = easing.cubic.inOut(zoomRatio);
    const distSq = x * x + y * y;
    const dist = Math.sqrt(distSq);
    // a shelf seen from closer up curves less, so neighbours don't crowd each other
    // a tall phone shelf bends less, or its top rows fold into each other
    const curve = CONFIG.curvatureStrength * Math.min(1, CONFIG.zoomOut / DEFAULT_CONFIG.zoomOut) ** 2 * Math.min(1, (state.size.width / state.size.height) ** 2 * 1.5);
    const targetCurveZ = -distSq * curve * smoothRatio;
    let rotX = 0;
    let rotY = 0;
    if (targetTransitionOpacity > 0.1) {
      const rotationIntensity = Math.min(dist * 0.4, 2.0) * smoothRatio;
      rotX = y * curve * CONFIG.rotationStrength * rotationIntensity;
      rotY = -x * curve * CONFIG.rotationStrength * rotationIntensity;
    }

    // --- 6. Interaction ---
    const isFocusMode = rigState.activeId !== null;
    const isActive = rigState.activeId === index;
    if (isActive) rigState.activeDims = { w: dims.current.w, h: dims.current.h };
    const isHovered = hovered && interactive;
    let interactionScale = 1.0;
    let interactionOpacity = 1.0;
    let targetTextOpacity = 0;
    let targetFocusZ = 0;
    if (isFocusMode) {
      if (isActive) {
        interactionScale = CONFIG.focusScale;
        targetTextOpacity = 1.0;
        targetFocusZ = 2;
      } else {
        interactionScale = CONFIG.dimScale;
        interactionOpacity = CONFIG.dimOpacity;
        targetFocusZ = -0.5;
        wasDimmedByFocus.current = true;
      }
    } else {
      interactionScale = isHovered && !rigState.isDragging ? 1.05 : 1.0;
      targetFocusZ = isHovered && !rigState.isDragging ? 0.5 : 0;
    }
    const finalOpacity = interactionOpacity * targetTransitionOpacity * filterOpacity.current;
    const combinedScale = interactionScale * filterScale.current;

    // --- 7. Apply ---
    easing.damp(ref.current.scale, "x", combinedScale, 0.15, delta);
    easing.damp(ref.current.scale, "y", combinedScale, 0.15, delta);
    easing.damp(focusZ, "current", targetFocusZ, 0.2, delta);
    easing.damp(curveZ, "current", targetCurveZ, 0.2, delta);
    easing.damp(transitionZ, "current", targetTransitionZ, CONFIG.transitionZDamp, delta);
    easing.damp(transitionY, "current", targetTransitionY, CONFIG.transitionYDamp, delta);
    ref.current.position.set(x, y + transitionY.current, curveZ.current + focusZ.current + transitionZ.current);
    easing.damp(rotationX, "current", rotX, 0.2, delta);
    easing.damp(rotationY, "current", rotY, 0.2, delta);
    ref.current.rotation.set(rotationX.current, rotationY.current, 0);

    if (m) {
      m.uTime = state.clock.elapsedTime;
      easing.damp(m, "uActive", isActive ? 1 : 0, isActive ? 0.6 : 0.15, delta);
      let opacityDamp;
      const isFilterTransition = !matchesFilter || filterOpacity.current < 0.99;
      const isFocusRecovery = !isFocusMode && wasDimmedByFocus.current;
      if (isFilterTransition && gridVisible) opacityDamp = CONFIG.filterOpacityDamp;
      else if (isFocusRecovery && gridVisible) {
        opacityDamp = CONFIG.filterOpacityDamp;
        if (m.uOpacity > 0.95) wasDimmedByFocus.current = false;
      } else if (gridVisible) opacityDamp = CONFIG.enterOpacityDamp;
      else opacityDamp = CONFIG.exitOpacityDamp;
      easing.damp(m, "uOpacity", finalOpacity, opacityDamp, delta);
    }

    if (gridVisible) {
      const textTarget = targetTransitionOpacity < 0.8 ? 0 : targetTextOpacity;
      if (titleRef.current) easing.damp(titleRef.current, "fillOpacity", textTarget, 0.1, delta);
      if (subRef.current) easing.damp(subRef.current, "fillOpacity", textTarget, 0.1, delta);
      const targetBreath = isActive ? 1 + Math.sin(state.clock.elapsedTime * 2.0) * 0.035 : 1;
      easing.damp(breathScale, "current", targetBreath, 0.1, delta);
      titleRef.current?.scale.setScalar(breathScale.current);
      subRef.current?.scale.setScalar(breathScale.current);
      // captions sit under the picture as it resizes
      const ty = -(dims.current.h / 2) - 0.25;
      if (titleRef.current) titleRef.current.position.y = ty;
      if (subRef.current) subRef.current.position.y = ty - 0.22;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    if (rigState.isDragging) return;
    if (rigState.activeId === index) {
      rigState.activeId = null;
    } else {
      const isZoomedOut = rigState.zoom > CONFIG.zoomIn + 2;
      rigState.target.set(-basePos.x, -basePos.y, 0);
      rigState.activeId = index;
      if (isZoomedOut) rigState.zoom = CONFIG.zoomIn;
    }
  };

  const isActive = rigState.activeId === index;
  const caption = data.caption ?? data.tags.filter((t) => t !== "framer-motion").slice(0, 3).map((t) => "#" + t).join("  ");
  return (
    <group ref={ref}>
      <mesh ref={hitRef} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)} onClick={handleClick}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <mesh ref={imageRef}>
        <planeGeometry args={[1, 1, 16, 16]} />
        <holoCardMaterial transparent depthWrite={false} />
      </mesh>
      {data.label && <group ref={labelGroup} />}
      {gridVisible && !data.label && (
        <>
          <Text ref={titleRef} font={fontUrl} position={[0, -1.3, 0.01]} fontSize={0.1} color="#000" anchorY="top" anchorX="center" maxWidth={2.5} fillOpacity={0}>
            {data.name}
          </Text>
          {caption && (
            <Text ref={subRef} font={fontUrl} position={[0, -1.52, 0.01]} fontSize={0.09} color="#555" anchorY="top" anchorX="center" fillOpacity={0}>
              {caption}
            </Text>
          )}
        </>
      )}
      <CloseButton isActive={isActive} position={[imageDims.width / 2 - 0.15, imageDims.height / 2 - 0.15, 0.02]} />
    </group>
  );
}

function CloseButton({ isActive, position }: { isActive: boolean; position: [number, number, number] }) {
  const [show, setShow] = useState(false);
  useLayoutEffect(() => {
    if (!isActive) return setShow(false);
    const t = setTimeout(() => setShow(true), 250);
    return () => clearTimeout(t);
  }, [isActive]);
  if (!isActive) return null;
  return (
    <Html position={position} center style={{ pointerEvents: "auto", transform: "translate(-50%, -150%)" }} zIndexRange={[40, 30]}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          rigState.activeId = null;
        }}
        className="finder-close"
        style={{ opacity: show ? 0.6 : 0, transform: show ? "scale(1)" : "scale(0.8)", animation: show ? "finder-breathe 3.14s ease-in-out infinite" : "none" }}
        aria-label="Close"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(0,0,0,0.8)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </Html>
  );
}
