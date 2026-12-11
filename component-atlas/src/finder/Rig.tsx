import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { easing } from "maath";
import { CONFIG } from "./config";
import { REST_Y, rigState } from "./state";
import { holdPosters } from "../lib/posters";

/** How far you can zoom: closer than the focus stop, and further back than the overview. */
export const zoomRange = () => ({ min: CONFIG.zoomIn * 0.55, max: CONFIG.zoomOut + 16 });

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
    // two fingers pinch-zoom
    const pts = new Map<number, { x: number; y: number }>();
    let pinch: { d: number; z: number } | null = null;
    const spread = () => {
      const [a, b] = [...pts.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const onDown = (e: PointerEvent) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        pinch = { d: spread(), z: rigState.zoom };
        isDown = false;
        rigState.isDragging = true;
        return;
      }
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
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) {
        holdPosters();
        zoomTo((pinch.z * pinch.d) / Math.max(20, spread()));
        return;
      }
      if (!isDown) return;
      holdPosters();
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
    const onUp = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pinch) {
        if (pts.size < 2) pinch = null;
        setTimeout(() => (rigState.isDragging = false), 0);
        return;
      }
      if (!isDown) return;
      isDown = false;
      // let the click handler see that this gesture was a drag, then clear it
      setTimeout(() => (rigState.isDragging = false), 0);
      canvas.style.cursor = "grab";
      if (rigState.activeId !== null) return;
      const { x: bx, y: by } = getBounds();
      // all the way out it settles in the middle (the demo's snap); anywhere closer you can pan
      const isZoomedOut = rigState.zoom >= CONFIG.zoomOut - 1;
      const snapX = isZoomedOut ? 0 : Math.max(-bx, Math.min(bx, rigState.target.x));
      const snapY = isZoomedOut ? REST_Y : Math.max(-by, Math.min(by, rigState.target.y));
      rigState.target.set(snapX, snapY, 0);
    };
    // zoom toward a point on screen (NDC), keeping what's under it in place
    const zoomTo = (z: number, nx = 0, ny = 0) => {
      const { min, max } = zoomRange();
      const next = THREE.MathUtils.clamp(z, min, max);
      const k = Math.tan((cam.fov * Math.PI) / 360);
      const dz = next - rigState.zoom;
      rigState.zoom = next;
      if (next >= CONFIG.zoomOut - 1) {
        rigState.target.set(0, REST_Y, 0);
      } else {
        const { x: bx, y: by } = getBounds();
        rigState.target.set(
          THREE.MathUtils.clamp(rigState.target.x + nx * k * cam.aspect * dz, -bx - 1, bx + 1),
          THREE.MathUtils.clamp(rigState.target.y + ny * k * dz, -by - 1, by + 1),
          0,
        );
      }
      if (next > CONFIG.zoomIn + 2) rigState.activeId = null;
    };
    // wheel, trackpad pinch (ctrl + wheel) and keys all zoom smoothly
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      holdPosters();
      const r = canvas.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      const unit = e.deltaMode === 1 ? 16 : 1;
      zoomTo(rigState.zoom * Math.exp(e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0016)), nx, ny);
    };
    rigState.zoomBy = (f: number) => zoomTo(rigState.zoom * f);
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
