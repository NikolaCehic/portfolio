"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight, Calendar, X } from "lucide-react";
import type { ProjectItem } from "@/data/profile";
import { ProjectArchitectureDiagram } from "@/components/ProjectArchitectureDiagram";
import { ProjectVisualPreview } from "@/components/ProjectVisualPreview";
import { trackCtaClick } from "@/lib/analytics";

interface CaseStudyDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
  onBookWithContext: (project: ProjectItem) => void;
}

export function CaseStudyDrawer({
  project,
  onClose,
  onBookWithContext,
}: CaseStudyDrawerProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!project) return;
    panelRef.current?.focus({ preventScroll: true });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduced) {
        if (backdropRef.current) gsap.set(backdropRef.current, { opacity: 1 });
        if (panelRef.current) gsap.set(panelRef.current, { xPercent: 0, opacity: 1, scale: 1 });
        return;
      }
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.24, ease: "power2.out" }
        );
      }
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { xPercent: 18, opacity: 0, scale: 0.99 },
          {
            xPercent: 0,
            opacity: 1,
            scale: 1,
            duration: 0.38,
            ease: "power4.out",
            clearProps: "transform",
          }
        );
      }
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      ctx.revert();
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      ref={backdropRef}
      data-lenis-prevent
      className="fixed inset-0 z-[110] flex justify-end bg-black/74"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} architecture case study`}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        data-lenis-prevent
        data-overlay-scroll="true"
        onClick={(e) => e.stopPropagation()}
        className="stage-scroll relative flex h-full w-full max-w-2xl origin-right flex-col overflow-y-auto overscroll-contain border-l border-[#d18452]/28 bg-[#0e0c0a] shadow-[-24px_0_80px_rgba(0,0,0,0.85)] focus:outline-none"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#d18452]/18 bg-[#0e0c0a]/98 px-6 py-5 sm:px-9 sm:py-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
              {project.category} · {project.period}
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold uppercase tracking-[-0.025em] text-[#f3efe9] sm:text-3xl">
              {project.name}
            </h2>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-[#948a80]">
              {project.status}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d18452]/28 text-[#d4c8ba] transition-colors hover:border-[#e8a87c] hover:text-white focus:outline-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 px-6 py-6 pb-10 sm:px-9">
          <p className="text-base font-medium leading-[1.6] text-[#ebe3d9]">
            {project.tagline}
          </p>

          {/* Real Product UI Preview / Artifact Gallery */}
          <ProjectVisualPreview project={project} />

          {/* Visual Architecture Schematic */}
          <ProjectArchitectureDiagram nodes={project.caseStudy.flowNodes} />

          {/* Problem */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#e8a87c]">
              01 · The Problem
            </h3>
            <p className="mt-2 text-sm leading-[1.7] text-[#b0a69b]">
              {project.caseStudy.problem}
            </p>
          </div>

          {/* Hard Invariants & Architectural Trade-offs (replaces duplicate decisions list) */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#e8a87c]">
              02 · Hard Invariants &amp; Trade-offs
            </h3>
            <div className="mt-3 space-y-3">
              {project.caseStudy.invariants.map((item) => (
                <div
                  key={item.invariant}
                  className="rounded-xl border border-[#d18452]/18 bg-[#13100e] p-4"
                >
                  <p className="text-sm font-medium leading-[1.6] text-[#f3efe9]">
                    {item.invariant}
                  </p>
                  <div className="mt-2.5 grid grid-cols-1 gap-2 border-t border-[#d18452]/12 pt-2.5 text-xs leading-[1.6] sm:grid-cols-2">
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#d18452]">
                        Failure Mode Prevented
                      </span>
                      <span className="text-[#bfb5a9]">{item.failureModeAvoided}</span>
                    </div>
                    <div>
                      <span className="block font-mono text-[9px] uppercase tracking-[0.14em] text-[#948a80]">
                        Trade-off Accepted
                      </span>
                      <span className="text-[#a59b90]">{item.tradeoff}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Measured Outcomes */}
          <div className="rounded-xl border border-[#d18452]/24 bg-[#14110e] p-5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
              03 · Production Outcome
            </h3>
            <ul className="mt-3 space-y-2">
              {project.impact.map((point) => (
                <li
                  key={point}
                  className="font-mono text-xs leading-[1.6] text-[#dfd5c9]"
                >
                  — {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Stack */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#9b9186]">
              Production Stack
            </h3>
            <p className="mt-2 font-mono text-xs leading-[1.85] text-[#d19a74]">
              {project.stack.join("   ·   ")}
            </p>
          </div>

          {/* Conversion Footer inside Drawer */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#d18452]/20 pt-6">
            <div>
              <p className="text-sm font-medium text-[#f3efe9]">
                Walk through this architecture live
              </p>
              <p className="mt-0.5 text-xs text-[#8d8378]">
                15-min technical conversation on trade-offs, system boundaries, or a Senior engineering role.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/case-studies/${project.id}`}
                onClick={() => trackCtaClick("case_study_drawer", `permalink_${project.id}`)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d18452]/25 px-3 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#c5bbb0] transition-colors hover:border-[#e8a87c] hover:text-white"
              >
                <span>Shareable Page</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
              </Link>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackCtaClick("case_study_drawer", `live_${project.id}`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#d18452]/35 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#e8a87c] transition-colors hover:border-[#f3efe9] hover:text-white"
                >
                  <span>Live App</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  trackCtaClick("case_study_drawer", `book_from_${project.id}`);
                  onBookWithContext(project);
                }}
                className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-[#d18452] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09] hover:bg-[#e8a87c]"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Discuss Architecture</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
