import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { COMPANY_BRIEFS, getCompanyBriefBySlug } from "@/data/briefs";
import { getWritingPostBySlug } from "@/data/writing";
import { BrandLogo } from "@/components/BrandLogo";
import {
  CaseStudyConversionCtas,
  CaseStudyHeaderActions,
} from "@/components/CaseStudyActions";

export function generateStaticParams() {
  return COMPANY_BRIEFS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brief = getCompanyBriefBySlug(slug);
  if (!brief) return {};

  return {
    title: `${brief.company} Engineering Brief | ${PROFILE.name}`,
    description: brief.headline,
    robots: {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    },
  };
}

export default async function CompanyBriefPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brief = getCompanyBriefBySlug(slug);
  if (!brief) notFound();

  const readingPosts = brief.recommendedReadingSlugs
    .map((s) => getWritingPostBySlug(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const mailtoSubject = encodeURIComponent(
    `${brief.role} at ${brief.company} - Nikola Cehic`
  );
  const mailtoBody = encodeURIComponent(
    `Hi Nikola,\n\nSaw your technical brief for ${brief.company} (${brief.role}) and would like to schedule a quick intro.\n`
  );

  return (
    <div className="min-h-screen bg-[#0b0a09] text-[#f3efe9]">
      <header className="sticky top-0 z-50 border-b border-[#d18452]/16 bg-[#0b0a09]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#f3efe9] transition-colors hover:text-[#e8a87c]"
          >
            <BrandLogo className="h-[22px] w-[22px] shrink-0" />
            <span>{PROFILE.name}</span>
          </Link>
          <CaseStudyHeaderActions projectId={`brief_${brief.slug}`} />
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-6 py-12 sm:px-8 sm:py-16">
        <article className="space-y-10">
          <header className="border-b border-[#d18452]/18 pb-8">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#d18452]">
              <span>Engineering Brief For {brief.company}</span>
              <span className="text-[#6d645b]" aria-hidden="true">/</span>
              <span className="text-[#9b9186]">{brief.role}</span>
            </div>

            <h1 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.025em] text-[#f3efe9] sm:text-5xl">
              {brief.headline}
            </h1>

            <p className="mt-4 max-w-[66ch] text-base leading-[1.7] text-[#d6cdc2]">
              {brief.companyEvent}
            </p>
            <p className="mt-2 font-mono text-xs text-[#9b9186]">
              {brief.recipientContext}
            </p>
          </header>

          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c]">
              01 · Direct Problem-to-Proof Mapping
            </h2>
            <div className="space-y-4">
              {brief.alignments.map((item, idx) => (
                <div
                  key={item.problem}
                  className="rounded-2xl border border-[#d18452]/22 bg-[#13100e] p-6"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#9b9186]">
                    Challenge 0{idx + 1} · {item.problem}
                  </p>
                  <h3 className="font-display mt-2 flex items-center gap-2 text-xl font-bold text-[#f3efe9]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d18452]" aria-hidden="true" />
                    <span>{item.proofTitle}</span>
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.72] text-[#cfc5b9] sm:text-base">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {readingPosts.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c]">
                02 · Relevant Deep-Dive Architecture Notes
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {readingPosts.map((post) => (
                  <Link
                    key={post.slug}
                    href={`/writing/${post.slug}`}
                    className="group rounded-xl border border-[#d18452]/20 bg-[#120f0d] p-5 transition-colors hover:border-[#e8a87c]/50"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d18452]">
                      {post.projectTag} · {post.readingMinutes} min read
                    </p>
                    <p className="font-display mt-2 flex items-start justify-between gap-2 text-lg font-bold text-[#f3efe9] group-hover:text-[#e8a87c]">
                      <span>{post.title}</span>
                      <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#d18452]" aria-hidden="true" />
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-[1.6] text-[#9b9186]">
                      {post.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {brief.liveProofLinks.length > 0 && (
            <section className="space-y-3 border-t border-[#d18452]/16 pt-6">
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#9b9186]">
                03 · Live Production &amp; Code Links
              </h2>
              <div className="flex flex-wrap gap-3">
                {brief.liveProofLinks.map((lnk) => (
                  <a
                    key={lnk.url}
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#d18452]/30 bg-[#15110e] px-4 py-2 font-mono text-xs text-[#e8a87c] hover:border-[#e8a87c] hover:text-white"
                  >
                    <span>{lnk.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d18452]/20 px-4 py-2 font-mono text-xs text-[#c5bbb0] hover:border-[#d18452]/50 hover:text-white"
                >
                  <span>Full Interactive Portfolio</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-[#d18452]/35 bg-[#15110e] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#f3efe9] sm:text-3xl">
              Want to talk through {brief.role} at {brief.company}?
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm leading-[1.68] text-[#c5bbb0]">
              {brief.availabilityNote}
            </p>
            <CaseStudyConversionCtas
              projectId={`brief_${brief.slug}`}
              mailtoHref={`mailto:${PROFILE.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
            />
          </section>
        </article>
      </main>
    </div>
  );
}
