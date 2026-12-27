"use client";

import Link from "next/link";
import { ArrowDownToLine, ArrowUpRight, Calendar, Mail } from "lucide-react";
import { PROFILE } from "@/data/profile";
import {
  trackCtaClick,
  trackCvDownload,
  trackOutboundClick,
} from "@/lib/analytics";

export function CaseStudyHeaderActions({ projectId }: { projectId: string }) {
  return (
    <div className="flex items-center gap-4">
      <a
        href={PROFILE.cvPath}
        download="Nikola_Cehic_CV.pdf"
        onClick={() => trackCvDownload(`case_study_header_${projectId}`)}
        className="hidden items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-[#e8d9c8] hover:text-white sm:inline-flex"
      >
        <span>Resume PDF</span>
        <ArrowDownToLine className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
      </a>
      <Link
        href="/#contact?tab=booking"
        onClick={() => trackCtaClick(`case_study_header_${projectId}`, "book_intro")}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#e8a87c]/60 bg-[#d18452] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
      >
        <Calendar className="h-3 w-3" aria-hidden="true" />
        <span>Book 15-Min Intro</span>
      </Link>
    </div>
  );
}

export function CaseStudyLiveLink({
  projectId,
  liveUrl,
}: {
  projectId: string;
  liveUrl: string;
}) {
  return (
    <div className="mt-5">
      <a
        href={liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackOutboundClick(`live_${projectId}`, "case_study_header")}
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c] underline decoration-[#d18452]/70 underline-offset-4 hover:text-white"
      >
        <span>Visit Live Production App ({liveUrl.replace("https://", "")})</span>
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}

export function CaseStudyConversionCtas({
  projectId,
  mailtoHref,
}: {
  projectId: string;
  mailtoHref: string;
}) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3.5">
      <Link
        href="/#contact?tab=booking"
        onClick={() => trackCtaClick(`case_study_footer_${projectId}`, "book_intro")}
        className="inline-flex items-center gap-2 rounded-full bg-[#d18452] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
      >
        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Propose 15-Min Intro</span>
      </Link>
      <a
        href={mailtoHref}
        onClick={() => trackOutboundClick("email", `case_study_footer_${projectId}`)}
        className="inline-flex items-center gap-2 rounded-full border border-[#d18452]/40 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-[#f3efe9] transition-colors hover:border-[#e8a87c] hover:text-[#e8a87c]"
      >
        <Mail className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
        <span>Email Nikola</span>
      </a>
      <a
        href={PROFILE.cvPath}
        download="Nikola_Cehic_CV.pdf"
        onClick={() => trackCvDownload(`case_study_footer_${projectId}`)}
        className="inline-flex items-center gap-2 px-2 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#c5bbb0] hover:text-white"
      >
        <ArrowDownToLine className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
        <span>Download CV</span>
      </a>
    </div>
  );
}
