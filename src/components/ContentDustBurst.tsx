"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export interface ContentDustBurstHandle {
  /**
   * Spawns copper & bone particles directly along the bounding boxes of outgoing content elements
   * and dissolves/disperses them gently along `dir` (1 = scroll down, -1 = scroll up).
   */
  dissolveElements: (elements: Element[], dir: 1 | -1) => void;
  /**
   * Spawns scattered copper & bone particles around incoming content elements and smoothly
   * condenses/materializes them straight into the text lines over ~440ms.
   */
  materializeElements: (elements: Element[], dir: 1 | -1) => void;
}

interface DustParticle {
  mode: "dissolve" | "materialize";
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  cx: number; // control-point curl offset
  cy: number;
  born: number;
  life: number;
  size: number;
  spriteIdx: 0 | 1 | 2;
}

function makeDustSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const size = 20;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const gctx = c.getContext("2d");
  if (!gctx) return c;
  const half = size / 2;
  const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
  grad.addColorStop(0.32, `rgba(${r}, ${g}, ${b}, 0.85)`);
  grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, 0.18)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, size, size);
  return c;
}

/**
 * Dedicated zero-idle-cost 2D sprite particle layer for Experience & Projects body content
 * dematerialization and materialization.
 * - Uses 1x DPR + pre-rendered radial glow sprites -> <0.3ms/frame (locked 120 FPS).
 * - Automatically cancels its rAF loop the millisecond particles settle -> 0% idle CPU.
 */
export const ContentDustBurst = forwardRef<ContentDustBurstHandle>(
  function ContentDustBurst(_props, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<DustParticle[]>([]);
    const rafRef = useRef<number>(0);
    const spritesRef = useRef<HTMLCanvasElement[] | null>(null);

    const ensureLoop = () => {
      if (rafRef.current) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) return;

      if (!spritesRef.current) {
        spritesRef.current = [
          makeDustSprite(209, 132, 82), // tungsten copper
          makeDustSprite(232, 168, 124), // warm tungsten
          makeDustSprite(245, 239, 231), // bone highlight
        ];
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const tick = (now: number) => {
        const list = particlesRef.current;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (list.length === 0) {
          rafRef.current = 0;
          return;
        }

        const sprites = spritesRef.current!;
        ctx.globalCompositeOperation = "lighter";

        let writeIdx = 0;
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          const rawT = (now - p.born) / p.life;
          if (rawT >= 1) continue;
          if (rawT < 0) {
            list[writeIdx++] = p;
            continue;
          }

          // Smooth cubic easing: dissolve accelerates outward, materialize decelerates into text
          const t =
            p.mode === "dissolve"
              ? 1 - Math.pow(1 - rawT, 2.2)
              : 1 - Math.pow(1 - rawT, 3.0);

          const inv = 1 - t;
          // Quadratic Bezier curl path from start -> control -> target
          const x = inv * inv * p.sx + 2 * inv * t * p.cx + t * t * p.tx;
          const y = inv * inv * p.sy + 2 * inv * t * p.cy + t * t * p.ty;

          const alpha =
            p.mode === "dissolve"
              ? Math.sin(Math.min(1, rawT * 4) * Math.PI * 0.5) * Math.pow(1 - rawT, 1.35) * 0.92
              : Math.sin(Math.min(1, rawT * 3.2) * Math.PI * 0.5) * Math.pow(1 - rawT, 0.95) * 0.9;

          if (alpha > 0.02) {
            const drawSize =
              p.mode === "dissolve"
                ? p.size * (0.85 + t * 0.45)
                : p.size * (1.25 - t * 0.48);
            ctx.globalAlpha = alpha;
            ctx.drawImage(
              sprites[p.spriteIdx],
              x - drawSize * 0.5,
              y - drawSize * 0.5,
              drawSize,
              drawSize
            );
          }

          list[writeIdx++] = p;
        }

        list.length = writeIdx;
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";

        if (list.length > 0) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          rafRef.current = 0;
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    };

    useImperativeHandle(ref, () => ({
      dissolveElements(elements, dir) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const now = performance.now();
        const perEl = Math.max(24, Math.min(56, Math.floor(240 / Math.max(1, elements.length))));
        const list = particlesRef.current;

        for (let eIdx = 0; eIdx < elements.length; eIdx++) {
          const rect = elements[eIdx].getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;

          for (let i = 0; i < perEl; i++) {
            const sx = rect.left + Math.random() * rect.width;
            const sy = rect.top + Math.random() * rect.height;
            const driftX = (Math.random() - 0.5) * 96;
            const driftY = dir * -(36 + Math.random() * 88) + (Math.random() - 0.5) * 28;
            const tx = sx + driftX;
            const ty = sy + driftY;
            const cx = (sx + tx) * 0.5 + (Math.random() - 0.5) * 44;
            const cy = (sy + ty) * 0.5 + (Math.random() - 0.5) * 24;
            const r = Math.random();

            list.push({
              mode: "dissolve",
              sx,
              sy,
              tx,
              ty,
              cx,
              cy,
              born: now + eIdx * 16 + Math.random() * 35,
              life: 380 + Math.random() * 210,
              size: 3.6 + Math.random() * 4.4,
              spriteIdx: r > 0.7 ? 2 : r > 0.35 ? 1 : 0,
            });
          }
        }
        ensureLoop();
      },

      materializeElements(elements, dir) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const now = performance.now();
        const perEl = Math.max(28, Math.min(62, Math.floor(260 / Math.max(1, elements.length))));
        const list = particlesRef.current;

        for (let eIdx = 0; eIdx < elements.length; eIdx++) {
          const rect = elements[eIdx].getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) continue;

          for (let i = 0; i < perEl; i++) {
            const tx = rect.left + Math.random() * rect.width;
            const ty = rect.top + Math.random() * rect.height;
            const spreadX = (Math.random() - 0.5) * 110;
            const spreadY = dir * (44 + Math.random() * 86) + (Math.random() - 0.5) * 32;
            const sx = tx + spreadX;
            const sy = ty + spreadY;
            const cx = (sx + tx) * 0.5 + (Math.random() - 0.5) * 48;
            const cy = (sy + ty) * 0.5 - dir * 16;
            const r = Math.random();

            list.push({
              mode: "materialize",
              sx,
              sy,
              tx,
              ty,
              cx,
              cy,
              born: now + eIdx * 24 + Math.random() * 30,
              life: 420 + Math.random() * 180,
              size: 3.8 + Math.random() * 4.6,
              spriteIdx: r > 0.68 ? 2 : r > 0.32 ? 1 : 0,
            });
          }
        }
        ensureLoop();
      },
    }));

    useEffect(() => {
      const onResize = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      };
      window.addEventListener("resize", onResize);
      return () => {
        window.removeEventListener("resize", onResize);
        if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[72] h-full w-full"
      />
    );
  }
);
