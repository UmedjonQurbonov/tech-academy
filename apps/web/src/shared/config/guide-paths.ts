/** Addresses of the guides. Their titles are in PUBLIC_PAGES, their texts in shared/documents. */
export const guidePaths = [
  '/career-center/resume',
  '/career-center/portfolio',
  '/career-center/interview',
  '/career-center/internships',
] as const;
export type GuidePath = (typeof guidePaths)[number];
