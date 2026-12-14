"use client";

import { useEffect, useRef } from "react";

interface SheetParticleBorderProps {
  active: boolean;
}

interface BorderParticle {
  t: number;
  speed: number;
  jitterAmp: number;
  jitterFreq: number;
  phase: number;
  size: number;
  spriteIdx: 0 | 1 | 2;
  driftRate: number;
}

const STRIP_HEIGHT = 236;
const SHOULDER_LEN = 180;

function makeGlowSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const size = 24;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const gctx = c.getContext("2d");
  if (!gctx) return c;
  const half = size / 2;
  const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
  grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, 0.85)`);
  grad.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.22)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  return c;
}

let cachedBorderSprites: HTMLCanvasElement[] | null = null;

function getBorderSprites(): HTMLCanvasElement[] {
  if (!cachedBorderSprites) {
    cachedBorderSprites = [
      makeGlowSprite(209, 132, 82), // tungsten copper
      makeGlowSprite(232, 168, 124), // warm tungsten
      makeGlowSprite(245, 238, 228), // hot bone glint
    ];
  }
  return cachedBorderSprites;
}

/**
 * Ultra-lightweight (<0.25ms/frame) particle-line border tracing ONLY the top 236px strip
 * (rounded upper-left corner -> top rim -> rounded upper-right corner + shoulder fade-outs).
 * Caches radial glow sprites globally at module scope -> zero per-sheet mount spike!
 */
export function SheetParticleBorder({ active }: SheetParticleBorderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = 1;
    const sprites = getBorderSprites();

    let width = 0;
    let radius = 44;

    const count = 380;
    const particles: BorderParticle[] = new Array(count);
    for (let i = 0; i < count; i++) {
      const isEmber = i % 7 === 0;
      const w = Math.random();
      particles[i] = {
        t: i / count + (Math.random() - 0.5) * (1 / count),
        speed: (0.0055 + Math.random() * 0.01) * (Math.random() > 0.25 ? 1 : -0.6),
        jitterAmp: isEmber ? 2.8 + Math.random() * 4.5 : 0.4 + Math.random() * 1.2,
        jitterFreq: 1.1 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        size: isEmber ? 6.5 + Math.random() * 4.5 : 4.2 + Math.random() * 3.0,
        spriteIdx: w > 0.78 ? 2 : w > 0.36 ? 1 : 0,
        driftRate: isEmber ? 0.8 + Math.random() * 1.3 : 0,
      };
    }

    let ptrX = -9999;
    let ptrY = -9999;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ptrX = e.clientX - rect.left;
      ptrY = e.clientY - rect.top;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      radius = window.innerWidth >= 640 ? 44 : 32;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.round(STRIP_HEIGHT * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const samplePerimeter = (
      u: number,
      w: number,
      r: number,
      sh: number,
      out: { x: number; y: number; nx: number; ny: number; edgeFade: number }
    ) => {
      const inset = 1.5;
      const cr = Math.min(r, Math.max(8, w * 0.22));
      const arcLen = Math.PI * 0.5 * cr;
      const topLen = Math.max(1, w - 2 * cr - 2 * inset);
      const total = sh + arcLen + topLen + arcLen + sh;
      const dist = (((u % 1) + 1) % 1) * total;

      if (dist < sh) {
        const k = dist / sh;
        out.x = inset;
        out.y = inset + cr + (1 - k) * sh;
        out.nx = -1;
        out.ny = 0;
        out.edgeFade = k * k;
        return;
      }

      const d2 = dist - sh;
      if (d2 < arcLen) {
        const a = Math.PI + (d2 / arcLen) * (Math.PI * 0.5);
        const cx = inset + cr;
        const cy = inset + cr;
        out.x = cx + Math.cos(a) * cr;
        out.y = cy + Math.sin(a) * cr;
        out.nx = Math.cos(a);
        out.ny = Math.sin(a);
        out.edgeFade = 1;
        return;
      }

      const d3 = d2 - arcLen;
      if (d3 < topLen) {
        out.x = inset + cr + d3;
        out.y = inset;
        out.nx = 0;
        out.ny = -1;
        out.edgeFade = 1;
        return;
      }

      const d4 = d3 - topLen;
      if (d4 < arcLen) {
        const a = -Math.PI * 0.5 + (d4 / arcLen) * (Math.PI * 0.5);
        const cx = w - inset - cr;
        const cy = inset + cr;
        out.x = cx + Math.cos(a) * cr;
        out.y = cy + Math.sin(a) * cr;
        out.nx = Math.cos(a);
        out.ny = Math.sin(a);
        out.edgeFade = 1;
        return;
      }

      const d5 = d4 - arcLen;
      const k = 1 - Math.min(1, d5 / sh);
      out.x = w - inset;
      out.y = inset + cr + d5;
      out.nx = 1;
      out.ny = 0;
      out.edgeFade = k * k;
    };

    const pt = { x: 0, y: 0, nx: 0, ny: 0, edgeFade: 1 };
    let rafId = 0;
    let lastTs = performance.now();
    const startTs = lastTs;
    let drawnStatic = false;

    const renderFrame = (now: number) => {
      rafId = window.requestAnimationFrame(renderFrame);
      if (reduced && drawnStatic) return;

      // Pace smoothly to <= 60fps so 120Hz ProMotion doesn't waste double draws on border particles
      const rawDt = now - lastTs;
      if (rawDt < 15 && drawnStatic) return;

      const dt = Math.min(0.05, rawDt * 0.001);
      lastTs = now;
      const elapsed = (now - startTs) * 0.001;

      if (width <= 0) return;
      ctx.clearRect(0, 0, width, STRIP_HEIGHT);

      const pulseCenter = ((elapsed * 0.14) % 1.4) - 0.2;
      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        if (!reduced) {
          p.t = (p.t + p.speed * dt + 1) % 1;
        }

        samplePerimeter(p.t, width, radius, SHOULDER_LEN, pt);

        const wave = Math.sin(elapsed * p.jitterFreq + p.phase);
        const drift =
          p.driftRate > 0
            ? (Math.sin(elapsed * p.driftRate + p.phase) * 0.5 + 0.5) * p.jitterAmp
            : wave * p.jitterAmp;

        let x = pt.x + pt.nx * drift;
        let y = pt.y + pt.ny * drift;

        let ptrBoost = 0;
        if (ptrY < STRIP_HEIGHT + 90) {
          const dx = x - ptrX;
          const dy = y - ptrY;
          const d2 = dx * dx + dy * dy;
          if (d2 < 12100) {
            const dist = Math.sqrt(d2) || 1;
            ptrBoost = Math.exp(-d2 / 3400);
            x += (dx / dist) * ptrBoost * 7;
            y += (dy / dist) * ptrBoost * 7;
          }
        }

        const pulseDist = Math.abs(p.t - pulseCenter);
        const pulseGlow = pulseDist < 0.18 ? Math.exp(-(pulseDist * pulseDist) / 0.011) : 0;
        const twinkle = 0.65 + 0.35 * Math.sin(elapsed * (2.0 + p.jitterFreq) + p.phase);
        const alpha = Math.min(
          1,
          pt.edgeFade * (0.34 + twinkle * 0.48 + pulseGlow * 0.42 + ptrBoost * 0.52)
        );
        if (alpha < 0.03) continue;

        const drawSize = p.size * (1 + pulseGlow * 0.38 + ptrBoost * 0.55);
        const sprite =
          pulseGlow > 0.35 || ptrBoost > 0.3 ? sprites[2] : sprites[p.spriteIdx];
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, x - drawSize * 0.5, y - drawSize * 0.5, drawSize, drawSize);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      drawnStatic = true;
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      ctx.clearRect(0, 0, width, STRIP_HEIGHT);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[236px] w-full"
    />
  );
}
