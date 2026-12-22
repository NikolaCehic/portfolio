"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { particleBridge, triggerShockwave } from "@/lib/particleBridge";

/* ============================================================================
 * LAYER 1: 26 HORIZONTAL FLOWING COPPER-BONE WAVE CONTOUR STRANDS
 * Sweeps behind the centered Hero avatar with cursor ripples & soft center fade.
 * ============================================================================ */
const CONTOUR_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uIntroGather;
  uniform vec2 uPointer;
  uniform float uReducedMotion;

  attribute float aStrand;
  varying float vStrand;
  varying float vCenterFade;
  varying float vCursorGlow;

  void main() {
    float m = 1.0 - uReducedMotion;
    float t = uTime * m;

    vec3 pos = position;
    float x = pos.x;

    float wave1 = sin(x * 0.34 + t * 0.52 + aStrand * 0.38) * 0.92;
    float wave2 = cos(x * 0.56 - t * 0.36 + aStrand * 0.72) * 0.40;
    float pinch = mix(0.32, 1.12, abs(sin(x * 0.22 + aStrand * 0.2)));
    pos.y += (wave1 + wave2) * pinch * m;
    pos.z += sin(x * 0.26 + aStrand * 0.5 + t * 0.4) * 0.62 * m;
    pos.y *= (1.0 + uIntroGather * 1.25);

    vec2 ptrWorld = vec2(uPointer.x * 10.0, uPointer.y * 5.2);
    float dPtr = length(pos.xy - ptrWorld);
    float cInf = exp(-(dPtr * dPtr) / 10.5);
    pos.y += sin(dPtr * 2.4 - uTime * 4.2) * cInf * 0.58 * m;
    pos.z += cInf * 0.85 * m;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    vStrand = aStrand;

    float heroWeight = 1.0 - smoothstep(0.1, 0.9, uMorph);
    vCenterFade = 1.0 - exp(-(x * x) / 6.2) * 0.62 * heroWeight;
    vCursorGlow = cInf;
  }
