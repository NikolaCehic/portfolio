import type { MetadataRoute } from "next";
import { PROFILE } from "@/data/profile";

const SITE_URL = "https://www.nikolacehic.xyz";
const LAST_MODIFIED = new Date("2026-12-27T04:55:00+00:00");

export default function sitemap(): MetadataRoute.Sitemap {
  const caseStudyEntries: MetadataRoute.Sitemap = PROFILE.projects.map(
    (project) => ({
      url: `${SITE_URL}/case-studies/${project.id}`,
      lastModified: LAST_MODIFIED,
    })
  );

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: LAST_MODIFIED,
    },
    ...caseStudyEntries,
  ];
}
