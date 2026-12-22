"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  Printer,
  X,
} from "lucide-react";
import { PROFILE, type ProjectItem } from "@/data/profile";
import { buildRecruiterForwardSummary } from "@/lib/calendar";
import {
  trackCaseStudyOpen,
  trackCtaClick,
  trackCvDownload,
  trackEmailCopy,
  trackOutboundClick,
} from "@/lib/analytics";

interface TechnicalBriefModalProps {
  open: boolean;
  onClose: () => void;
  onBookCall: () => void;
  onInspectProject: (project: ProjectItem) => void;
}

/**
 * Architectural 1-page hiring & technical monograph matching the portfolio's
 * carbon, bone, and tungsten-copper editorial grid (zero backdrop blur, print-ready).
 */
export function TechnicalBriefModal({
  open,
  onClose,
  onBookCall,
  onInspectProject,
}: TechnicalBriefModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!open) return;
    sheetRef.current?.focus({ preventScroll: true });

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const ctx = gsap.context(() => {
      if (reduced) {
        if (backdropRef.current) gsap.set(backdropRef.current, { opacity: 1 });
        if (sheetRef.current) {
          gsap.set(sheetRef.current, { opacity: 1, y: 0, scale: 1 });
        }
        return;
      }
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.22, ease: "power2.out" }
        );
      }
      if (sheetRef.current) {
        gsap.fromTo(
          sheetRef.current,
          { opacity: 0, y: 14, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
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
      document.body.classList.remove("printing-brief");
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyBrief = async () => {
    trackCtaClick("technical_brief", "copy_ats_summary");
    try {
      await navigator.clipboard.writeText(buildRecruiterForwardSummary());
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2400);
    } catch {
      // Clipboard blocked in restricted browser contexts.
    }
  };

  const handleCopyEmail = async () => {
    trackEmailCopy("technical_brief");
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handlePrintBrief = () => {
    document.body.classList.add("printing-brief");
    const cleanup = () => {
      document.body.classList.remove("printing-brief");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    window.setTimeout(cleanup, 1500);
  };

  return (
    <div
      ref={backdropRef}
      data-lenis-prevent
      data-overlay-scroll="true"
      role="dialog"
      aria-modal="true"
      aria-label="Nikola Ćehić — Technical & Hiring Brief"
      onClick={onClose}
      className="print-brief-overlay fixed inset-0 z-[130] flex items-center justify-center bg-[#0b0a09]/92 p-4 sm:p-8 lg:p-10"
    >
      <div
        ref={sheetRef}
        tabIndex={-1}
        data-lenis-prevent
        data-overlay-scroll="true"
        onClick={(e) => e.stopPropagation()}
        className="print-brief-sheet relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#d18452]/22 bg-[#0c0b09] shadow-[0_40px_120px_rgba(0,0,0,0.92)] focus:outline-none"
      >
        {/* Subtle brushed copper top edge accent */}
        <div
          aria-hidden="true"
          className="print-hide h-px w-full bg-gradient-to-r from-transparent via-[#e8a87c]/60 to-transparent"
        />

        {/* Editorial Monograph Header */}
        <div className="sticky top-0 z-10 border-b border-[#d18452]/16 bg-[#0c0b09]/98 px-6 pt-6 pb-5 sm:px-10 sm:pt-7 sm:pb-6">
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d18452]">
                Executive Brief
              </p>
              <h2 className="font-display mt-1.5 text-2xl font-extrabold uppercase leading-tight tracking-[-0.025em] text-[#f3efe9] sm:text-3xl">
                {PROFILE.name}
              </h2>
              <p className="mt-1 text-sm text-[#9b9186]">
                {PROFILE.role} · {PROFILE.subRole}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close technical brief"
              className="print-hide inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d18452]/24 text-[#bfb5a9] transition-colors hover:border-[#e8a87c] hover:text-white focus:outline-none"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Clean Action Bar: 1 Primary CTA + Quiet Editorial Utilities */}
          <div className="print-hide mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[#d18452]/12 pt-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
              <button
                type="button"
                onClick={() => {
                  trackCtaClick("technical_brief", "book_call");
                  onClose();
                  onBookCall();
                }}
                className="btn-press inline-flex items-center gap-2 rounded-full border border-[#e8a87c]/60 bg-[#d18452] px-4 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b0a09] hover:bg-[#e8a87c]"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Book 15-Min Intro</span>
              </button>

              <button
                type="button"
                onClick={handleCopyBrief}
                className="action-link inline-flex items-center gap-1.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#e8d9c8] hover:text-white"
              >
                {copiedSummary ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>Copied Summary</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="h-3.5 w-3.5 text-[#d18452]"
                      aria-hidden="true"
                    />
                    <span>Copy ATS Summary</span>
                  </>
                )}
              </button>

              <a
                href={PROFILE.cvPath}
                download="Nikola_Cehic_CV.pdf"
                onClick={() => trackCvDownload("technical_brief")}
                className="action-link inline-flex items-center gap-1.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#c5bbb0] hover:text-white"
              >
                <ArrowDownToLine
                  className="h-3.5 w-3.5 text-[#d18452]"
                  aria-hidden="true"
                />
                <span>Resume PDF</span>
              </a>
            </div>

            <button
              type="button"
              onClick={handlePrintBrief}
              className="action-link inline-flex items-center gap-1.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#948a80] hover:text-[#f3efe9]"
            >
              <Printer
                className="h-3.5 w-3.5 text-[#d18452]"
                aria-hidden="true"
              />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Spacious Native Scrollable Monograph Body */}
        <div
          data-lenis-prevent
          data-overlay-scroll="true"
          className="print-brief-body stage-scroll min-h-0 flex-1 space-y-10 overflow-y-auto overscroll-contain px-6 py-7 sm:px-10 sm:py-9"
        >
          {/* 3-Column Logistics Strip (Single-line values, zero awkward wrapping) */}
          <section
            aria-label="Hiring logistics"
            className="grid grid-cols-1 gap-6 border-b border-[#d18452]/16 pb-7 sm:grid-cols-3 sm:gap-8"
          >
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#8f857a]">
                Engagement
              </span>
              <span className="mt-1.5 block text-sm font-medium text-[#f3efe9]">
                Full-Time Remote or Focused B2B
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#8f857a]">
                Location &amp; Overlap
              </span>
              <span className="mt-1.5 block text-sm font-medium text-[#f3efe9]">
                Belgrade (CET) · EU, UK &amp; US-East
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.15em] text-[#8f857a]">
                Direct Email
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="mt-1.5 inline-flex items-center gap-2 text-left text-sm font-medium text-[#e8a87c] transition-colors hover:text-white"
              >
                <span>{copiedEmail ? "Copied to clipboard" : PROFILE.email}</span>
                {copiedEmail ? (
                  <Check
                    className="h-3.5 w-3.5 text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                )}
              </button>
            </div>
          </section>

          {/* Quantified Proof Bar (Matches Summary hairline divider grid) */}
          <section
            aria-label="Quantified production proof"
            className="grid grid-cols-2 gap-x-6 gap-y-6 border-b border-[#d18452]/16 pb-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#d18452]/14 lg:pb-0"
          >
            {PROFILE.metrics.map((metric) => (
              <div
                key={metric.label}
                className="flex flex-col lg:px-6 lg:pb-8 lg:first:pl-0 lg:last:pr-0"
              >
                <div
                  className="font-display tabular-nums text-3xl font-bold leading-none tracking-[-0.02em] text-[#f3efe9]"
                  style={{ fontVariantNumeric: "lining-nums tabular-nums" }}
                >
                  {metric.value}
                </div>
                <div className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#e8a87c]">
                  {metric.label}
                </div>
                <p className="mt-1.5 text-pretty text-xs leading-[1.55] text-[#948a80]">
                  {metric.detail}
                </p>
              </div>
            ))}
          </section>

          {/* Production Systems & Architecture Case Studies */}
          <section>
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
                Production Systems &amp; Case Studies
              </h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8f857a]">
                01 — 0{PROFILE.projects.length}
              </span>
            </div>

            <div className="mt-4 divide-y divide-[#d18452]/14 border-y border-[#d18452]/16">
              {PROFILE.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="editorial-row flex flex-col justify-between gap-4 px-3.5 py-4 sm:flex-row sm:items-center sm:px-4"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-display text-base font-bold uppercase tracking-[-0.01em] text-[#f3efe9]">
                        {proj.name}
                      </span>
                      <span className="tabular-nums font-mono text-[10.5px] text-[#948a80]">
                        {proj.period}
                      </span>
                      <span className="hidden font-mono text-[10.5px] text-[#8f857a] md:inline">
                        · {proj.stack.slice(0, 4).join(" · ")}
                      </span>
                    </div>
                    <p className="mt-1 max-w-[68ch] text-pretty text-sm leading-[1.6] text-[#aba196]">
                      {proj.caseStudy.outcomeHighlight}
                    </p>
                  </div>

                  <div className="print-hide flex shrink-0 items-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        trackCaseStudyOpen(proj.id, proj.name);
                        onClose();
                        onInspectProject(proj);
                      }}
                      className="action-link py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#e8a87c] hover:text-white"
                    >
                      Inspect
                    </button>
                    <span
                      aria-hidden="true"
                      className="h-3 w-px bg-[#d18452]/24"
                    />
                    <Link
                      href={`/case-studies/${proj.id}`}
                      onClick={() =>
                        trackCtaClick("technical_brief", `permalink_${proj.id}`)
                      }
                      className="action-link inline-flex items-center gap-1 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#c5bbb0] hover:text-white"
                    >
                      <span>Page</span>
                      <ArrowUpRight
                        className="h-3 w-3 text-[#d18452]"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Core Production Stack (Matches Website's 12-Col Editorial Technologies List) */}
          <section>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
              Core Production Stack
            </h3>
            <div className="mt-4 divide-y divide-[#d18452]/14 border-y border-[#d18452]/16">
              {PROFILE.technologies.map((group) => (
                <div
                  key={group.id}
                  className="editorial-row grid grid-cols-1 gap-2 px-3.5 py-4 sm:px-4 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <div className="font-display text-xs font-bold uppercase tracking-[0.04em] text-[#f3efe9] md:col-span-4">
                    {group.title}
                  </div>
                  <p className="font-mono text-xs leading-[1.8] text-[#cfc5ba] md:col-span-8">
                    {group.items.join("   ·   ")}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Chronological Engineering Timeline (6 Roles) */}
          <section>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#d18452]">
              Engineering Timeline · 8+ Years
            </h3>
            <div className="mt-4 divide-y divide-[#d18452]/14 border-y border-[#d18452]/16">
              {PROFILE.experience.map((role) => (
                <div
                  key={role.id}
                  className="editorial-row grid grid-cols-1 gap-3 px-3.5 py-5 sm:px-4 md:grid-cols-12 md:gap-8"
                >
                  <div className="md:col-span-4">
                    <div className="font-display text-base font-bold uppercase tracking-[-0.01em] text-[#f3efe9]">
                      {role.company}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[#d6cdc2]">
                      {role.role}
                    </div>
                    <div className="mt-1 font-mono text-[10.5px] tabular-nums text-[#8f857a]">
                      {role.period} · {role.location}
                    </div>
                  </div>
                  <div className="md:col-span-8">
                    <p className="max-w-[66ch] text-pretty text-sm leading-[1.64] text-[#b0a69b]">
                      {role.context}
                    </p>
                    <p className="mt-2 font-mono text-[11px] leading-[1.7] text-[#c78b63]">
                      {role.stack.join("  ·  ")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Footer Links */}
          <footer className="flex flex-wrap items-center justify-between gap-4 pt-1 font-mono text-xs text-[#948a80]">
            <div className="flex items-center gap-5">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOutboundClick("github", "technical_brief")}
                className="action-link inline-flex items-center gap-2 py-0.5 text-[#dfd5c9] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-3.5 w-3.5 text-[#d18452]"
                  aria-hidden="true"
                >
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3 text-[#d18452]" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOutboundClick("linkedin", "technical_brief")}
                className="action-link inline-flex items-center gap-2 py-0.5 text-[#dfd5c9] hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-3.5 w-3.5 text-[#d18452]"
                  aria-hidden="true"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3 w-3 text-[#d18452]" aria-hidden="true" />
              </a>
            </div>
            <span>{PROFILE.location}</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
