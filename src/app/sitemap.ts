import type { MetadataRoute } from "next";
import { PROFILE } from "@/data/profile";

const SITE_URL = "https://www.nikolacehic.xyz";
const LAST_MODIFIED = new Date("2026-12-21");

export default function sitemap(): MetadataRoute.Sitemap {
  const caseStudyEntries: MetadataRoute.Sitemap = PROFILE.projects.map(
    (project) => ({
      url: `${SITE_URL}/case-studies/${project.id}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.9,
    })
  );

  return [
    {
      url: SITE_URL,
      lastModified: LAST_MODIFIED,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...caseStudyEntries,
    {
      url: `${SITE_URL}/llms.txt`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/llms-full.txt`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/Nikola_Cehic_CV.pdf`,
      lastModified: LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
