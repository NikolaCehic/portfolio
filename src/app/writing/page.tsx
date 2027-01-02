import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Rss } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { WRITING_POSTS } from "@/data/writing";
import { BrandLogo } from "@/components/BrandLogo";
import { CaseStudyHeaderActions } from "@/components/CaseStudyActions";

const SITE_URL = "https://www.nikolacehic.xyz";

export const metadata: Metadata = {
  title: `Engineering Writing | ${PROFILE.name}`,
  description:
    "Production engineering deep dives by Nikola Cehic on PostgreSQL 18 forced RLS, durable multi-agent AI execution in Edsley, Dual-Plane Voice, WebAuthn approvals, Go/Protobuf/SQS indexers, and multisig UX.",
  alternates: {
    canonical: "/writing",
    types: {
      "application/rss+xml": `${SITE_URL}/rss.xml`,
    },
  },
  openGraph: {
    title: `Engineering Writing | ${PROFILE.name}`,
    description:
      "Production architecture notes from building Edsley (Docket), SEDA Mainnet Explorer, and Terraform Labs Enterprise DAO.",
    url: `${SITE_URL}/writing`,
    siteName: PROFILE.name,
    type: "website",
  },
};

export default function WritingIndexPage() {
  const sorted = [...WRITING_POSTS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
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
          <CaseStudyHeaderActions projectId="writing_index" />
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-6 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#9b9186] transition-colors hover:text-[#e8a87c]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>
          <a
            href="/rss.xml"
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#d18452] hover:text-[#e8a87c]"
          >
            <Rss className="h-3.5 w-3.5" aria-hidden="true" />
            <span>RSS Feed</span>
          </a>
        </div>

        <header className="mt-8 border-b border-[#d18452]/18 pb-8">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#d18452]">
            Production Engineering Notes
          </p>
          <h1 className="font-display mt-3 text-4xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-5xl">
            Writing &amp; System Teardowns
          </h1>
          <p className="mt-4 max-w-[64ch] text-base leading-[1.68] text-[#c5bbb0]">
            Architecture notes, concrete invariants, and production postmortems from shipping Edsley (Docket), SEDA Mainnet Explorer, $30M+ Cosmos multisig treasuries, and real-time distributed systems.
          </p>
        </header>

        <section className="mt-10 space-y-6" aria-label="Published engineering articles">
          {sorted.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-[#d18452]/20 bg-[#120f0d] p-6 transition-colors hover:border-[#e8a87c]/45 sm:p-8"
            >
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#d18452]">
                <span>{post.projectTag}</span>
                <span className="text-[#6d645b]" aria-hidden="true">/</span>
                <span className="text-[#9b9186]">{post.category}</span>
                <span className="text-[#6d645b]" aria-hidden="true">/</span>
                <span className="tabular-nums text-[#9b9186]">{post.publishedAt}</span>
                <span className="text-[#6d645b]" aria-hidden="true">/</span>
                <span className="text-[#9b9186]">{post.readingMinutes} min read</span>
              </div>

              <h2 className="font-display mt-3 text-2xl font-extrabold tracking-[-0.02em] text-[#f3efe9] group-hover:text-[#e8a87c] sm:text-3xl">
                <Link href={`/writing/${post.slug}`} className="inline-flex items-start gap-2">
                  <span>{post.title}</span>
                  <ArrowUpRight className="mt-1.5 h-5 w-5 shrink-0 text-[#d18452]" aria-hidden="true" />
                </Link>
              </h2>

              <p className="mt-3 text-sm leading-[1.7] text-[#c5bbb0] sm:text-base">
                {post.summary}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[#d18452]/20 bg-[#1a1512] px-2.5 py-1 font-mono text-[11px] text-[#e8a87c]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
