import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Barlow_Semi_Condensed, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { PROFILE } from "@/data/profile";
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
    "Product Engineer",
    "Staff Fullstack Engineer",
    "TypeScript",
    "Go",
    "React",
    "Next.js",
    "Temporal",
    "PostgreSQL",
    "AI Systems",
    "Web3 Infrastructure",
  ],
  authors: [{ name: PROFILE.name, url: SITE_URL }],
  creator: PROFILE.name,
  alternates: {
    canonical: "/",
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
    type: "website",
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
      name: PROFILE.name,
      alternateName: "Nikola Cehic",
      jobTitle: PROFILE.role,
      description: PROFILE.heroLead,
      url: SITE_URL,
      email: `mailto:${PROFILE.email}`,
      sameAs: [PROFILE.linkedin, PROFILE.github],
      knowsAbout: [
        "TypeScript",
        "Go",
        "React",
        "Next.js",
        "Node.js",
        "PostgreSQL",
        "Temporal",
        "AWS",
        "Distributed Systems",
        "AI Systems",
        "Web3 Infrastructure",
      ],
    },
    {
      "@type": "WebSite",
      name: `${PROFILE.name} — ${PROFILE.role}`,
      url: SITE_URL,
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
      <body className="bg-[#0b0a09] text-[#f3efe9] overflow-hidden">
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
        <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />
      </body>
    </html>
  );
}
