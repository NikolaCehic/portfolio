/**
 * Imperative zero-rerender bridge for the 38,000-particle Three.js stage,
 * cinematic multi-angle Hero intro camera, and interactive cursor kinetics.
 */
export interface ParticleBridgeState {
  /** 0 = Hero Wave & Contours, 1 = Summary Lattice, 2 = Experience Helix, 3 = Projects Terrain, 4 = Contact Ring */
  morphIndex: number;
  scrollVelocity: number;
  pointerX: number;
  pointerY: number;
  pointerSpeed: number;
  hoverX: number;
  hoverY: number;
  hoverStrength: number;
  shockX: number;
  shockY: number;
  shockEnergy: number;
  /** Cinematic Hero Load Intro Camera Overrides */
  introActive: boolean;
  introGather: number; // 1 = wide scattered nebula, 0 = materialized Hero wave
  introCamX: number;
  introCamY: number;
  introCamZ: number;
  introLookX: number;
  introLookY: number;
  introLookZ: number;
  /** Dim ambient background particles slightly during full-screen 32k Content-to-Particle Morph stage */
  bgDim: number;
}

/** Shared Angle 1 start camera for the 3-way orbital Hero intro (prevents Frame-0 camera snap). */
export const INTRO_CAM_START = {
  x: -9.2,
  y: -2.6,
  z: 5.6,
  lx: 1.4,
  ly: 0.2,
  lz: -1.2,
  gather: 1.0,
} as const;

export const particleBridge: ParticleBridgeState = {
  morphIndex: 0,
  scrollVelocity: 0,
  pointerX: 0,
  pointerY: 0,
  pointerSpeed: 0,
  hoverX: 0,
  hoverY: 0,
  hoverStrength: 0,
  shockX: 0,
  shockY: 0,
  shockEnergy: 0,
  introActive: true,
  introGather: INTRO_CAM_START.gather,
  introCamX: INTRO_CAM_START.x,
  introCamY: INTRO_CAM_START.y,
  introCamZ: INTRO_CAM_START.z,
  introLookX: INTRO_CAM_START.lx,
  introLookY: INTRO_CAM_START.ly,
  introLookZ: INTRO_CAM_START.lz,
  bgDim: 0,
};

export function triggerHoverFocus(element: HTMLElement | null, intensity = 0.85) {
  if (!element || typeof window === "undefined") return;
  const rect = element.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  particleBridge.hoverX = (cx / window.innerWidth) * 2 - 1;
  particleBridge.hoverY = -((cy / window.innerHeight) * 2 - 1);
  particleBridge.hoverStrength = intensity;
}

export function clearHoverFocus() {
  particleBridge.hoverStrength = 0;
}

export function triggerShockwave(clientX: number, clientY: number) {
  if (typeof window === "undefined") return;
  particleBridge.shockX = (clientX / window.innerWidth) * 2 - 1;
  particleBridge.shockY = -((clientY / window.innerHeight) * 2 - 1);
  particleBridge.shockEnergy = 1.0;
}
