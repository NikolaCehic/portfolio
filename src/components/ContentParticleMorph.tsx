"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface MorphSlideSpec {
  eyebrow: string;
  headline: string;
  sublines: string[];
}

export interface MorphPairSpec {
  from: MorphSlideSpec;
  to: MorphSlideSpec;
}

interface ContentParticleMorphProps {
  /**
   * Shared single-WebGL-context 3-Step Morph Engine (32,000 GPU particles):
   * - Zero lag spike during Hero intro (mounted only after leaving Hero!)
   * - Single WebGL context switched cleanly between morph slots 1 & 2
   * - Fast 640px sampling canvas (<10ms) with full 32,000 particle resolution
   */
  slotRef: React.MutableRefObject<1 | 2>;
  progressRef: React.MutableRefObject<number>;
  activeRef: React.MutableRefObject<boolean>;
  readyRef?: React.MutableRefObject<boolean>;
  slot1: MorphPairSpec;
  slot2: MorphPairSpec;
}

const MORPH_VERTEX = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;

  attribute vec3 aMidPos;
  attribute vec3 aEndPos;
  attribute vec3 aColorStart;
  attribute vec3 aColorEnd;
  attribute float aSeed;
  attribute float aSize;

  varying vec3 vColor;
  varying float vMidWeight;

  void main() {
    float stagger = (aSeed - 0.5) * 0.14;
    float p = clamp(uProgress + stagger * sin(uProgress * 3.14159265), 0.0, 1.0);

    vec3 pos;
    float midWeight = 0.0;

    if (p <= 0.5) {
      float t = smoothstep(0.0, 1.0, p * 2.0);
      pos = mix(position, aMidPos, t);
      midWeight = t;
    } else {
      float t = smoothstep(0.0, 1.0, (p - 0.5) * 2.0);
      pos = mix(aMidPos, aEndPos, t);
      midWeight = 1.0 - t;
    }

    if (midWeight > 0.01) {
      // Fluid 3D liquid-silk advection & organic curl-wave undulation (ZERO stiff torus!)
      float flowPhase = pos.x * 0.44 - uTime * 0.92 + aSeed * 1.65;
      float waveY = sin(flowPhase) * 0.56 + cos(pos.z * 0.54 + uTime * 0.74 + aSeed * 3.14) * 0.28;
      float waveZ = cos(flowPhase * 0.82 + pos.y * 0.48) * 0.54;
      float driftX = sin(pos.y * 0.68 + uTime * 0.58 + aSeed * 6.2831) * 0.30;
      pos += vec3(driftX, waveY, waveZ) * midWeight;

      // Gentle slow camera-plane breathing drift
      float tilt = sin(uTime * 0.32) * 0.12 * midWeight;
      float ca = cos(tilt);
      float sa = sin(tilt);
      pos.yz = mat2(ca, -sa, sa, ca) * pos.yz;

      // Liquid-smoke cursor swirl & lift
      vec2 ptr = uPointer * vec2(7.8, 4.5);
      vec2 delta = pos.xy - ptr;
      float d = length(delta);
      float cInf = exp(-(d * d) / 4.8) * midWeight;
      vec2 dir = normalize(delta + vec2(0.0001));
      vec2 swirl = vec2(-dir.y, dir.x);
      pos.xy += (dir * 0.65 + swirl * 0.48) * cInf;
      pos.z += cInf * 1.35;
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depthScale = clamp(12.5 / max(-mvPos.z, 1.5), 0.5, 2.6);
    gl_PointSize = aSize * uPixelRatio * depthScale * (1.0 + midWeight * 0.35);

    vec3 baseCol = mix(aColorStart, aColorEnd, smoothstep(0.15, 0.85, uProgress));
    vec3 tungstenCopper = vec3(0.86, 0.56, 0.36);
    vColor = mix(baseCol, tungstenCopper, midWeight * 0.42);
    vMidWeight = midWeight;
  }
`;

const MORPH_FRAGMENT = /* glsl */ `
  uniform float uEnvelope;
  varying vec3 vColor;
  varying float vMidWeight;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.08, d);
    float alpha = core * uEnvelope * (0.82 + vMidWeight * 0.18);
    gl_FragColor = vec4(vColor, alpha);
  }
