import type { Metadata } from "next";
import { Barlow_Semi_Condensed, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { PROFILE } from "@/data/profile";
import "./globals.css";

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
  metadataBase: new URL("https://nikolacehic.xyz"),
  title: `${PROFILE.name} — ${PROFILE.role}`,
  description: PROFILE.heroLead,
  openGraph: {
    title: `${PROFILE.name} — ${PROFILE.role}`,
    description: PROFILE.heroLead,
    url: "https://nikolacehic.xyz",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} — ${PROFILE.role}`,
    description: PROFILE.heroLead,
  },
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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded focus:bg-[#f3efe9] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#0b0a09] focus:outline-none focus:ring-2 focus:ring-[#d18452]"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
