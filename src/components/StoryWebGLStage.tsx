"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { storyBridge } from "@/lib/storyBridge";

const CONTOUR_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uIntroGather;
  uniform float uConverge;
  uniform float uExplode;
  uniform float uGalleryPan;
  uniform vec2 uPointer;
  uniform float uReducedMotion;

  attribute float aStrand;
  varying float vStrand;
  varying float vCenterFade;
  varying float vCursorGlow;
  varying float vNormX;
  varying float vPhotonFlare;
  varying float vSingularityVis;

  void main() {
    float m = 1.0 - uReducedMotion;
    float t = uTime * m;

    vec3 pos = position;
    float x = pos.x;

    float archTilt = smoothstep(0.4, 1.4, uMorph) * (1.0 - smoothstep(1.8, 2.5, uMorph));
    float wideHorizon = smoothstep(1.7, 2.3, uMorph) * (1.0 - smoothstep(2.8, 3.3, uMorph));
    float calmSweep = smoothstep(2.7, 3.5, uMorph);

    float waveFreq = mix(0.34, 0.24, wideHorizon);
    float waveSpeed = mix(0.54, 0.42, calmSweep);
    float wave1 = sin(x * waveFreq + t * waveSpeed + aStrand * 0.42 + uGalleryPan * 1.4) * (0.96 + uIntroGather * 0.48);
    float wave2 = cos(x * 0.54 - t * 0.36 + aStrand * 0.72) * (0.42 + calmSweep * 0.16);
    float pinch = mix(0.38, 1.18, abs(sin(x * 0.22 + aStrand * 0.2 + uMorph * 0.4)));
    pos.y += (wave1 + wave2) * pinch * m;
    pos.y += (x * 0.08 * archTilt - sin(x * 0.16) * 0.6 * calmSweep) * m;
    pos.z += sin(x * 0.26 + aStrand * 0.5 + t * 0.42) * 0.65 * m;

    // Black Hole Singularity Infall on all 26 flowing vector lines
    vPhotonFlare = 0.0;
    vSingularityVis = 1.0;
    if (uIntroGather > 0.001) {
      float g = smoothstep(0.0, 1.0, uIntroGather);
      vec3 bhCenter = vec3(0.0, 0.0, -1.2);
      vec3 rel = pos - bhCenter;
      float r0 = length(rel.xy);
      float infall = clamp(uConverge * 1.48 - (r0 / 15.0) * 0.42 - aStrand * 0.06, 0.0, 1.0);
      float sIn = infall * infall * (3.0 - 2.0 * infall);

      float rNew = r0 * pow(max(0.0001, 1.0 - sIn), 1.5);
      float spinAngle = sIn * (2.4 + 5.2 / (rNew + 0.9));
      float cs = cos(spinAngle);
      float sn = sin(spinAngle);
      vec2 dir = r0 > 0.0001 ? (rel.xy / r0) : vec2(1.0, 0.0);
      vec2 spun = mat2(cs, -sn, sn, cs) * (dir * rNew);
      vec3 bhPos = vec3(bhCenter.x + spun.x, bhCenter.y + spun.y, mix(pos.z, bhCenter.z - 0.8, sIn));

      pos = mix(pos, bhPos, g);

      float distBH = length(pos.xy - bhCenter.xy);
      vPhotonFlare = exp(-pow(distBH - 1.05, 2.0) * 1.6) * g * smoothstep(0.05, 0.4, uConverge);
      float horizonSwallow = smoothstep(0.22, 0.82, distBH) * (1.0 - smoothstep(0.92, 1.0, uConverge));
      vSingularityVis = mix(1.0, horizonSwallow, g * smoothstep(0.04, 0.25, uConverge));
    }

    float cursorActive = 1.0 - smoothstep(0.0, 0.15, uIntroGather);
    vec2 ptrWorld = vec2(uPointer.x * 10.2, uPointer.y * 5.4);
    float dPtr = length(pos.xy - ptrWorld);
    float cInf = exp(-(dPtr * dPtr) / 10.5) * cursorActive;
    pos.y += sin(dPtr * 2.4 - uTime * 4.2) * cInf * 0.62 * m;
    pos.z += cInf * 0.92 * m;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    vStrand = aStrand;
    vNormX = abs(x) / 13.0;

    float heroWeight = 1.0 - smoothstep(0.1, 0.9, uMorph);
    vCenterFade = 1.0 - exp(-(x * x) / 6.0) * 0.52 * heroWeight * (1.0 - uIntroGather);
    vCursorGlow = cInf;
  }
