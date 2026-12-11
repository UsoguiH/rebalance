// Ported from the "shoe-finder" demo (React Three Fiber) — same physics and timings.
export const DEFAULT_CONFIG = {
  gridCols: 8,
  itemSize: 2.5,
  gap: 0.4,

  // Physics
  dragSpeed: 2.2,
  dampFactor: 0.2,
  tiltFactor: 0.08,
  clickThreshold: 5,
  dragResistance: 0.25,

  // Camera / Zoom
  zoomIn: 12,
  zoomOut: 31,
  zoomDamp: 0.25,

  // Visuals
  focusScale: 1.5,
  dimScale: 0.5,
  dimOpacity: 0.15,

  // 3D curvature: the grid bends away from you into a dome
  curvatureStrength: 0.06,
  rotationStrength: 0,
  /** How far tiles turn with the globe's surface (0 = stay facing you, 1 = fully tangent). */
  globeTurn: 0.72,
  /** Globe radius for the current shelf (Finder sets it from the shelf's size). */
  globeR: 11,

  // Culling
  cullDistance: 14,

  // Fog
  fogNear: 19,
  fogFar: 100,

  // Collection transitions
  enterStartOpacity: 0.0,
  enterStartZ: -50,
  exitEndZ: 20,
  transitionZDamp: 0.25,
  enterOpacityDamp: 0.85,
  exitOpacityDamp: 0.15,
  enterStaggerDelay: 400,
  exitStaggerDelay: 300,
  cleanupTimeout: 700,
  exitSpreadY: 0.5,
  enterSpreadY: 1,
  transitionYDamp: 0.08,
  filterOpacityDamp: 0.06,
  filterScaleTarget: 0.5,

  // Background
  bgColor: "#e0e0e0",
  bgOpacity: 0.4,
  bgSpeed: 0.05,
  bgScale: 3.0,
  bgLineThickness: 0.03,
};

export const CONFIG = { ...DEFAULT_CONFIG };
