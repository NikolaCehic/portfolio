"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { clearHoverFocus, triggerHoverFocus } from "@/lib/particleBridge";

interface HeroPortraitProps {
  portraitSrc: string | null;
  name: string;
}

/**
 * Zero-WebGL-overhead frameless warm tungsten-lit founder avatar.
 * Sits cleanly centered in the Hero over the 26 copper wave contour strands
 * and 38,000 cursor-reactive GPU particles with subtle cursor parallax.
 */
export function HeroPortrait({ portraitSrc, name }: HeroPortraitProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.75, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.75, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      xTo(nx * -9);
      yTo(ny * -5);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={wrapperRef}
      className="relative mb-1 flex w-[220px] items-end justify-center select-none sm:mb-0 sm:w-[330px] lg:w-[440px] xl:w-[485px]"
      onPointerEnter={(e) => triggerHoverFocus(e.currentTarget, 0.9)}
      onPointerLeave={clearHoverFocus}
    >
      {/* Feathered carbon fade directly behind the avatar (softens backdrop text & contour waves behind portrait) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-16 -top-6 -bottom-8 -z-10 bg-[radial-gradient(ellipse_60%_64%_at_50%_46%,rgba(11,10,9,0.92)_0%,rgba(11,10,9,0.68)_42%,transparent_72%)]"
      />
      {/* Warm tungsten-copper atmospheric rim aura behind shoulders */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-10 bottom-10 -z-20 rounded-full bg-[radial-gradient(circle_at_54%_42%,rgba(209,132,82,0.22),transparent_60%)] blur-2xl"
      />

      {portraitSrc && (
        <Image
          src={portraitSrc}
          alt={`${name} — Senior Fullstack and Product Engineer`}
          width={1024}
          height={963}
          priority
          sizes="(max-width: 640px) 176px, (max-width: 1024px) 340px, 490px"
          className="h-auto w-full object-contain object-bottom"
          style={{
            WebkitMaskImage:
              "radial-gradient(ellipse 64% 70% at 50% 40%, #000 52%, rgba(0,0,0,0.45) 74%, transparent 94%), linear-gradient(to bottom, #000 0%, #000 62%, rgba(0,0,0,0.4) 82%, transparent 98%)",
            WebkitMaskComposite: "source-in",
            maskImage:
              "radial-gradient(ellipse 64% 70% at 50% 40%, #000 52%, rgba(0,0,0,0.45) 74%, transparent 94%), linear-gradient(to bottom, #000 0%, #000 62%, rgba(0,0,0,0.4) 82%, transparent 98%)",
            maskComposite: "intersect",
          }}
        />
      )}
    </div>
  );
}
