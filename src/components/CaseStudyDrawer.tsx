"use client";

import { useEffect } from "react";
import Link from "next/link";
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
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex justify-end bg-black/72"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} architecture case study`}
      onClick={onClose}
    >
      <div
        data-overlay-scroll="true"
        onClick={(e) => e.stopPropagation()}
        className="stage-scroll relative flex h-full w-full max-w-2xl flex-col border-l border-[#d18452]/28 bg-[#0e0c0a] px-6 py-7 shadow-[-24px_0_80px_rgba(0,0,0,0.85)] sm:px-9 sm:py-9"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#d18452]/18 pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
              {project.category} · {project.period}
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold uppercase tracking-[-0.025em] text-[#f3efe9] sm:text-4xl">
              {project.name}
            </h2>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-[#8d8378]">
              {project.status}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d18452]/28 text-[#d4c8ba] transition-colors hover:border-[#e8a87c] hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 space-y-6 pb-8">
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

          {/* Architecture Decisions */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#e8a87c]">
              02 · Key Architecture Decisions
            </h3>
            <ul className="mt-3 space-y-3">
              {project.caseStudy.decisions.map((decision) => (
                <li
                  key={decision}
                  className="flex items-start gap-3 text-sm leading-[1.68] text-[#cfc5ba]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d18452]"
                  />
                  <span>{decision}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Measured Outcomes */}
          <div className="rounded-xl border border-[#d18452]/24 bg-[#14110e] p-5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
              03 · Production Outcome
            </h3>
            <p className="mt-2 text-sm font-medium leading-[1.65] text-[#f3efe9]">
              {project.caseStudy.outcomeHighlight}
            </p>
            <ul className="mt-3 space-y-2 border-t border-[#d18452]/14 pt-3">
              {project.impact.map((point) => (
                <li
                  key={point}
                  className="font-mono text-xs leading-[1.6] text-[#bfb5a9]"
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
                Hiring for this stack or building a similar system?
              </p>
              <p className="mt-0.5 text-xs text-[#8d8378]">
                Book a 15-min technical intro directly with Nikola.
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
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#d18452] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Discuss System</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