`;

const CONTOUR_FRAGMENT = /* glsl */ `
  uniform float uMorph;
  uniform float uBgDim;
  uniform float uStrandReveal;
  varying float vStrand;
  varying float vCenterFade;
  varying float vCursorGlow;
  varying float vNormX;
  varying float vPhotonFlare;
  varying float vSingularityVis;

  void main() {
    float revealMask = 1.0 - smoothstep(uStrandReveal - 0.14, uStrandReveal + 0.04, vNormX);
    if (revealMask < 0.005 || vSingularityVis < 0.005) discard;

    vec3 copper = vec3(0.84, 0.53, 0.33);
    vec3 bone   = vec3(0.96, 0.92, 0.86);
    vec3 col = mix(copper, bone, smoothstep(0.0, 1.0, vStrand * 0.48 + vCursorGlow * 0.65 + vPhotonFlare * 0.95));

    float chapterVis = mix(0.40, 0.25, smoothstep(0.25, 1.25, uMorph));
    float alpha = (chapterVis + vPhotonFlare * 0.38) * revealMask * vCenterFade * vSingularityVis * (1.0 - uBgDim * 0.30) * (0.78 + vCursorGlow * 0.85);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.78));
  }
`;

const PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uRotAngle;
  uniform float uPixelRatio;
  uniform float uIntroGather;
  uniform float uConverge;
  uniform float uExplode;
  uniform float uScrollVel;
  uniform vec2 uPointer;
  uniform float uPointerSpeed;
  uniform vec2 uHoverPos;
  uniform float uHoverStrength;
  uniform vec2 uShockPos;
  uniform float uShockEnergy;
  uniform float uReducedMotion;

  attribute vec3 aPosLattice;
  attribute vec3 aPosHelix;
  attribute vec3 aPosField;
  attribute vec3 aPosRing;
  attribute vec3 aIntroScatter;
  attribute float aSeed;
  attribute float aSize;

  varying float vElevation;
  varying float vEnergy;
  varying float vSeed;
  varying float vDepth;
  varying float vHeroCenterDim;
  varying float vContentCalm;
  varying float vSingularityVis;

  float multiWave(vec3 p, float t) {
    float w1 = sin(p.x * 0.42 + t * 0.62) * cos(p.z * 0.36 + t * 0.42);
    float w2 = sin((p.x * 0.24 - p.z * 0.32) + t * 0.78) * 0.50;
    float w3 = cos((p.x + p.z) * 0.18 - t * 0.32) * 0.32;
    return (w1 + w2 + w3) * 0.65;
  }

  vec3 getMorphPos(float m) {
    if (m <= 1.0) {
      return mix(position, aPosLattice, smoothstep(0.0, 1.0, m));
    } else if (m <= 2.0) {
      return mix(aPosLattice, aPosHelix, smoothstep(0.0, 1.0, m - 1.0));
    } else if (m <= 3.0) {
      return mix(aPosHelix, aPosField, smoothstep(0.0, 1.0, m - 2.0));
    } else {
      return mix(aPosField, aPosRing, smoothstep(0.0, 1.0, clamp(m - 3.0, 0.0, 1.0)));
    }
  }

  void main() {
    float m = 1.0 - uReducedMotion;
    float t = uTime * m;

    vec3 pos = getMorphPos(uMorph);

    float waveAmp = mix(0.76, 0.38, smoothstep(0.18, 0.95, uMorph));
    waveAmp = mix(waveAmp, 0.50, smoothstep(2.15, 3.0, uMorph));
    waveAmp = mix(waveAmp, 0.28, smoothstep(3.3, 4.0, uMorph));

    float w = multiWave(pos + vec3(aSeed * 0.45, 0.0, aSeed * 0.35), t);
    pos.y += w * waveAmp * m;
    pos.x += cos(pos.z * 0.3 + t * 0.42 + aSeed * 6.2831) * 0.16 * m;

    // Black Hole Invisible Singularity -> Big-Bang Hero Explosion
    float photonGlow = 0.0;
    vSingularityVis = 1.0;
    if (uIntroGather > 0.001 || uExplode > 0.001) {
      float g = smoothstep(0.0, 1.0, uIntroGather);
      vec3 bhCenter = vec3(0.0, 0.0, -1.2);
      vec3 unitDir = normalize(aIntroScatter + vec3(0.0, 0.0, 2.0) + vec3(0.001));

      vec3 waveStart = vec3(
        pos.x * 1.15,
        pos.y * 1.45 + sin(pos.x * 0.34 + t * 1.2 + aSeed * 6.2831) * 0.72,
        pos.z
      );
      vec3 rel = waveStart - bhCenter;
      float r0 = length(rel.xy);

      float infall = clamp(uConverge * 1.48 - (r0 / 15.5) * 0.40 - aSeed * 0.16, 0.0, 1.0);
      float sIn = infall * infall * (3.0 - 2.0 * infall);

      float rNew = r0 * pow(max(0.0001, 1.0 - sIn), 1.55);
      float spinAngle = sIn * (2.6 + 6.4 / (rNew + 0.85));
      float cs = cos(spinAngle);
      float sn = sin(spinAngle);
      vec2 dir = r0 > 0.0001 ? (rel.xy / r0) : unitDir.xy;
      vec2 spun = mat2(cs, -sn, sn, cs) * (dir * rNew);

      vec3 bhPos = vec3(
        bhCenter.x + spun.x,
        bhCenter.y + spun.y,
        mix(waveStart.z, bhCenter.z - 0.9, sIn) + sin(rNew * 1.8 - t * 4.0) * 0.32 * (1.0 - sIn)
      );

      pos = mix(pos, bhPos, g);

      float distBH = length(pos.xy - bhCenter.xy);
      photonGlow = exp(-pow(distBH - 1.0, 2.0) * 1.8) * g * smoothstep(0.06, 0.35, uConverge);
      float horizonSwallow = smoothstep(0.24, 0.78, distBH) * (1.0 - smoothstep(0.93, 1.0, uConverge));
      vSingularityVis = mix(1.0, horizonSwallow, g * smoothstep(0.04, 0.22, uConverge));

      if (uExplode > 0.001) {
        float ex = sin(clamp(uExplode, 0.0, 1.0) * 3.14159);
        float rise = smoothstep(0.0, 0.32, uExplode);
        vec3 burstDir = normalize(pos - bhCenter + unitDir * 0.65);
        vec3 eruptPos = mix(bhCenter + unitDir * 0.25, pos, rise) + burstDir * ex * (2.0 + aSeed * 4.8);
        pos = mix(pos, eruptPos, smoothstep(0.0, 0.06, uExplode) * (1.0 - smoothstep(0.88, 1.0, uExplode)));
        photonGlow = max(photonGlow, ex * 1.35);
        vSingularityVis = max(vSingularityVis, smoothstep(0.0, 0.08, uExplode));
      }
    }

    float velWarp = clamp(uScrollVel, -0.35, 0.35);
    pos.z += velWarp * (0.22 + aSeed * 0.38) * m;

    float rotA = uRotAngle * (1.0 - smoothstep(0.0, 0.25, uIntroGather));
    float ca = cos(rotA);
    float sa = sin(rotA);
    pos.xz = mat2(ca, -sa, sa, ca) * pos.xz;

    float contentDepth = smoothstep(0.35, 1.1, uMorph);
    pos.z -= contentDepth * 0.85;

    float cursorActive = 1.0 - smoothstep(0.0, 0.15, uIntroGather);
    vec3 cursorWorld = vec3(uPointer.x * 9.8, uPointer.y * 5.5, 0.8);
    vec3 toCursor = pos - cursorWorld;
    float distCursor = length(toCursor.xy);
    float cRad = 3.5 + uPointerSpeed * 1.35;
    float cInf = exp(-(distCursor * distCursor) / (cRad * cRad * 0.42)) * cursorActive;
    float cRipple = sin(distCursor * 2.9 - uTime * 5.0) * cInf;
    vec2 repelDir = normalize(toCursor.xy + vec2(0.0001));
    pos.xy += repelDir * cInf * (0.72 + uPointerSpeed * 0.68) * m;
    pos.z += (cInf * 1.45 + cRipple * 0.45) * m;

    vec3 hoverWorld = vec3(uHoverPos.x * 8.6, uHoverPos.y * 4.9, 0.5);
    vec3 toHover = hoverWorld - pos;
    float dHover = length(toHover.xy);
    float hInf = exp(-(dHover * dHover) / 12.0) * uHoverStrength * m;
    pos.xy += normalize(toHover.xy + vec2(0.0001)) * hInf * 0.45;
    pos.z += hInf * 0.92;

    vec3 shockWorld = vec3(uShockPos.x * 9.5, uShockPos.y * 5.5, 0.5);
    vec2 fromShock = pos.xy - shockWorld.xy;
    float dShock = length(fromShock);
    float waveFront = (1.0 - uShockEnergy) * 16.5;
    float shockBand = exp(-pow(dShock - waveFront, 2.0) * 0.48) * uShockEnergy * m;
    pos.xy += normalize(fromShock + vec2(0.0001)) * shockBand * 1.35;
    pos.z += shockBand * 2.1;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float maxDepthScale = mix(2.35, 1.65, contentDepth);
    float depthScale = clamp(13.8 / max(-mvPos.z, 2.6), 0.35, maxDepthScale);
    float boost = 1.0 + cInf * 0.72 + hInf * 0.45 + shockBand * 1.25 + photonGlow * 0.65;
    gl_PointSize = aSize * uPixelRatio * depthScale * boost;

    vElevation = clamp(w * 0.5 + 0.5, 0.0, 1.0);
    vEnergy = clamp(cInf * 0.85 + hInf * 0.65 + shockBand * 1.3 + photonGlow * 0.95, 0.0, 1.0);
    vSeed = aSeed;
    vDepth = clamp((-mvPos.z - 4.0) / 18.5, 0.0, 1.0);
    vContentCalm = contentDepth;

    float heroMask = 1.0 - smoothstep(0.1, 0.85, uMorph);
    float faceDist = length((pos.xy - vec2(0.0, 0.15)) / vec2(2.7, 3.5));
    vHeroCenterDim = 1.0 - exp(-(faceDist * faceDist) * 1.35) * 0.52 * heroMask * (1.0 - uIntroGather) * (1.0 - uConverge);
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  uniform float uBgDim;
  varying float vElevation;
  varying float vEnergy;
  varying float vSeed;
  varying float vDepth;
  varying float vHeroCenterDim;
  varying float vContentCalm;
  varying float vSingularityVis;

  void main() {
    if (vSingularityVis < 0.005) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.07, d);
    float glint = smoothstep(0.22, 0.0, d);

    vec3 bronzeAsh  = vec3(0.45, 0.30, 0.20);
    vec3 copper     = vec3(0.82, 0.52, 0.32);
    vec3 warmBone   = vec3(0.95, 0.91, 0.86);

    vec3 base = mix(bronzeAsh, copper, vElevation * 0.70 + vSeed * 0.28);
    float whiteMix = mix(0.85, 0.42, vContentCalm);
    float glintWeight = mix(0.40, 0.18, vContentCalm);
    vec3 color = mix(base, warmBone, clamp(vEnergy * whiteMix + glint * glintWeight, 0.0, 1.0));

    float depthFade = 1.0 - vDepth * 0.46;
    float baseIntensity = mix(0.35, 0.24, vContentCalm);
    float maxAlpha = mix(0.76, 0.44, vContentCalm);
    float alpha = core * (baseIntensity + vElevation * 0.28 + vEnergy * 0.38) * depthFade * vHeroCenterDim * vSingularityVis * (1.0 - uBgDim * 0.32);

    gl_FragColor = vec4(color, clamp(alpha, 0.0, maxAlpha));
  }
`;

