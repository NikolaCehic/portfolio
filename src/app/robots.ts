import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "Applebot",
          "Applebot-Extended",
          "OAI-SearchBot",
          "ChatGPT-User",
          "GPTBot",
          "PerplexityBot",
          "Perplexity-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
          "Claude-Web",
          "Google-Extended",
          "Amazonbot",
        ],
        allow: [
          "/",
          "/case-studies/",
          "/llms.txt",
          "/llms-full.txt",
          "/resume.md",
          "/Nikola_Cehic_CV.pdf",
        ],
        disallow: ["/api/"],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: "https://www.nikolacehic.xyz/sitemap.xml",
    host: "https://www.nikolacehic.xyz",
  };
}