`;

interface RawPt {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
}

function sampleLayoutSpec(
  spec: MorphSlideSpec,
  vw: number,
  vh: number,
  targetCount: number
): RawPt[] {
  // Compact 512px sampling canvas (<5ms total, full 32,000 GPU particles!)
  const cw = 512;
  const ch = Math.max(240, Math.round(cw * (vh / Math.max(vw, 1))));
  const off = document.createElement("canvas");
  off.width = cw;
  off.height = ch;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  ctx.clearRect(0, 0, cw, ch);

  const padX = Math.round(cw * 0.08);
  const maxW = Math.round(cw * 0.78);
  let y = Math.round(ch * 0.28);

  const hSize = Math.round(cw * 0.048);
  ctx.font = `800 ${hSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  ctx.fillStyle = "#f3efe9";
  const words = spec.headline.toUpperCase().split(" ");
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, padX, y);
      line = words[i];
      y += Math.round(hSize * 1.12);
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, padX, y);
    y += Math.round(hSize * 1.2);
  }

  ctx.fillStyle = "#d18452";
  ctx.fillRect(padX, y + 4, Math.round(cw * 0.84), 2);
  y += 24;

  ctx.font = `500 ${Math.round(cw * 0.018)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
  spec.sublines.forEach((sub, idx) => {
    ctx.fillStyle = idx === 0 ? "#e2d9ce" : "#e8a87c";
    ctx.fillText(sub, padX, y, Math.round(cw * 0.84));
    y += 18;
  });

  const data = ctx.getImageData(0, 0, cw, ch).data;
  const pts: RawPt[] = [];
  for (let py = 0; py < ch; py += 2) {
    for (let px = 0; px < cw; px += 2) {
      const idx = (py * cw + px) * 4;
      if (data[idx + 3] > 55) {
        pts.push({
          x: (px / cw) * 2 - 1,
          y: -((py / ch) * 2 - 1),
          r: data[idx] / 255,
          g: data[idx + 1] / 255,
          b: data[idx + 2] / 255,
        });
      }
    }
  }

  if (pts.length === 0) return [];
  const out: RawPt[] = new Array(targetCount);
  for (let i = 0; i < targetCount; i++) {
    const src = pts[Math.floor((i / targetCount) * pts.length)];
    out[i] = {
      x: src.x + (Math.random() - 0.5) * 0.004,
      y: src.y + (Math.random() - 0.5) * 0.005,
      r: src.r,
      g: src.g,
      b: src.b,
    };
  }
  return out;
}

function buildGeometryForPair(
  pair: MorphPairSpec,
  vw: number,
  vh: number,
  particleCount: number
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const aspect = vw / Math.max(vh, 1);
  const halfH = Math.tan(THREE.MathUtils.degToRad(23)) * 11.2;
  const halfW = halfH * aspect;

  const startPts = sampleLayoutSpec(pair.from, vw, vh, particleCount);
  const endPts = sampleLayoutSpec(pair.to, vw, vh, particleCount);

  const posStart = new Float32Array(particleCount * 3);
  const posMid = new Float32Array(particleCount * 3);
  const posEnd = new Float32Array(particleCount * 3);
  const colStart = new Float32Array(particleCount * 3);
  const colEnd = new Float32Array(particleCount * 3);
  const seeds = new Float32Array(particleCount);
  const sizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const a = startPts[i] ?? { x: 0, y: 0, r: 0.95, g: 0.93, b: 0.9 };
    const b = endPts[i] ?? { x: 0, y: 0, r: 0.95, g: 0.93, b: 0.9 };

    posStart[i3] = a.x * halfW;
    posStart[i3 + 1] = a.y * halfH;
    posStart[i3 + 2] = 0;

    posEnd[i3] = b.x * halfW;
    posEnd[i3 + 1] = b.y * halfH;
    posEnd[i3 + 2] = 0;

    // Suspended In-Between Fluid 3D Liquid-Silk Wave Nebula (3 interwoven harmonic silk ribbons + ember mist)
    const u = i / particleCount;
    const ribbon = i % 3;
    const ribbonPhase = ribbon * 2.0943951; // 120 deg offsets
    const isMist = i % 6 === 0;

    // Smooth horizontal span across the viewport with tapered silk ends
    const xBase = (u - 0.5) * 12.8;
    const endTaper = Math.sin(u * Math.PI); // 0 at tips -> 1 in center
    const sWaveY =
      Math.sin(xBase * 0.46 + ribbonPhase) * 1.35 * (0.45 + 0.55 * endTaper) +
      Math.cos(xBase * 0.92 - ribbonPhase * 1.2) * 0.48;
    const sWaveZ =
      Math.cos(xBase * 0.36 + ribbonPhase * 0.75) * 1.75 +
      Math.sin(xBase * 0.74 + ribbonPhase) * 0.55;

    // Cross-sectional silk ribbon fold + organic atmospheric mist dispersion
    const crossAngle = (Math.random() * 2 - 1) * Math.PI;
    const ribbonThickness = isMist
      ? (0.55 + Math.random() * 1.85) * (0.35 + 0.65 * endTaper)
      : (Math.random() - 0.5) * Math.pow(Math.random(), 0.75) * 1.35 * (0.3 + 0.7 * endTaper);

    posMid[i3] = xBase + Math.cos(crossAngle) * (isMist ? 0.65 : 0.22);
    posMid[i3 + 1] = sWaveY + Math.sin(crossAngle) * ribbonThickness;
    posMid[i3 + 2] = sWaveZ + Math.cos(crossAngle) * ribbonThickness * 0.85;

    colStart[i3] = a.r;
    colStart[i3 + 1] = a.g;
    colStart[i3 + 2] = a.b;

    colEnd[i3] = b.r;
    colEnd[i3 + 1] = b.g;
    colEnd[i3 + 2] = b.b;

    seeds[i] = Math.random();
    sizes[i] = 1.05 + Math.random() * 1.25;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(posStart, 3));
  geometry.setAttribute("aMidPos", new THREE.BufferAttribute(posMid, 3));
  geometry.setAttribute("aEndPos", new THREE.BufferAttribute(posEnd, 3));
  geometry.setAttribute("aColorStart", new THREE.BufferAttribute(colStart, 3));
  geometry.setAttribute("aColorEnd", new THREE.BufferAttribute(colEnd, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  return geometry;
}

export function ContentParticleMorph({
  slotRef,
  progressRef,
  activeRef,
  readyRef,
  slot1,
  slot2,
}: ContentParticleMorphProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.z = 11.2;

    const particleCount = window.innerWidth < 768 ? 12000 : 32000;
    let geo1 = buildGeometryForPair(slot1, window.innerWidth, window.innerHeight, particleCount);
    let geo2: THREE.BufferGeometry | null = null;

    // Build slot 2 geometry shortly after mount so How I Work <-> Projects is pre-warmed
    const idleTimer = window.setTimeout(() => {
      geo2 = buildGeometryForPair(slot2, window.innerWidth, window.innerHeight, particleCount);
    }, 120);

    const uniforms = {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uEnvelope: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: MORPH_VERTEX,
      fragmentShader: MORPH_FRAGMENT,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo1, material);
    scene.add(points);
    renderer.compile(scene, camera);
    if (readyRef) readyRef.current = true;

    let ptrX = 0;
    let ptrY = 0;
    const onPointerMove = (e: PointerEvent) => {
      ptrX = (e.clientX / window.innerWidth) * 2 - 1;
      ptrY = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.25);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      uniforms.uPixelRatio.value = nextDpr;

      geo1.dispose();
      geo1 = buildGeometryForPair(slot1, window.innerWidth, window.innerHeight, particleCount);
      if (geo2) {
        geo2.dispose();
        geo2 = buildGeometryForPair(slot2, window.innerWidth, window.innerHeight, particleCount);
      }
      points.geometry = slotRef.current === 2 && geo2 ? geo2 : geo1;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const t0 = performance.now();
    let cleared = true;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const active = activeRef.current;
      const p = progressRef.current;

      if (!active || p <= 0.001 || p >= 0.999) {
        if (!cleared) {
          renderer.clear();
          cleared = true;
        }
        return;
      }

      if (slotRef.current === 2) {
        if (!geo2) {
          geo2 = buildGeometryForPair(slot2, window.innerWidth, window.innerHeight, particleCount);
        }
        if (points.geometry !== geo2) points.geometry = geo2;
      } else if (points.geometry !== geo1) {
        points.geometry = geo1;
      }

      cleared = false;
      uniforms.uTime.value = (now - t0) * 0.001;
      uniforms.uProgress.value = p;
      uniforms.uPointer.value.x += (ptrX - uniforms.uPointer.value.x) * 0.1;
      uniforms.uPointer.value.y += (ptrY - uniforms.uPointer.value.y) * 0.1;

      const env = Math.min(1, p / 0.08) * Math.min(1, (1 - p) / 0.08);
      uniforms.uEnvelope.value = env;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (readyRef) readyRef.current = false;
      window.clearTimeout(idleTimer);
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      geo1.dispose();
      geo2?.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [activeRef, progressRef, readyRef, slot1, slot2, slotRef]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[75]"
    />
  );
}
