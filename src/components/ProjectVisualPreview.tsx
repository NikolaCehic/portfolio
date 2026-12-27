"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Expand,
  Fingerprint,
  Layers,
  Pause,
  Play,
  ShieldCheck,
  X,
} from "lucide-react";
import type { ProjectItem, ProjectVisual } from "@/data/profile";

interface ProjectVisualPreviewProps {
  project: ProjectItem;
  compact?: boolean;
  onLightboxChange?: (open: boolean) => void;
}

/**
 * Bespoke dark-carbon UI proof artifacts for NDA / archived production systems
 * (SEDA Treasury, Enterprise DAO, VeriFLY) so every project has crisp visual proof.
 */
function ProductionArtifactFrame({
  type,
  compact,
}: {
  type: "treasury" | "dao" | "verifly";
  compact: boolean;
}) {
  if (type === "treasury") {
    return (
      <div className={`rounded-2xl border border-[#d18452]/24 bg-[#110e0c] ${compact ? "flex min-h-[228px] flex-col justify-between p-4" : "p-5"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d18452]/16 pb-2.5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#e8a87c]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#d18452]" aria-hidden="true" />
            <span>SEDA Treasury · Cosmos Group Multisig</span>
          </div>
          <span className="rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 font-mono text-[9px] uppercase text-emerald-300">
            3 / 5 Signed
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-2.5">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">Treasury TVL</div>
            <div className="font-display mt-0.5 text-lg font-bold tabular-nums text-[#f3efe9]">$30M+</div>
          </div>
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-2.5">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">Encoding</div>
            <div className="font-mono mt-1 text-[11px] text-[#e8a87c]">Protobuf / Amino</div>
          </div>
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-2.5">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">Orgs Governed</div>
            <div className="font-mono mt-1 text-[11px] text-[#f3efe9]">Founder · Sec · Inv</div>
          </div>
        </div>
        <div className="mt-2.5 rounded-lg border border-[#d18452]/14 bg-[#0b0a09] px-3 py-2 font-mono text-[10px] text-[#b8aea2]">
          <span className="text-[#d18452]">MsgExec</span> · /cosmos.group.v1.MsgSubmitProposal → Keplr Signer Verified
        </div>
      </div>
    );
  }

  if (type === "dao") {
    return (
      <div className={`rounded-2xl border border-[#d18452]/24 bg-[#110e0c] ${compact ? "flex min-h-[228px] flex-col justify-between p-4" : "p-5"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d18452]/16 pb-2.5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#e8a87c]">
            <Layers className="h-3.5 w-3.5 shrink-0 text-[#d18452]" aria-hidden="true" />
            <span>Enterprise DAOv2 &amp; Hub · Live Stream</span>
          </div>
          <span className="font-mono text-[9px] uppercase text-[#9b9186]">
            Apache Pulsar · CosmWasm
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-2.5">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">Live DAOs</div>
            <div className="font-display mt-0.5 text-lg font-bold tabular-nums text-[#f3efe9]">300+</div>
          </div>
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-2.5">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">Peak TVL</div>
            <div className="font-display mt-0.5 text-lg font-bold tabular-nums text-[#e8a87c]">$10M+</div>
          </div>
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-2.5">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">Streaming</div>
            <div className="font-mono mt-1 text-[11px] text-[#f3efe9]">NestJS + Pulsar</div>
          </div>
        </div>
        <div className="mt-2.5 flex items-center rounded-lg border border-[#d18452]/14 bg-[#0b0a09] px-3 py-2 font-mono text-[10px] text-[#b8aea2]">
          <span>cross-chain.treasury.exec · 1-click staking</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border border-[#d18452]/24 bg-[#110e0c] ${compact ? "flex min-h-[228px] flex-col p-4" : "p-5"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d18452]/16 pb-2.5">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#e8a87c]">
          <Fingerprint className="h-3.5 w-3.5 shrink-0 text-[#d18452]" aria-hidden="true" />
          <span>VeriFLY · Embedded Mobile WebView Bridge</span>
        </div>
        <span className="font-mono text-[9px] uppercase text-[#9b9186]">
          iOS · Android · Tier-1 Compliance
        </span>
      </div>
      <div className={compact ? "flex flex-1 items-center py-3" : "mt-4"}>
        <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-3">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">Host SDK</div>
            <div className="font-mono mt-1 text-[11px] text-[#f3efe9]">Biometric Capture</div>
          </div>
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-3">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">JS Bridge</div>
            <div className="font-mono mt-1 text-[11px] text-[#e8a87c]">Encrypted Token</div>
          </div>
          <div className="rounded-lg border border-[#d18452]/18 bg-[#171310] p-3">
            <div className="font-mono text-[9px] uppercase text-[#8d8378]">React WebView</div>
            <div className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-emerald-300">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              <span>Pass Verified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProjectVisualPreview({
  project,
  compact = false,
  onLightboxChange,
}: ProjectVisualPreviewProps) {
  const visuals: ProjectVisual[] = project.visuals ?? [];
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [playing, setPlaying] = useState(visuals.length > 1);
  const [pausedByHover, setPausedByHover] = useState(false);

  const safeIdx = activeIdx < visuals.length ? activeIdx : 0;

  useEffect(() => {
    onLightboxChange?.(lightboxOpen);
  }, [lightboxOpen, onLightboxChange]);

  // Smooth interactive walkthrough auto-advance for multi-frame product reels
  const STEP_DURATION_MS = 4200;
  useEffect(() => {
    if (visuals.length <= 1 || !playing || pausedByHover || lightboxOpen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % visuals.length);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [visuals.length, playing, pausedByHover, lightboxOpen]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Capture-phase stop prevents CaseStudyDrawer beneath from closing simultaneously
        e.preventDefault();
        e.stopPropagation();
        setLightboxOpen(false);
      }
      if (e.key === "ArrowRight" && visuals.length > 1) {
        setActiveIdx((i) => (i + 1) % visuals.length);
      }
      if (e.key === "ArrowLeft" && visuals.length > 1) {
        setActiveIdx((i) => (i - 1 + visuals.length) % visuals.length);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [lightboxOpen, visuals.length]);

  if (visuals.length === 0) {
    if (project.artifactType) {
      return <ProductionArtifactFrame type={project.artifactType} compact={compact} />;
    }
    return null;
  }

  const current = visuals[safeIdx] ?? visuals[0];

  return (
    <>
      <div
        onMouseEnter={() => setPausedByHover(true)}
        onMouseLeave={() => setPausedByHover(false)}
        className="rounded-2xl border border-[#d18452]/25 bg-[#12100e] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
      >
        {/* Minimal Dark Brushed-Carbon Browser Chrome + Walkthrough Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#d18452]/55" aria-hidden="true" />
            <span className="h-2 w-2 rounded-full bg-[#9b9186]/30" aria-hidden="true" />
            <span className="h-2 w-2 rounded-full bg-[#9b9186]/20" aria-hidden="true" />
            <span className="ml-2 font-mono text-[10px] tracking-[0.06em] text-[#e8a87c]">
              {visuals.length > 1 ? `Walkthrough · ${current.routeLabel}` : current.routeLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {visuals.length > 1 && (
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause walkthrough reel" : "Play walkthrough reel"}
                className="inline-flex items-center gap-1 rounded-md border border-[#d18452]/30 bg-[#0b0a09] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#f3efe9] transition-colors hover:border-[#e8a87c]"
              >
                {playing ? (
                  <Pause className="h-2.5 w-2.5 text-[#d18452]" aria-hidden="true" />
                ) : (
                  <Play className="h-2.5 w-2.5 text-[#d18452]" aria-hidden="true" />
                )}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Expand ${project.name} screenshot`}
              className="inline-flex items-center gap-1 rounded-md border border-[#d18452]/25 bg-[#0b0a09] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white"
            >
              <Expand className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Expand</span>
            </button>
          </div>
        </div>

        {/* Video-style Playback Progress Bar across all walkthrough chapters */}
        {visuals.length > 1 && (
          <div className="mb-1.5 grid gap-1 px-1" style={{ gridTemplateColumns: `repeat(${visuals.length}, minmax(0, 1fr))` }}>
            {visuals.map((v, idx) => {
              const isPast = idx < safeIdx;
              const isCurrent = idx === safeIdx;
              return (
                <button
                  key={`bar-${v.src}`}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    setPlaying(false);
                  }}
                  aria-label={`Jump to ${v.routeLabel}`}
                  className="h-1 overflow-hidden rounded-full bg-[#d18452]/20"
                >
                  <span
                    key={isCurrent ? `fill-${safeIdx}-${playing && !pausedByHover}` : `static-${idx}`}
                    className={`block h-full rounded-full bg-[#e8a87c] ${
                      isPast ? "w-full" : isCurrent ? (playing && !pausedByHover && !lightboxOpen ? "walkthrough-progress-fill" : "w-full") : "w-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Fixed Aspect / Responsive Height Container (0 CLS) */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className={`group relative block w-full overflow-hidden rounded-xl bg-[#0b0a09] text-left ${
            compact ? "h-[192px]" : "aspect-[16/10]"
          }`}
        >
          <Image
            key={current.src}
            src={current.src}
            alt={current.alt}
            fill
            priority={safeIdx === 0}
            sizes={compact ? "(max-width: 1024px) 100vw, 620px" : "(max-width: 1024px) 100vw, 720px"}
            className={`object-cover object-top transition-[transform,filter,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02] ${
              playing && !pausedByHover && !lightboxOpen && visuals.length > 1 ? "walkthrough-ken-burns" : ""
            } ${
              current.lightUi
                ? "brightness-[0.97] contrast-[1.01] group-hover:brightness-100"
                : ""
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0b0a09]/72 via-[#0b0a09]/20 to-transparent"
          />
          {visuals.length > 1 && (
            <span className="pointer-events-none absolute left-3 bottom-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#d18452]/45 bg-[#0b0a09]/92 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#f3efe9]">
              <span className={`h-1.5 w-1.5 rounded-full ${playing && !pausedByHover ? "bg-emerald-400 animate-pulse" : "bg-[#d18452]"}`} />
              <span>{safeIdx + 1} / {visuals.length} · {current.routeLabel}</span>
            </span>
          )}
          <span className="pointer-events-none absolute right-3 bottom-2.5 rounded-full border border-[#d18452]/40 bg-[#0b0a09]/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#e8d9c8] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            Inspect full resolution ↗
          </span>
        </button>

        {/* Interactive Chapter Scrub Rail for Multi-Scene Walkthroughs */}
        {visuals.length > 1 && !compact && (
          <div className="mt-2 grid grid-cols-3 gap-1 px-1 sm:grid-cols-6">
            {visuals.map((v, idx) => {
              const isActive = idx === safeIdx;
              return (
                <button
                  key={v.src}
                  type="button"
                  onClick={() => {
                    setActiveIdx(idx);
                    setPlaying(false);
                  }}
                  className={`rounded-md border px-2 py-1 text-left font-mono text-[9.5px] uppercase tracking-[0.06em] transition-colors ${
                    isActive
                      ? "border-[#e8a87c] bg-[#d18452]/20 text-[#f3efe9]"
                      : "border-[#d18452]/14 bg-[#0b0a09]/70 text-[#8d8378] hover:border-[#d18452]/40 hover:text-[#dfd5c9]"
                  }`}
                >
                  {v.routeLabel}
                </button>
              );
            })}
          </div>
        )}

        {!compact && (
          <p className="mt-2 px-2 pb-1 font-mono text-[11px] leading-relaxed text-[#b8aea2]">
            {current.caption}
          </p>
        )}
      </div>

      {/* GPU-Safe Solid-Scrim Lightbox portaled to document.body (escapes contain: layout paint & GSAP transforms) */}
      {lightboxOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            data-overlay-scroll="true"
            role="dialog"
            aria-modal="true"
            aria-label={`${project.name} screenshot preview`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#0b0a09]/96 p-4 sm:p-10"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-6xl flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c]">
                  {project.name} · {current.routeLabel}
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close fullscreen preview"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#d18452]/40 bg-[#141210] text-[#f3efe9] transition-colors hover:border-[#f3efe9]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative aspect-[16/10] max-h-[76vh] w-full overflow-hidden rounded-2xl border border-[#d18452]/30 bg-[#12100e] shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="92vw"
                  className="object-contain"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-xs leading-relaxed text-[#cfc5ba]">
                  {current.caption}
                </p>
                {visuals.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((i) => (i - 1 + visuals.length) % visuals.length)
                      }
                      aria-label="Previous screenshot"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] hover:border-[#f3efe9] hover:text-white"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="font-mono text-xs tabular-nums text-[#9b9186]">
                      {activeIdx + 1} / {visuals.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveIdx((i) => (i + 1) % visuals.length)}
                      aria-label="Next screenshot"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d18452]/35 text-[#e8a87c] hover:border-[#f3efe9] hover:text-white"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
