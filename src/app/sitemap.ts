import type { MetadataRoute } from "next";
import { PROFILE } from "@/data/profile";
import { WRITING_POSTS } from "@/data/writing";

const SITE_URL = "https://www.nikolacehic.xyz";
const LAST_MODIFIED = new Date("2027-01-02T10:00:00+00:00");

export default function sitemap(): MetadataRoute.Sitemap {
  const caseStudyEntries: MetadataRoute.Sitemap = PROFILE.projects.map(
    (project) => ({
      url: `${SITE_URL}/case-studies/${project.id}`,
      lastModified: LAST_MODIFIED,
    })
  );

  const writingEntries: MetadataRoute.Sitemap = WRITING_POSTS.map((post) => ({
    url: `${SITE_URL}/writing/${post.slug}`,
    lastModified: new Date(`${post.updatedAt}T10:00:00+00:00`),
  }));

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: LAST_MODIFIED,
    },
    {
      url: `${SITE_URL}/writing`,
      lastModified: LAST_MODIFIED,
    },
    ...writingEntries,
    ...caseStudyEntries,
  ];
}
