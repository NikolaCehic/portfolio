export interface StoryBridgeState {
  morphIndex: number;
  bgDim: number;
  scrollProgress: number;
  scrollVelocity: number;
  galleryPan: number;
  pointerX: number;
  pointerY: number;
  pointerSpeed: number;
  hoverX: number;
  hoverY: number;
  hoverStrength: number;
  shockX: number;
  shockY: number;
  shockEnergy: number;
  introActive: boolean;
  introGather: number;
  introConverge: number;
  introExplode: number;
  strandReveal: number;
  introCamX: number;
  introCamY: number;
  introCamZ: number;
  introLookX: number;
  introLookY: number;
  introLookZ: number;
  camTargetX: number;
  camTargetY: number;
  camTargetZ: number;
  lookTargetX: number;
  lookTargetY: number;
  lookTargetZ: number;
  ready: boolean;
}

export function createInitialStoryBridge(): StoryBridgeState {
  return {
    morphIndex: 0,
    bgDim: 0,
    scrollProgress: 0,
    scrollVelocity: 0,
    galleryPan: 0,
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
    introGather: 1.0,
    introConverge: 0.0,
    introExplode: 0.0,
    strandReveal: 1.25,
    introCamX: 0,
    introCamY: 0.25,
    introCamZ: 11.4,
    introLookX: 0,
    introLookY: 0.0,
    introLookZ: -1.2,
    camTargetX: 0,
    camTargetY: 0.15,
    camTargetZ: 10.8,
    lookTargetX: 0,
    lookTargetY: -0.1,
    lookTargetZ: -1.2,
    ready: false,
  };
}

export const storyBridge: StoryBridgeState = createInitialStoryBridge();

export function resetStoryBridge(): void {
  Object.assign(storyBridge, createInitialStoryBridge());
}

export function triggerHoverFocus(el: HTMLElement | null, intensity = 0.85): void {
  if (!el || typeof window === "undefined") return;
  const r = el.getBoundingClientRect();
  storyBridge.hoverX = ((r.left + r.width * 0.5) / window.innerWidth) * 2 - 1;
  storyBridge.hoverY = -(((r.top + r.height * 0.5) / window.innerHeight) * 2 - 1);
  storyBridge.hoverStrength = intensity;
}

export function clearHoverFocus(): void {
  storyBridge.hoverStrength = 0;
}

export function triggerShockwave(cx: number, cy: number): void {
  if (typeof window === "undefined") return;
  storyBridge.shockX = (cx / window.innerWidth) * 2 - 1;
  storyBridge.shockY = -((cy / window.innerHeight) * 2 - 1);
  storyBridge.shockEnergy = 1.0;
}
