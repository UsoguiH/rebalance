import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import { CONFIG } from "./config";
import { rigState } from "./state";

/** Camera: drag to pan with rubber-band edges, damped zoom, and a tilt that follows your speed. */
export function Rig({ gridW, gridH }: { gridW: number; gridH: number }) {
  const { camera, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const prevPos = useRef(new THREE.Vector3());
  const hasSetInitialZoom = useRef(false);
  useEffect(() => {
    if (!hasSetInitialZoom.current && rigState.zoom) {
      camera.position.z = rigState.zoom;
      hasSetInitialZoom.current = true;
    }
  }, [camera]);

  useEffect(() => {
    const getBounds = () => {
      const dist = camera.position.z;
      const vFov = (cam.fov * Math.PI) / 180;
      const visibleHeight = 2 * Math.tan(vFov / 2) * dist;
      const visibleWidth = visibleHeight * cam.aspect;
      const xLimit = Math.max(0, (gridW - visibleWidth) / 2 + 2);
      const yLimit = Math.max(0, (gridH - visibleHeight) / 2 + 2);
      return { x: xLimit, y: yLimit, visibleHeight };
    };
    const canvas = gl.domElement;
    let isDown = false;
    let startX = 0;
    let startY = 0;
    let initialRigX = 0;
    let initialRigY = 0;
    let maxDragDistance = 0;
    const onDown = (e: PointerEvent) => {
      isDown = true;
      startX = e.clientX;
      startY = e.clientY;
      initialRigX = rigState.target.x;
      initialRigY = rigState.target.y;
      maxDragDistance = 0;
      rigState.isDragging = false;
      canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!isDown) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      maxDragDistance = Math.max(maxDragDistance, distance);
      const threshold = "ontouchstart" in window ? 15 : CONFIG.clickThreshold;
      if (maxDragDistance > threshold) {
        rigState.isDragging = true;
        rigState.activeId = null;
      }
      const { x: bx, y: by, visibleHeight } = getBounds();
      const sensitivity = (visibleHeight / window.innerHeight) * CONFIG.dragSpeed;
      let rawTargetX = initialRigX + dx * sensitivity;
      let rawTargetY = initialRigY - dy * sensitivity;
      if (rawTargetX > bx) rawTargetX = bx + (rawTargetX - bx) * CONFIG.dragResistance;
      if (rawTargetX < -bx) rawTargetX = -bx + (rawTargetX + bx) * CONFIG.dragResistance;
      if (rawTargetY > by) rawTargetY = by + (rawTargetY - by) * CONFIG.dragResistance;
      if (rawTargetY < -by) rawTargetY = -by + (rawTargetY + by) * CONFIG.dragResistance;
      const maxOvershoot = 3;
      rawTargetX = Math.max(-bx - maxOvershoot, Math.min(bx + maxOvershoot, rawTargetX));
      rawTargetY = Math.max(-by - maxOvershoot, Math.min(by + maxOvershoot, rawTargetY));
      rigState.target.set(rawTargetX, rawTargetY, 0);
    };
    const onUp = () => {
      if (!isDown) return;
      isDown = false;
      // let the click handler see that this gesture was a drag, then clear it
      setTimeout(() => (rigState.isDragging = false), 0);
      canvas.style.cursor = "grab";
      if (rigState.activeId !== null) return;
      const { x: bx, y: by } = getBounds();
      const isZoomedOut = camera.position.z > CONFIG.zoomIn + 2;
      const snapX = isZoomedOut ? 0 : Math.max(-bx, Math.min(bx, rigState.target.x));
      const snapY = isZoomedOut ? 2 : Math.max(-by, Math.min(by, rigState.target.y));
      rigState.target.set(snapX, snapY, 0);
    };
    // wheel / pinch zooms between the two stops
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const next = THREE.MathUtils.clamp(rigState.zoom + e.deltaY * 0.03, CONFIG.zoomIn, CONFIG.zoomOut);
      rigState.zoom = next;
      if (next > CONFIG.zoomIn + 2) rigState.activeId = null;
    };
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [gl, camera, cam, gridW, gridH]);

  useFrame((_, delta) => {
    easing.damp3(rigState.current, rigState.target, CONFIG.dampFactor, delta);
    easing.damp(camera.position, "z", rigState.zoom, CONFIG.zoomDamp, delta);
    rigState.camZ = camera.position.z;
    rigState.velocity.copy(rigState.current).sub(prevPos.current);
    prevPos.current.copy(rigState.current);
    const zoomFactor = Math.min(1, CONFIG.zoomIn / rigState.zoom);
    const tiltX = rigState.velocity.y * CONFIG.tiltFactor * zoomFactor;
    const tiltY = -rigState.velocity.x * CONFIG.tiltFactor * zoomFactor;
    easing.damp(camera.rotation, "x", tiltX, 0.2, delta);
    easing.damp(camera.rotation, "y", tiltY, 0.2, delta);
  });
  return null;
}
