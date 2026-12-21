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
  title: `${PROFILE.name} — ${PROFILE.role}`,
  description: PROFILE.heroLead,
  keywords: [
    "Nikola Ćehić",
    "Nikola Cehic",
    "Senior Fullstack Engineer",
    "Staff Fullstack Engineer",
    "Product Engineer",
    "Principal Architect",
    "TypeScript",
    "Go",
    "React 19",
    "Next.js",
    "Temporal",
    "PostgreSQL RLS",
    "AI Systems",
    "Multi-Agent Systems",
    "Web3 Infrastructure",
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
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} — ${PROFILE.role}`,
    description: PROFILE.heroLead,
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
          "TypeScript, Go, React, Next.js, Node.js, PostgreSQL Row-Level Security, Temporal, AWS ECS, AWS Lambda, WebAuthn, Cosmos SDK, Apache Pulsar",
      },
      knowsAbout: [
        "TypeScript",
        "Go",
        "React",
        "Next.js",
        "Node.js",
        "PostgreSQL",
        "Row-Level Security",
        "Temporal",
        "AWS",
        "Distributed Systems",
        "Autonomous AI Agents",
        "WebAuthn",
        "Web3 Infrastructure",
        "Cosmos SDK",
      ],
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: SITE_URL,
      name: `${PROFILE.name} — ${PROFILE.role}`,
      dateModified: "2026-12-21",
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
      mainEntity: [
        {
          "@type": "Question",
          name: "Who is Nikola Ćehić?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Nikola Ćehić is a Senior Fullstack & Product Engineer based in Belgrade, Serbia (CET) with 8+ years of production experience across autonomous AI systems (Docket), $22M+ L1 blockchain infrastructure (SEDA), 300+ DAOs (Terraform Labs), and Tier-1 enterprise biometric identity (Daon / VeriFLY).",
          },
        },
        {
          "@type": "Question",
          name: "What production systems has Nikola Ćehić built?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Nikola architected Docket (15-vertical multi-agent AI operations platform with Temporal, PostgreSQL 18 forced RLS, and WebAuthn passkeys), owned SEDA Mainnet Explorer (explorer.seda.xyz) end-to-end across Go indexers, AWS SQS, PostgreSQL, and React, delivered SEDA Treasury ($30M+ Cosmos multisig), shipped Enterprise DAO & DAOv2 (300+ DAOs, $10M+ peak TVL), and led VeriFLY embedded mobile identity WebViews at Daon.",
          },
        },
        {
          "@type": "Question",
          name: "What is Nikola Ćehić's core technology stack?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "TypeScript, Go, React 19, Next.js, Node.js, NestJS, PostgreSQL (including forced Row-Level Security), Prisma, Drizzle, Temporal durable workflows, AWS (ECS, Lambda, SQS), WebAuthn, Anthropic / Amazon Bedrock, Cosmos SDK, and Apache Pulsar.",
          },
        },
        {
          "@type": "Question",
          name: "Is Nikola Ćehić available for Senior or Staff engineering roles?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes — Nikola is immediately available (0-day notice) across two dedicated tracks: full-time remote Senior, Staff, or Founding Fullstack and Product Engineer roles, or focused paid B2B engagements helping teams ship a production v1 or stabilize distributed systems. Based in Belgrade (CET) with strong EU, UK, and US East Coast overlap. Contact directly at nikola95cehic@gmail.com or https://www.nikolacehic.xyz/#contact.",
          },
        },
      ],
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
      <body className="bg-[#0b0a09] text-[#f3efe9] overflow-x-hidden">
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
