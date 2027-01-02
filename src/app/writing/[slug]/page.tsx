import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PROFILE } from "@/data/profile";
import { WRITING_POSTS, getWritingPostBySlug } from "@/data/writing";
import { BrandLogo } from "@/components/BrandLogo";
import {
  CaseStudyConversionCtas,
  CaseStudyHeaderActions,
} from "@/components/CaseStudyActions";

const SITE_URL = "https://www.nikolacehic.xyz";

export function generateStaticParams() {
  return WRITING_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getWritingPostBySlug(slug);
  if (!post) return {};

  const canonical = `/writing/${post.slug}`;
  const title = `${post.title} | ${PROFILE.name}`;
  return {
    title,
    description: post.summary,
    keywords: [PROFILE.name, "Nikola Cehic", post.projectTag, ...post.tags],
    alternates: {
      canonical,
      types: { "application/rss+xml": `${SITE_URL}/rss.xml` },
    },
    openGraph: {
      title,
      description: post.summary,
      url: `${SITE_URL}${canonical}`,
      siteName: PROFILE.name,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [PROFILE.name],
      images: [
        {
          url: `${SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.summary,
      images: [`${SITE_URL}/opengraph-image`],
    },
  };
}

export default async function WritingArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getWritingPostBySlug(slug);
  if (!post) notFound();

  const pageUrl = `${SITE_URL}/writing/${post.slug}`;
  const otherPosts = WRITING_POSTS.filter((p) => p.slug !== post.slug);
  const mailtoSubject = encodeURIComponent(`Engineering Note: ${post.title}`);
  const mailtoBody = encodeURIComponent(
    `Hi Nikola,\n\nRead your post "${post.title}" on nikolacehic.xyz and wanted to connect about a Senior/Staff engineering role.\n`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${pageUrl}#article`,
        headline: post.title,
        description: post.summary,
        url: pageUrl,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        author: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#person` },
        keywords: post.tags.join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: PROFILE.name, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Writing", item: `${SITE_URL}/writing` },
          { "@type": "ListItem", position: 3, name: post.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#0b0a09] text-[#f3efe9]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="sticky top-0 z-50 border-b border-[#d18452]/16 bg-[#0b0a09]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#f3efe9] transition-colors hover:text-[#e8a87c]"
          >
            <BrandLogo className="h-[22px] w-[22px] shrink-0" />
            <span>{PROFILE.name}</span>
          </Link>
          <CaseStudyHeaderActions projectId={`writing_${post.slug}`} />
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-6 py-12 sm:px-8 sm:py-16">
        <Link
          href="/writing"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#9b9186] transition-colors hover:text-[#e8a87c]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
          <span>All Engineering Notes</span>
        </Link>

        <article className="mt-8 space-y-10">
          <header className="border-b border-[#d18452]/18 pb-8">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.15em] text-[#d18452]">
              <span>{post.projectTag}</span>
              <span className="text-[#6d645b]" aria-hidden="true">/</span>
              <span className="text-[#9b9186]">{post.category}</span>
              <span className="text-[#6d645b]" aria-hidden="true">/</span>
              <span className="tabular-nums text-[#9b9186]">{post.publishedAt}</span>
              <span className="text-[#6d645b]" aria-hidden="true">/</span>
              <span className="text-[#9b9186]">{post.readingMinutes} min read</span>
            </div>

            <h1 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.025em] text-[#f3efe9] sm:text-5xl">
              {post.title}
            </h1>

            <p className="mt-4 max-w-[66ch] text-lg leading-[1.6] text-[#d6cdc2]">
              {post.subtitle}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {post.keyMetrics.map((metric) => (
                <div
                  key={metric}
                  className="rounded-xl border border-[#d18452]/22 bg-[#13100e] px-4 py-3 font-mono text-xs leading-[1.5] text-[#e8a87c]"
                >
                  {metric}
                </div>
              ))}
            </div>
          </header>

          {post.sections.map((section, idx) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c]">
                0{idx + 1} · {section.heading}
              </h2>
              <div className="space-y-4">
                {section.paragraphs.map((para) => (
                  <p
                    key={para.slice(0, 48)}
                    className="text-base leading-[1.78] text-[#d4cabf]"
                  >
                    {para}
                  </p>
                ))}
              </div>
              {section.code && (
                <figure className="mt-4 overflow-hidden rounded-xl border border-[#d18452]/24 bg-[#110f0d]">
                  <figcaption className="flex items-center justify-between border-b border-[#d18452]/16 bg-[#171310] px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#9b9186]">
                    <span>{section.code.caption}</span>
                    <span className="text-[#d18452]">{section.code.language}</span>
                  </figcaption>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-[1.65] text-[#f3efe9] sm:text-[13px]">
                    <code>{section.code.snippet}</code>
                  </pre>
                </figure>
              )}
            </section>
          ))}

          <section className="space-y-4 border-t border-[#d18452]/16 pt-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c]">
              Production Invariants Summary
            </h2>
            <div className="space-y-3.5">
              {post.invariants.map((inv) => (
                <div
                  key={inv.invariant}
                  className="rounded-xl border border-[#d18452]/20 bg-[#13100e] p-5"
                >
                  <p className="text-sm font-semibold leading-[1.6] text-[#f3efe9] sm:text-base">
                    {inv.invariant}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#d18452]/14 pt-3 text-xs leading-[1.6] sm:grid-cols-2">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#d18452]">
                        Failure Mode Prevented
                      </span>
                      <span className="text-[#c5bbb0]">{inv.failureMode}</span>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#8d8378]">
                        Trade-off Accepted
                      </span>
                      <span className="text-[#a59b90]">{inv.tradeoff}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {post.relatedCaseStudySlug && (
            <div className="rounded-xl border border-[#d18452]/24 bg-[#14110e] p-5">
              <Link
                href={`/case-studies/${post.relatedCaseStudySlug}`}
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c] hover:text-white"
              >
                <span>Inspect Full System Case Study &amp; Architecture Diagrams</span>
                <ArrowUpRight className="h-4 w-4 text-[#d18452]" aria-hidden="true" />
              </Link>
            </div>
          )}

          <section className="rounded-2xl border border-[#d18452]/35 bg-[#15110e] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#f3efe9] sm:text-3xl">
              Hiring a Senior or Staff Engineer for high-trust AI or Web3 systems?
            </h2>
            <p className="mt-2 max-w-[58ch] text-sm leading-[1.68] text-[#a59b90]">
              Based in Belgrade (CET), working remote worldwide across US, EU, and APAC hours via EOR or B2B. Available immediately for full-time remote Senior or Staff roles.
            </p>
            <CaseStudyConversionCtas
              projectId={`writing_${post.slug}`}
              mailtoHref={`mailto:${PROFILE.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
            />
          </section>

          <nav aria-label="More engineering notes" className="border-t border-[#d18452]/16 pt-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#9b9186]">
              More Engineering Notes
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {otherPosts.map((other) => (
                <Link
                  key={other.slug}
                  href={`/writing/${other.slug}`}
                  className="group rounded-xl border border-[#d18452]/18 bg-[#120f0d] p-4 transition-colors hover:border-[#e8a87c]/50"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d18452]">
                    {other.projectTag} · {other.readingMinutes} min
                  </p>
                  <p className="font-display mt-1.5 flex items-start justify-between gap-2 text-lg font-bold text-[#f3efe9] group-hover:text-[#e8a87c]">
                    <span>{other.title}</span>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#d18452]" aria-hidden="true" />
                  </p>
                </Link>
              ))}
            </div>
          </nav>
        </article>
      </main>
    </div>
  );
}