`;

const CONTOUR_FRAGMENT = /* glsl */ `
  uniform float uMorph;
  uniform float uBgDim;
  varying float vStrand;
  varying float vCenterFade;
  varying float vCursorGlow;

  void main() {
    vec3 copper = vec3(0.82, 0.52, 0.32);
    vec3 bone   = vec3(0.93, 0.88, 0.82);
    vec3 col = mix(copper, bone, smoothstep(0.0, 1.0, vStrand * 0.55 + vCursorGlow * 0.65));

    float heroVis = mix(0.30, 0.08, smoothstep(0.15, 1.1, uMorph));
    float alpha = heroVis * vCenterFade * (1.0 - uBgDim * 0.82) * (0.72 + vCursorGlow * 0.85);
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ============================================================================
 * LAYER 2: 38,000+ GPU MORPHING PARTICLES (BRONZE ASH -> TUNGSTEN COPPER -> BONE)
 * ============================================================================ */
const PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform float uIntroGather;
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

  float multiWave(vec3 p, float t) {
    float w1 = sin(p.x * 0.42 + t * 0.7) * cos(p.z * 0.36 + t * 0.48);
    float w2 = sin((p.x * 0.24 - p.z * 0.32) + t * 0.9) * 0.52;
    float w3 = cos((p.x + p.z) * 0.18 - t * 0.36) * 0.34;
    return (w1 + w2 + w3) * 0.68;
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

    if (uIntroGather > 0.001) {
      float g = smoothstep(0.0, 1.0, uIntroGather);
      float swirl = g * 2.4 + aSeed * 6.2831;
      vec3 scattered = aIntroScatter + vec3(cos(swirl) * 1.4, sin(swirl) * 1.1, sin(swirl * 0.7) * 1.8) * g;
      pos = mix(pos, scattered, g);
    }

    float waveAmp = mix(0.72, 0.32, smoothstep(0.18, 0.95, uMorph));
    waveAmp = mix(waveAmp, 0.50, smoothstep(2.2, 3.0, uMorph));
    waveAmp = mix(waveAmp, 0.24, smoothstep(3.3, 4.0, uMorph));

    float w = multiWave(pos + vec3(aSeed * 0.45, 0.0, aSeed * 0.35), t);
    pos.y += w * waveAmp * m;
    pos.x += cos(pos.z * 0.3 + t * 0.45 + aSeed * 6.2831) * 0.14 * m;

    float rotWeight = smoothstep(0.35, 1.0, uMorph) * (1.0 - smoothstep(2.4, 3.0, uMorph) * 0.72)
                    + smoothstep(3.2, 4.0, uMorph) * 0.55;
    float angle = t * 0.13 * rotWeight;
    float ca = cos(angle);
    float sa = sin(angle);
    pos.xz = mat2(ca, -sa, sa, ca) * pos.xz;

    vec3 cursorWorld = vec3(uPointer.x * 9.6, uPointer.y * 5.4, 0.8);
    vec3 toCursor = pos - cursorWorld;
    float distCursor = length(toCursor.xy);
    float cRad = 3.4 + uPointerSpeed * 1.35;
    float cInf = exp(-(distCursor * distCursor) / (cRad * cRad * 0.42));
    float cRipple = sin(distCursor * 2.9 - uTime * 5.0) * cInf;
    vec2 repelDir = normalize(toCursor.xy + vec2(0.0001));
    pos.xy += repelDir * cInf * (0.68 + uPointerSpeed * 0.75) * m;
    pos.z += (cInf * 1.55 + cRipple * 0.46) * m;

    vec3 hoverWorld = vec3(uHoverPos.x * 8.4, uHoverPos.y * 4.8, 0.5);
    vec3 toHover = hoverWorld - pos;
    float dHover = length(toHover.xy);
    float hInf = exp(-(dHover * dHover) / 11.5) * uHoverStrength * m;
    pos.xy += normalize(toHover.xy + vec2(0.0001)) * hInf * 0.42;
    pos.z += hInf * 0.95;

    vec3 shockWorld = vec3(uShockPos.x * 9.4, uShockPos.y * 5.4, 0.5);
    vec2 fromShock = pos.xy - shockWorld.xy;
    float dShock = length(fromShock);
    float waveFront = (1.0 - uShockEnergy) * 14.5;
    float shockBand = exp(-pow(dShock - waveFront, 2.0) * 0.55) * uShockEnergy * m;
    pos.xy += normalize(fromShock + vec2(0.0001)) * shockBand * 1.05;
    pos.z += shockBand * 1.75;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depthScale = clamp(15.0 / max(-mvPos.z, 1.5), 0.35, 3.0);
    float boost = 1.0 + cInf * 0.95 + hInf * 0.55 + shockBand * 1.15 + uIntroGather * 0.35;
    gl_PointSize = aSize * uPixelRatio * depthScale * boost;

    vElevation = clamp(w * 0.5 + 0.5, 0.0, 1.0);
    vEnergy = clamp(cInf + hInf * 0.72 + shockBand * 1.25, 0.0, 1.0);
    vSeed = aSeed;
    vDepth = clamp((-mvPos.z - 4.0) / 17.5, 0.0, 1.0);

    float heroMask = 1.0 - smoothstep(0.1, 0.85, uMorph);
    float faceDist = length((pos.xy - vec2(0.0, 0.2)) / vec2(2.6, 3.4));
    vHeroCenterDim = 1.0 - exp(-(faceDist * faceDist) * 1.4) * 0.55 * heroMask * (1.0 - uIntroGather);
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  uniform float uBgDim;
  varying float vElevation;
  varying float vEnergy;
  varying float vSeed;
  varying float vDepth;
  varying float vHeroCenterDim;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.06, d);
    float glint = smoothstep(0.22, 0.0, d);

    vec3 bronzeAsh  = vec3(0.46, 0.31, 0.21);
    vec3 copper     = vec3(0.82, 0.52, 0.32);
    vec3 warmBone   = vec3(0.96, 0.93, 0.89);

    vec3 base = mix(bronzeAsh, copper, vElevation * 0.72 + vSeed * 0.28);
    vec3 color = mix(base, warmBone, clamp(vEnergy * 0.88 + glint * 0.42, 0.0, 1.0));

    float depthFade = 1.0 - vDepth * 0.52;
    float alpha = core * (0.28 + vElevation * 0.36 + vEnergy * 0.48) * depthFade * vHeroCenterDim * (1.0 - uBgDim * 0.82);

    gl_FragColor = vec4(color, alpha);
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
    sizes[i] = 0.95 + Math.pow(Math.random(), 2.2) * 2.1;

    const wx = (u - 0.5) * 25.0 + (Math.random() - 0.5) * 0.14;
    const wz = (v - 0.5) * 14.0 + (Math.random() - 0.5) * 0.14;
    const bandY = (v - 0.5) * 3.6 + Math.sin(wx * 0.36) * 0.85 + Math.cos(wz * 0.42) * 0.5;
    posWave[i3] = wx;
    posWave[i3 + 1] = bandY - 0.25;
    posWave[i3 + 2] = wz - 2.2;

    const r = 4.5 + Math.pow(Math.random(), 0.7) * 12.5;
    const th = Math.random() * Math.PI * 2.0;
    const ph = Math.acos(2.0 * Math.random() - 1.0);
    introScatter[i3] = r * Math.sin(ph) * Math.cos(th);
    introScatter[i3 + 1] = r * Math.cos(ph) * 0.62;
    introScatter[i3 + 2] = r * Math.sin(ph) * Math.sin(th) - 2.0;

    const majorR = 4.4 + (seed - 0.5) * 0.55;
    const minorR = 1.48 + Math.sin(u * Math.PI * 14.0) * 0.28;
    const theta = u * Math.PI * 2.0;
    const phi = v * Math.PI * 2.0;
    posLattice[i3] = (majorR + minorR * Math.cos(phi)) * Math.cos(theta) + 2.0;
    posLattice[i3 + 1] = minorR * Math.sin(phi) * 1.2 + Math.sin(theta * 3.0) * 0.4;
    posLattice[i3 + 2] = (majorR + minorR * Math.cos(phi)) * Math.sin(theta) - 1.6;

    const strand = i % 2 === 0 ? 1 : -1;
    const tn = i / count;
    const turns = tn * Math.PI * 8.0;
    const rad = 2.8 + Math.sin(tn * Math.PI) * 1.85 + (seed - 0.5) * 0.65;
    posHelix[i3] = Math.cos(turns) * rad * strand + 2.4;
    posHelix[i3 + 1] = (tn - 0.5) * 13.6 + (seed - 0.5) * 0.35;
    posHelix[i3 + 2] = Math.sin(turns) * rad - 2.2;

    const fx = (u - 0.5) * 26.0;
    const fz = (v - 0.5) * 18.0 - 3.2;
    const fy =
      Math.sin(fx * 0.26) * Math.cos(fz * 0.26) * 1.8 +
      Math.sin(fx * 0.62) * 0.35 +
      (seed - 0.5) * 1.5;
    posField[i3] = fx;
    posField[i3 + 1] = fy;
    posField[i3 + 2] = fz;

    const ringIdx = i % 3;
    const baseR = ringIdx === 0 ? 4.0 : ringIdx === 1 ? 5.5 : 6.9;
    const rAngle = (i / count) * Math.PI * 2.0 * (ringIdx + 2) + seed * 0.55;
    const spread = (seed - 0.5) * 0.55;
    posRing[i3] = Math.cos(rAngle) * (baseR + spread);
    posRing[i3 + 1] = Math.sin(rAngle) * (baseR * 0.48 + spread * 0.4) - 0.2;
    posRing[i3 + 2] = Math.sin(rAngle * 2.0) * 1.3 - 1.6;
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

export function ParticleStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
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
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    if (particleBridge.introActive && reduced < 0.5) {
      camera.position.set(
        particleBridge.introCamX,
        particleBridge.introCamY,
        particleBridge.introCamZ
      );
      camera.lookAt(
        particleBridge.introLookX,
        particleBridge.introLookY,
        particleBridge.introLookZ
      );
    } else {
      camera.position.set(0, 0.15, 10.8);
      camera.lookAt(0, -0.1, -1.2);
    }

    const isMobile = window.innerWidth < 768;

    // 1) LAYERED 3D ARCHITECTURAL DEPTH PARALLAX (Horizon Grid only — NO line circles, NO orb!)
    const depthParallaxGroup = new THREE.Group();
    const gridHelper1 = new THREE.GridHelper(32, 24, 0xd18452, 0x3b2a1e);
    gridHelper1.position.set(0, -4.6, -5.5);
    (gridHelper1.material as THREE.Material).transparent = true;
    (gridHelper1.material as THREE.Material).opacity = 0.0;
    depthParallaxGroup.add(gridHelper1);
    scene.add(depthParallaxGroup);

    // 2) 26 Horizontal Flowing Wave Contour Strands
    const contourGroup = new THREE.Group();
    const strandCount = isMobile ? 14 : 26;
    const ptsPerStrand = isMobile ? 90 : 160;
    const contourUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uIntroGather: { value: particleBridge.introGather },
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
    const contourGeos: THREE.BufferGeometry[] = [];
    for (let s = 0; s < strandCount; s++) {
      const sNorm = s / Math.max(strandCount - 1, 1);
      const positions = new Float32Array(ptsPerStrand * 3);
      const strandAttr = new Float32Array(ptsPerStrand);
      const baseY = (sNorm - 0.5) * 3.4 - 0.15;
      const baseZ = -2.4 - Math.abs(sNorm - 0.5) * 1.6;
      for (let j = 0; j < ptsPerStrand; j++) {
        const u = j / (ptsPerStrand - 1);
        positions[j * 3] = (u - 0.5) * 24.0;
        positions[j * 3 + 1] = baseY;
        positions[j * 3 + 2] = baseZ;
        strandAttr[j] = sNorm;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      g.setAttribute("aStrand", new THREE.BufferAttribute(strandAttr, 1));
      contourGeos.push(g);
      contourGroup.add(new THREE.Line(g, contourMat));
    }
    scene.add(contourGroup);

    // 3) 38,000 GPU Morphing Particles
    const particleCount = isMobile ? 14000 : 38000;
    const particleGeo = buildParticleGeometry(particleCount);
    const particleUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uPixelRatio: { value: dpr },
      uIntroGather: { value: particleBridge.introGather },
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

    let targetPtrX = 0;
    let targetPtrY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let smoothSpeed = 0;
    let smoothMorph = 0;
    let smoothBgDim = 0;
    let smoothHoverX = 0;
    let smoothHoverY = 0;
    let smoothHoverStrength = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      const speed = Math.min(Math.hypot(nx - lastPtrX, ny - lastPtrY) * 18, 1.6);
      lastPtrX = nx;
      lastPtrY = ny;
      targetPtrX = nx;
      targetPtrY = ny;
      particleBridge.pointerX = nx;
      particleBridge.pointerY = ny;
      particleBridge.pointerSpeed = Math.max(particleBridge.pointerSpeed, speed);
    };

    const onPointerDown = (e: PointerEvent) => {
      // Ignore interactive UI controls (tabs, arrows, links) so clicking controls never glitches background particles!
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, a, [role='button']")) return;
      triggerShockwave(e.clientX, e.clientY);
    };

    const onResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.25);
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
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("resize", onResize);
    reducedQuery.addEventListener("change", onReducedChange);

    let rafId = 0;
    const t0 = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = (now - t0) * 0.001;

      smoothPtrX += (targetPtrX - smoothPtrX) * 0.085;
      smoothPtrY += (targetPtrY - smoothPtrY) * 0.085;
      particleBridge.pointerSpeed *= 0.9;
      smoothSpeed += (particleBridge.pointerSpeed - smoothSpeed) * 0.14;

      smoothMorph += (particleBridge.morphIndex - smoothMorph) * 0.055;
      smoothBgDim += (particleBridge.bgDim - smoothBgDim) * 0.12;
      particleBridge.shockEnergy *= 0.945;
      if (particleBridge.shockEnergy < 0.002) particleBridge.shockEnergy = 0;

      smoothHoverX += (particleBridge.hoverX - smoothHoverX) * 0.085;
      smoothHoverY += (particleBridge.hoverY - smoothHoverY) * 0.085;
      smoothHoverStrength +=
        (particleBridge.hoverStrength - smoothHoverStrength) * 0.085;

      if (reduced < 0.5) {
        depthParallaxGroup.position.x = -smoothPtrX * 0.75;
        depthParallaxGroup.position.y = -smoothPtrY * 0.42 + smoothMorph * 0.45;
        const gridVis = Math.max(0, Math.min(1, (smoothMorph - 0.35) / 0.75));
        (gridHelper1.material as THREE.Material).opacity =
          gridVis * 0.16 * (1 - smoothBgDim * 0.85);
      }

      contourUniforms.uTime.value = elapsed;
      contourUniforms.uMorph.value = smoothMorph;
      contourUniforms.uIntroGather.value = particleBridge.introGather;
      contourUniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
      contourUniforms.uBgDim.value = smoothBgDim;

      particleUniforms.uTime.value = elapsed;
      particleUniforms.uMorph.value = smoothMorph;
      particleUniforms.uIntroGather.value = particleBridge.introGather;
      particleUniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
      particleUniforms.uPointerSpeed.value = smoothSpeed;
      particleUniforms.uHoverPos.value.set(smoothHoverX, smoothHoverY);
      particleUniforms.uHoverStrength.value = smoothHoverStrength;
      particleUniforms.uShockPos.value.set(particleBridge.shockX, particleBridge.shockY);
      particleUniforms.uShockEnergy.value = particleBridge.shockEnergy;
      particleUniforms.uBgDim.value = smoothBgDim;

      if (particleBridge.introActive && reduced < 0.5) {
        camera.position.set(
          particleBridge.introCamX,
          particleBridge.introCamY,
          particleBridge.introCamZ
        );
        camera.lookAt(
          particleBridge.introLookX,
          particleBridge.introLookY,
          particleBridge.introLookZ
        );
      } else if (reduced < 0.5) {
        const camX = smoothPtrX * 0.65 + Math.sin(smoothMorph * 1.1) * 0.55;
        const camY = 0.15 + smoothPtrY * 0.34 - smoothMorph * 0.08;
        const camZ = 10.8 - Math.sin(smoothMorph * 0.85) * 0.65;
        camera.position.x += (camX - camera.position.x) * 0.05;
        camera.position.y += (camY - camera.position.y) * 0.05;
        camera.position.z += (camZ - camera.position.z) * 0.05;
        camera.lookAt(0, -0.1, -1.2);
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
      reducedQuery.removeEventListener("change", onReducedChange);
      gridHelper1.geometry.dispose();
      (gridHelper1.material as THREE.Material).dispose();
      contourGeos.forEach((g) => g.dispose());
      contourMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(209,132,82,0.2),transparent_60%)]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
