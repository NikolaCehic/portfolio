import rawBriefs from "./company-briefs.json";

export interface CompanyAlignment {
  problem: string;
  proofTitle: string;
  detail: string;
}

export interface CompanyBriefLink {
  label: string;
  url: string;
}

export interface CompanyBrief {
  slug: string;
  company: string;
  role: string;
  track: string;
  createdAt: string;
  recipientContext: string;
  companyEvent: string;
  headline: string;
  alignments: CompanyAlignment[];
  recommendedReadingSlugs: string[];
  liveProofLinks: CompanyBriefLink[];
  availabilityNote: string;
}

export const COMPANY_BRIEFS: CompanyBrief[] = rawBriefs as CompanyBrief[];

export function getCompanyBriefBySlug(slug: string): CompanyBrief | undefined {
  return COMPANY_BRIEFS.find((b) => b.slug === slug);
}
