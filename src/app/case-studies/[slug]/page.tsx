import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, Calendar, Mail } from "lucide-react";
import { PROFILE, type ProjectItem } from "@/data/profile";
import { BrandLogo } from "@/components/BrandLogo";
import { ProjectArchitectureDiagram } from "@/components/ProjectArchitectureDiagram";
import { ProjectVisualPreview } from "@/components/ProjectVisualPreview";

const SITE_URL = "https://www.nikolacehic.xyz";

function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROFILE.projects.find((project) => project.id === slug);
}

export function generateStaticParams() {
  return PROFILE.projects.map((project) => ({ slug: project.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const canonical = `/case-studies/${project.id}`;
  const title = `${project.name} Case Study — ${PROFILE.name}`;
  const description = `${project.tagline} Architecture, technical decisions, and production outcomes by ${PROFILE.name} (${project.stack.slice(0, 5).join(", ")}).`;

  return {
    title,
    description,
    keywords: [
      project.name,
      project.category,
      PROFILE.name,
      "Nikola Cehic",
      ...project.stack,
    ],
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}${canonical}`,
      siteName: PROFILE.name,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const pageUrl = `${SITE_URL}/case-studies/${project.id}`;
  const otherProjects = PROFILE.projects.filter((p) => p.id !== project.id);
  const mailtoSubject = encodeURIComponent(
    `Interview / Technical Intro — ${project.name}`
  );
  const mailtoBody = encodeURIComponent(
    `Hi Nikola,\n\nI read your ${project.name} architecture case study on nikolacehic.xyz and would love to connect regarding a role or engineering scope.\n`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${pageUrl}#article`,
        headline: `${project.name} — Production Architecture Case Study`,
        description: project.tagline,
        url: pageUrl,
        datePublished: "2026-12-21",
        dateModified: "2026-12-21",
        author: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#person` },
        keywords: project.stack.join(", "),
        about: {
          "@type": "SoftwareApplication",
          name: project.name,
          applicationCategory: project.category,
          description: project.architecture,
          url: project.liveUrl || pageUrl,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: PROFILE.name,
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Case Studies",
            item: `${SITE_URL}/#projects`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.name,
            item: pageUrl,
          },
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

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-50 border-b border-[#d18452]/16 bg-[#0b0a09]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-[#f3efe9] transition-colors hover:text-[#e8a87c]"
          >
            <BrandLogo className="h-[22px] w-[22px] shrink-0" />
            <span>{PROFILE.name}</span>
          </Link>

          <div className="flex items-center gap-4">
            <a
              href={PROFILE.cvPath}
              download="Nikola_Cehic_CV.pdf"
              className="hidden items-center gap-1.5 font-mono text-xs uppercase tracking-[0.12em] text-[#e8d9c8] hover:text-white sm:inline-flex"
            >
              <span>Resume PDF</span>
              <ArrowDownToLine className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
            </a>
            <Link
              href="/#contact?tab=booking"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e8a87c]/60 bg-[#d18452] px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
            >
              <Calendar className="h-3 w-3" aria-hidden="true" />
              <span>Book 15-Min Intro</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-6 py-12 sm:px-8 sm:py-16">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#9b9186] transition-colors hover:text-[#e8a87c]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
          <span>Back to Interactive Portfolio</span>
        </Link>

        <article className="mt-8 space-y-10">
          <header className="border-b border-[#d18452]/18 pb-8">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-[#d18452]">
              <span>{project.category}</span>
              <span aria-hidden="true" className="text-[#6d645b]">
                /
              </span>
              <span className="tabular-nums text-[#9b9186]">{project.period}</span>
              <span aria-hidden="true" className="text-[#6d645b]">
                /
              </span>
              <span className="text-[#e8a87c]">{project.status}</span>
            </div>

            <h1 className="font-display mt-4 text-4xl font-extrabold uppercase tracking-[-0.03em] text-[#f3efe9] sm:text-6xl">
              {project.name}
            </h1>

            <p className="mt-4 max-w-[62ch] text-pretty text-lg leading-[1.6] text-[#d6cdc2]">
              {project.tagline}
            </p>

            {project.liveUrl && (
              <div className="mt-5">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#e8a87c] underline decoration-[#d18452]/70 underline-offset-4 hover:text-white"
                >
                  <span>Visit Live Production App ({project.liveUrl.replace("https://", "")})</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </header>

          {/* Visual Preview + Architecture Diagram */}
          <section aria-label="Product preview and architecture">
            <ProjectVisualPreview project={project} />
            <div className="mt-6">
              <ProjectArchitectureDiagram nodes={project.caseStudy.flowNodes} />
            </div>
          </section>

          {/* Problem */}
          <section className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c]">
              01 · Engineering Problem
            </h2>
            <p className="text-base leading-[1.75] text-[#c2b8ac]">
              {project.caseStudy.problem}
            </p>
          </section>

          {/* Architecture Summary & Key Decisions */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c]">
              02 · System Architecture &amp; Key Decisions
            </h2>
            <p className="text-sm leading-[1.7] text-[#9b9186]">
              {project.architecture}
            </p>
            <ul className="space-y-3.5 pt-2">
              {project.caseStudy.decisions.map((decision) => (
                <li
                  key={decision}
                  className="flex items-start gap-3 text-base leading-[1.7] text-[#dfd5c9]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d18452]"
                  />
                  <span>{decision}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Hard Invariants & Architectural Trade-offs */}
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#e8a87c]">
              03 · Hard Invariants &amp; Trade-offs
            </h2>
            <div className="space-y-3.5">
              {project.caseStudy.invariants.map((item) => (
                <div
                  key={item.invariant}
                  className="rounded-xl border border-[#d18452]/20 bg-[#13100e] p-5"
                >
                  <p className="text-sm font-medium leading-[1.65] text-[#f3efe9] sm:text-base">
                    {item.invariant}
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#d18452]/14 pt-3 text-xs leading-[1.65] sm:grid-cols-2">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#d18452]">
                        Failure Mode Prevented
                      </span>
                      <span className="text-[#c5bbb0]">{item.failureModeAvoided}</span>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#8d8378]">
                        Trade-off Accepted
                      </span>
                      <span className="text-[#a59b90]">{item.tradeoff}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Production Outcome */}
          <section className="rounded-2xl border border-[#d18452]/26 bg-[#13100e] p-6 sm:p-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#d18452]">
              04 · Measured Production Outcome
            </h2>
            <ul className="mt-4 space-y-2.5">
              {project.impact.map((point) => (
                <li
                  key={point}
                  className="font-mono text-xs leading-[1.65] text-[#dfd5c9]"
                >
                  — {point}
                </li>
              ))}
            </ul>
          </section>

          {/* Production Stack */}
          <section className="space-y-3 border-t border-[#d18452]/16 pt-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#9b9186]">
              Production Stack
            </h2>
            <p className="font-mono text-sm leading-[1.9] text-[#e8a87c]">
              {project.stack.join("   ·   ")}
            </p>
          </section>

          {/* Interview Conversion Banner */}
          <section className="rounded-2xl border border-[#d18452]/35 bg-[#15110e] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#f3efe9] sm:text-3xl">
              Hiring for a similar architecture or 0-to-1 product build?
            </h2>
            <p className="mt-2 max-w-[56ch] text-sm leading-[1.68] text-[#a59b90]">
              I reply within 24 hours. Book a 15-minute intro, send a quick email with your role or scope, or grab my latest CV PDF directly.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                href="/#contact?tab=booking"
                className="inline-flex items-center gap-2 rounded-full bg-[#d18452] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0b0a09] transition-colors hover:bg-[#e8a87c]"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Propose 15-Min Intro</span>
              </Link>
              <a
                href={`mailto:${PROFILE.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#d18452]/40 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-[#f3efe9] transition-colors hover:border-[#e8a87c] hover:text-[#e8a87c]"
              >
                <Mail className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                <span>Email Nikola</span>
              </a>
              <a
                href={PROFILE.cvPath}
                download="Nikola_Cehic_CV.pdf"
                className="inline-flex items-center gap-2 px-2 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#c5bbb0] hover:text-white"
              >
                <ArrowDownToLine className="h-3.5 w-3.5 text-[#d18452]" aria-hidden="true" />
                <span>Download CV</span>
              </a>
            </div>
          </section>

          {/* Internal Linking: More Case Studies */}
          <nav aria-label="More case studies" className="border-t border-[#d18452]/16 pt-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#9b9186]">
              More Production Case Studies
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {otherProjects.map((other) => (
                <Link
                  key={other.id}
                  href={`/case-studies/${other.id}`}
                  className="group rounded-xl border border-[#d18452]/18 bg-[#120f0d] p-4 transition-colors hover:border-[#e8a87c]/50"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d18452]">
                    {other.category} · {other.period}
                  </p>
                  <p className="font-display mt-1.5 flex items-center justify-between text-lg font-bold uppercase text-[#f3efe9] group-hover:text-[#e8a87c]">
                    <span>{other.name}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#d18452]" aria-hidden="true" />
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs leading-[1.55] text-[#9b9186]">
                    {other.tagline}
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
