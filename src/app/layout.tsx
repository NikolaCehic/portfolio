import type { Metadata } from "next";
import { Barlow_Semi_Condensed, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { PROFILE } from "@/data/profile";
import { AnalyticsGate } from "@/components/AnalyticsGate";
import "./globals.css";

const SITE_URL = "https://www.nikolacehic.xyz";
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-B60QDVHLHV";

const barlowSemiCondensed = Barlow_Semi_Condensed({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${PROFILE.name} — ${PROFILE.role} | AI Systems & Web3`,
  description: PROFILE.heroLead,
  keywords: [
    "Nikola Ćehić",
    "Nikola Cehic",
    "Senior Fullstack Engineer",
    "Senior AI Product Engineer",
    "Founding Engineer",
    "Principal Architect",
    "TypeScript",
    "Go",
    "Python",
    "React 19",
    "Next.js",
    "TanStack Start",
    "Temporal",
    "PostgreSQL 18 RLS",
    "OpenAI Agents SDK",
    "Anthropic Agent SDK",
    "LangGraph",
    "Vercel AI SDK",
    "MCP Model Context Protocol",
    "RAG pgvector",
    "Multi-Agent Systems",
    "Web3 Infrastructure",
    "Cosmos SDK",
    "SEDA Explorer",
    "Belgrade Remote Engineer",
  ],
  authors: [{ name: PROFILE.name, url: SITE_URL }],
  creator: PROFILE.name,
  publisher: PROFILE.name,
  alternates: {
    canonical: "/",
    types: {
      "text/plain": `${SITE_URL}/llms.txt`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  verification: {
    google: "FAYsahoCDRXSsA_pVIdNb-bm5H-IVmA-qwJ1mjvQvtQ",
  },
  openGraph: {
    title: `${PROFILE.name} — ${PROFILE.role}`,
    description: PROFILE.heroLead,
    url: SITE_URL,
    siteName: PROFILE.name,
    locale: "en_US",
    type: "profile",
    images: [
      {
        url: `${SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${PROFILE.name} — ${PROFILE.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} — ${PROFILE.role}`,
    description: PROFILE.heroLead,
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: PROFILE.name,
      alternateName: ["Nikola Cehic", "N. Ćehić"],
      jobTitle: PROFILE.role,
      description: PROFILE.heroLead,
      url: SITE_URL,
      image: `${SITE_URL}/portrait-hero.png`,
      email: `mailto:${PROFILE.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Belgrade",
        addressCountry: "RS",
      },
      sameAs: [PROFILE.linkedin, PROFILE.github],
      knowsLanguage: ["English", "Serbian"],
      hasOccupation: {
        "@type": "Occupation",
        name: "Senior Fullstack & Product Engineer",
        occupationalCategory: "15-1252.00",
        skills:
          "TypeScript, Go, Python, React 19, Next.js, TanStack Start, Node.js, NestJS, oRPC, Zod, PostgreSQL 18 Row-Level Security, Temporal, OpenAI Agents SDK, Anthropic Agent SDK, LangGraph, Vercel AI SDK, MCP, RAG, pgvector, OpenTelemetry, AWS (ECS Fargate, RDS, Lambda, KMS, SQS, S3 Object Lock), OpenTofu, WebAuthn, Stripe, Cosmos SDK, Apache Pulsar",
      },
      knowsAbout: [
        "TypeScript",
        "Go",
        "Python",
        "React 19",
        "Next.js",
        "TanStack Start",
        "Node.js",
        "PostgreSQL 18",
        "Row-Level Security",
        "Temporal",
        "Multi-Agent AI Systems",
        "OpenAI Agents SDK",
        "Anthropic Agent SDK",
        "Model Context Protocol (MCP)",
        "RAG & Hybrid Search",
        "LangGraph",
        "AWS",
        "OpenTofu",
        "Distributed Systems",
        "WebAuthn Passkeys",
        "Web3 Infrastructure",
        "Cosmos SDK",
      ],
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: SITE_URL,
      name: `${PROFILE.name} — ${PROFILE.role}`,
      dateCreated: "2026-12-14T00:00:00+00:00",
      dateModified: "2026-12-27T04:55:00+00:00",
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: `${PROFILE.name} — ${PROFILE.role}`,
      url: SITE_URL,
      author: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#projects`,
      name: "Selected Production Systems by Nikola Ćehić",
      itemListElement: PROFILE.projects.map((project, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "SoftwareApplication",
          name: project.name,
          applicationCategory: project.category,
          description: project.tagline,
          url: `${SITE_URL}/case-studies/${project.id}`,
          ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
          author: { "@id": `${SITE_URL}/#person` },
          keywords: project.stack.join(", "),
        },
      })),
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: PROFILE.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${barlowSemiCondensed.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} dark antialiased`}
    >
      <body className="bg-[#0b0a09] text-[#f3efe9] overflow-x-clip">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded focus:bg-[#f3efe9] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#0b0a09] focus:outline-none focus:ring-2 focus:ring-[#d18452]"
        >
          Skip to content
        </a>
        {children}
        <AnalyticsGate gaId={GA_MEASUREMENT_ID} />
      </body>
    </html>
  );
}
