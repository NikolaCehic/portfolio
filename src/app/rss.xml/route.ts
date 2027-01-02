import { PROFILE } from "@/data/profile";
import { WRITING_POSTS } from "@/data/writing";

const SITE_URL = "https://www.nikolacehic.xyz";

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const sorted = [...WRITING_POSTS].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt)
  );

  const items = sorted
    .map((post) => {
      const link = `${SITE_URL}/writing/${post.slug}`;
      const pubDate = new Date(`${post.publishedAt}T10:00:00Z`).toUTCString();
      const cats = post.tags
        .map((t) => `<category>${xmlEscape(t)}</category>`)
        .join("");
      return `    <item>
      <title>${xmlEscape(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${xmlEscape(post.summary)}</description>
      ${cats}
    </item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(PROFILE.name)} - Engineering Writing</title>
    <link>${SITE_URL}/writing</link>
    <description>Production engineering teardowns on PostgreSQL 18 forced RLS, durable multi-agent AI execution in Edsley, Dual-Plane Voice, WebAuthn approvals, and Web3 indexers.</description>
    <language>en-us</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
