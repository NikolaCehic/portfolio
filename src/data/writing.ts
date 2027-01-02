import rawPosts from "./writing-posts.json";

export interface WritingCodeBlock {
  language: string;
  caption: string;
  snippet: string;
}

export interface WritingSection {
  heading: string;
  paragraphs: string[];
  code?: WritingCodeBlock;
}

export interface WritingInvariant {
  invariant: string;
  failureMode: string;
  tradeoff: string;
}

export interface WritingPost {
  slug: string;
  title: string;
  subtitle: string;
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  category: string;
  projectTag: string;
  tags: string[];
  summary: string;
  keyMetrics: string[];
  sections: WritingSection[];
  invariants: WritingInvariant[];
  relatedCaseStudySlug?: string;
  hnTitle?: string;
  linkedinAngle?: string;
}

export const WRITING_POSTS: WritingPost[] = rawPosts as WritingPost[];

export function getWritingPostBySlug(slug: string): WritingPost | undefined {
  return WRITING_POSTS.find((p) => p.slug === slug);
}