function buildParticleGeometry(count: number): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const posWave = new Float32Array(count * 3);
  const posLattice = new Float32Array(count * 3);
  const posHelix = new Float32Array(count * 3);
  const posField = new Float32Array(count * 3);
  const posRing = new Float32Array(count * 3);
  const introScatter = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);

  const cols = Math.floor(Math.sqrt(count * 1.85));
  const rows = Math.ceil(count / cols);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = (i % cols) / Math.max(cols - 1, 1);
    const v = Math.floor(i / cols) / Math.max(rows - 1, 1);
    const seed = Math.random();
    seeds[i] = seed;
    sizes[i] = 1.02 + Math.pow(Math.random(), 2.2) * 1.72;

    const wx = (u - 0.5) * 26.0 + (Math.random() - 0.5) * 0.14;
    const wz = (v - 0.5) * 14.5 + (Math.random() - 0.5) * 0.14;
    const bandY = (v - 0.5) * 3.7 + Math.sin(wx * 0.36) * 0.88 + Math.cos(wz * 0.42) * 0.52;
    posWave[i3] = wx;
    posWave[i3 + 1] = bandY - 0.2;
    posWave[i3 + 2] = wz - 2.2;

    const r = 4.8 + Math.pow(Math.random(), 0.7) * 13.5;
    const th = Math.random() * Math.PI * 2.0;
    const ph = Math.acos(2.0 * Math.random() - 1.0);
    introScatter[i3] = r * Math.sin(ph) * Math.cos(th);
    introScatter[i3 + 1] = r * Math.cos(ph) * 0.65;
    introScatter[i3 + 2] = r * Math.sin(ph) * Math.sin(th) - 2.0;

    const majorR = 4.5 + (seed - 0.5) * 0.55;
    const minorR = 1.55 + Math.sin(u * Math.PI * 14.0) * 0.3;
    const theta = u * Math.PI * 2.0;
    const phi = v * Math.PI * 2.0;
    posLattice[i3] = (majorR + minorR * Math.cos(phi)) * Math.cos(theta) - 2.4;
    posLattice[i3 + 1] = minorR * Math.sin(phi) * 1.25 + Math.sin(theta * 3.0) * 0.45;
    posLattice[i3 + 2] = (majorR + minorR * Math.cos(phi)) * Math.sin(theta) - 1.6;

    const strand = i % 2 === 0 ? 1 : -1;
    const tn = i / count;
    const turns = tn * Math.PI * 8.0;
    const rad = 2.9 + Math.sin(tn * Math.PI) * 1.9 + (seed - 0.5) * 0.68;
    posHelix[i3] = Math.cos(turns) * rad * strand - 2.6;
    posHelix[i3 + 1] = (tn - 0.5) * 14.2 + (seed - 0.5) * 0.35;
    posHelix[i3 + 2] = Math.sin(turns) * rad - 2.2;

    const fx = (u - 0.5) * 28.0;
    const fz = (v - 0.5) * 19.0 - 3.2;
    const fy =
      Math.sin(fx * 0.25) * Math.cos(fz * 0.25) * 1.9 +
      Math.sin(fx * 0.6) * 0.38 +
      (seed - 0.5) * 1.4 -
      1.2;
    posField[i3] = fx;
    posField[i3 + 1] = fy;
    posField[i3 + 2] = fz;

    const ringIdx = i % 3;
    const baseR = ringIdx === 0 ? 4.1 : ringIdx === 1 ? 5.7 : 7.2;
    const rAngle = (i / count) * Math.PI * 2.0 * (ringIdx + 2) + seed * 0.55;
    const spread = (seed - 0.5) * 0.55;
    posRing[i3] = Math.cos(rAngle) * (baseR + spread);
    posRing[i3 + 1] = Math.sin(rAngle) * (baseR * 0.48 + spread * 0.4) - 0.2;
    posRing[i3 + 2] = Math.sin(rAngle * 2.0) * 1.4 - 1.6;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(posWave, 3));
  geometry.setAttribute("aPosLattice", new THREE.BufferAttribute(posLattice, 3));
  geometry.setAttribute("aPosHelix", new THREE.BufferAttribute(posHelix, 3));
  geometry.setAttribute("aPosField", new THREE.BufferAttribute(posField, 3));
  geometry.setAttribute("aPosRing", new THREE.BufferAttribute(posRing, 3));
  geometry.setAttribute("aIntroScatter", new THREE.BufferAttribute(introScatter, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  return geometry;
}

export function StoryWebGLStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedQuery.matches ? 1.0 : 0.0;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      container.style.background =
        "radial-gradient(ellipse at 50% 45%, rgba(209,132,82,0.22), transparent 62%)";
      storyBridge.ready = true;
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);

    if (storyBridge.introActive && reduced < 0.5) {
      camera.position.set(storyBridge.introCamX, storyBridge.introCamY, storyBridge.introCamZ);
      camera.lookAt(storyBridge.introLookX, storyBridge.introLookY, storyBridge.introLookZ);
    } else {
      camera.position.set(0, 0.15, 10.8);
      camera.lookAt(0, -0.1, -1.2);
    }

    const isMobile = window.innerWidth < 768;

    const contourGroup = new THREE.Group();
    const strandCount = isMobile ? 14 : 26;
    const ptsPerStrand = isMobile ? 90 : 160;
    const contourUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uIntroGather: { value: storyBridge.introGather },
      uConverge: { value: storyBridge.introConverge },
      uExplode: { value: storyBridge.introExplode },
      uGalleryPan: { value: 0 },
      uStrandReveal: { value: reduced > 0.5 ? 1.25 : storyBridge.strandReveal },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uBgDim: { value: 0 },
      uReducedMotion: { value: reduced },
    };
    const contourMat = new THREE.ShaderMaterial({
      vertexShader: CONTOUR_VERTEX,
      fragmentShader: CONTOUR_FRAGMENT,
      uniforms: contourUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const strandGeos: THREE.BufferGeometry[] = [];
    for (let s = 0; s < strandCount; s++) {
      const sNorm = s / Math.max(strandCount - 1, 1);
      const positions = new Float32Array(ptsPerStrand * 3);
      const strandAttr = new Float32Array(ptsPerStrand);
      const baseY = (sNorm - 0.5) * 3.5 - 0.15;
      const baseZ = -2.4 - Math.abs(sNorm - 0.5) * 1.65;
      for (let j = 0; j < ptsPerStrand; j++) {
        const u = j / (ptsPerStrand - 1);
        positions[j * 3] = (u - 0.5) * 26.0;
        positions[j * 3 + 1] = baseY;
        positions[j * 3 + 2] = baseZ;
        strandAttr[j] = sNorm;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      g.setAttribute("aStrand", new THREE.BufferAttribute(strandAttr, 1));
      strandGeos.push(g);
      contourGroup.add(new THREE.Line(g, contourMat));
    }
    scene.add(contourGroup);

    const particleCount = isMobile ? 14000 : 38000;
    const particleGeo = buildParticleGeometry(particleCount);
    const particleUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uRotAngle: { value: 0 },
      uPixelRatio: { value: dpr },
      uIntroGather: { value: storyBridge.introGather },
      uConverge: { value: storyBridge.introConverge },
      uExplode: { value: storyBridge.introExplode },
      uScrollVel: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerSpeed: { value: 0 },
      uHoverPos: { value: new THREE.Vector2(0, 0) },
      uHoverStrength: { value: 0 },
      uShockPos: { value: new THREE.Vector2(0, 0) },
      uShockEnergy: { value: 0 },
      uBgDim: { value: 0 },
      uReducedMotion: { value: reduced },
    };
    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(particleGeo, particleMat);
    scene.add(points);

    renderer.compile(scene, camera);
    renderer.render(scene, camera);
    storyBridge.ready = true;

    let targetPtrX = 0;
    let targetPtrY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let smoothSpeed = 0;
    let smoothMorph = 0;
    let smoothBgDim = 0;
    let smoothVel = 0;
    let smoothHoverX = 0;
    let smoothHoverY = 0;
    let smoothHoverStrength = 0;
    const currentLook = new THREE.Vector3(0, -0.1, -1.2);

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      const speed = Math.min(Math.hypot(nx - lastPtrX, ny - lastPtrY) * 18, 1.6);
      lastPtrX = nx;
      lastPtrY = ny;
      targetPtrX = nx;
      targetPtrY = ny;
      storyBridge.pointerX = nx;
      storyBridge.pointerY = ny;
      storyBridge.pointerSpeed = Math.max(storyBridge.pointerSpeed, speed);
    };

    const onResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.35);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      particleUniforms.uPixelRatio.value = nextDpr;
    };

    const onReducedChange = (e: MediaQueryListEvent) => {
      reduced = e.matches ? 1.0 : 0.0;
      contourUniforms.uReducedMotion.value = reduced;
      particleUniforms.uReducedMotion.value = reduced;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);
    reducedQuery.addEventListener("change", onReducedChange);

    let rafId = 0;
    let lastNow = performance.now();
    let accumRotAngle = 0;
    const t0 = lastNow;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) * 0.001));
      lastNow = now;
      const elapsed = (now - t0) * 0.001;

      smoothPtrX += (targetPtrX - smoothPtrX) * 0.085;
      smoothPtrY += (targetPtrY - smoothPtrY) * 0.085;
      storyBridge.pointerSpeed *= 0.9;
      smoothSpeed += (storyBridge.pointerSpeed - smoothSpeed) * 0.14;

      smoothMorph += (storyBridge.morphIndex - smoothMorph) * 0.055;
      smoothBgDim += (storyBridge.bgDim - smoothBgDim) * 0.1;
      storyBridge.scrollVelocity *= 0.86;
      smoothVel += (storyBridge.scrollVelocity - smoothVel) * 0.12;

      if (reduced < 0.5) {
        const m1 = Math.max(0, Math.min(1, (smoothMorph - 0.35) / 0.65));
        const m2 = Math.max(0, Math.min(1, (smoothMorph - 2.4) / 0.6));
        const m3 = Math.max(0, Math.min(1, (smoothMorph - 3.2) / 0.8));
        const rotWeight = m1 * (1 - m2 * 0.65) + m3 * 0.55;
        accumRotAngle += dt * 0.068 * rotWeight;
      }

      storyBridge.shockEnergy *= 0.945;
      if (storyBridge.shockEnergy < 0.002) storyBridge.shockEnergy = 0;

      smoothHoverX += (storyBridge.hoverX - smoothHoverX) * 0.085;
      smoothHoverY += (storyBridge.hoverY - smoothHoverY) * 0.085;
      smoothHoverStrength += (storyBridge.hoverStrength - smoothHoverStrength) * 0.085;

      contourUniforms.uTime.value = elapsed;
      contourUniforms.uMorph.value = smoothMorph;
      contourUniforms.uIntroGather.value = storyBridge.introGather;
      contourUniforms.uConverge.value = storyBridge.introConverge;
      contourUniforms.uExplode.value = storyBridge.introExplode;
      contourUniforms.uGalleryPan.value = storyBridge.galleryPan;
      contourUniforms.uStrandReveal.value = reduced > 0.5 ? 1.25 : storyBridge.strandReveal;
      contourUniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
      contourUniforms.uBgDim.value = smoothBgDim;

      particleUniforms.uTime.value = elapsed;
      particleUniforms.uMorph.value = smoothMorph;
      particleUniforms.uRotAngle.value = accumRotAngle;
      particleUniforms.uIntroGather.value = storyBridge.introGather;
      particleUniforms.uConverge.value = storyBridge.introConverge;
      particleUniforms.uExplode.value = storyBridge.introExplode;
      particleUniforms.uScrollVel.value = smoothVel;
      particleUniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
      particleUniforms.uPointerSpeed.value = smoothSpeed;
      particleUniforms.uHoverPos.value.set(smoothHoverX, smoothHoverY);
      particleUniforms.uHoverStrength.value = smoothHoverStrength;
      particleUniforms.uShockPos.value.set(storyBridge.shockX, storyBridge.shockY);
      particleUniforms.uShockEnergy.value = storyBridge.shockEnergy;
      particleUniforms.uBgDim.value = smoothBgDim;

      if (storyBridge.introActive && reduced < 0.5) {
        camera.position.set(storyBridge.introCamX, storyBridge.introCamY, storyBridge.introCamZ);
        camera.lookAt(storyBridge.introLookX, storyBridge.introLookY, storyBridge.introLookZ);
        currentLook.set(storyBridge.introLookX, storyBridge.introLookY, storyBridge.introLookZ);
      } else if (reduced < 0.5) {
        const tx = storyBridge.camTargetX + smoothPtrX * 0.72 + storyBridge.galleryPan * 2.6;
        const ty = storyBridge.camTargetY + smoothPtrY * 0.38;
        const tz = storyBridge.camTargetZ;
        camera.position.x += (tx - camera.position.x) * 0.055;
        camera.position.y += (ty - camera.position.y) * 0.055;
        camera.position.z += (tz - camera.position.z) * 0.055;

        currentLook.x += (storyBridge.lookTargetX + storyBridge.galleryPan * 1.1 - currentLook.x) * 0.055;
        currentLook.y += (storyBridge.lookTargetY - currentLook.y) * 0.055;
        currentLook.z += (storyBridge.lookTargetZ - currentLook.z) * 0.055;
        camera.lookAt(currentLook);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      reducedQuery.removeEventListener("change", onReducedChange);
      strandGeos.forEach((g) => g.dispose());
      contourMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div id="webgl-stage" ref={hostRef} aria-hidden="true" />;
}
