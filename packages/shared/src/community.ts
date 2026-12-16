import { z } from './zod.ts';
import { paginationSchema, searchSchema } from './api.ts';
import type { UserRole } from './users.ts';

export const POST_TOPICS = [
  'INTRODUCTIONS',
  'STUDY_HELP',
  'CAREER',
  'PROJECTS',
  'OPEN_TALK',
] as const;
export type PostTopic = (typeof POST_TOPICS)[number];

export const REPORT_REASONS = [
  'SPAM',
  'HARASSMENT',
  'PERSONAL_DATA',
  'DANGEROUS',
  'OTHER',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATUSES = ['OPEN', 'HIDDEN', 'DISMISSED'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const POST_MAX = 5000;
export const COMMENT_MAX = 2000;
export const ABOUT_MAX = 300;
export const MAX_TAGS = 4;
/** More links than this is how spam looks. */
const MAX_LINKS = 3;

const bodySchema = (max: number) =>
  z
    .string()
    .trim()
    .min(2, 'Write something first.')
    .max(max, `Use at most ${max} characters.`)
    .refine((text) => (text.match(/https?:\/\//gi)?.length ?? 0) <= MAX_LINKS, {
      message: `Use at most ${MAX_LINKS} links.`,
    });

/** "#First Job" -> "first-job". Letters of any alphabet stay. */
const tagSchema = z
  .string()
  .transform((tag) =>
    tag
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, ''),
  )
  .pipe(z.string().max(30, 'Keep each tag under 30 characters.'));

export const postInputSchema = z.object({
  topic: z.enum(POST_TOPICS, 'Choose a board.'),
  title: z
    .string()
    .trim()
    .min(5, 'Use at least 5 characters.')
    .max(120, 'Use at most 120 characters.'),
  body: bodySchema(POST_MAX),
  tags: z
    .array(tagSchema)
    .transform((tags) => [...new Set(tags.filter(Boolean))])
    .pipe(z.array(z.string()).max(MAX_TAGS, `Use at most ${MAX_TAGS} tags.`)),
});
export type PostInput = z.infer<typeof postInputSchema>;

export const commentInputSchema = z.object({ body: bodySchema(COMMENT_MAX) });
export type CommentInput = z.infer<typeof commentInputSchema>;

/** A reader's note on a book. */
export const noteInputSchema = z.object({
  body: bodySchema(COMMENT_MAX),
  /** null for a thought about the whole book. */
  chapter: z.number().int().min(1).max(300).nullable(),
});
export type NoteInput = z.infer<typeof noteInputSchema>;

export const postListQuerySchema = paginationSchema.extend({
  pageSize: z.coerce.number().int().min(1).max(50).default(15),
  search: searchSchema,
  topic: z.enum(POST_TOPICS).optional(),
  tag: z.string().max(30).optional(),
  sort: z.enum(['active', 'newest']).default('active'),
});
export type PostListQuery = z.infer<typeof postListQuerySchema>;

export const CONTENT_KINDS = ['posts', 'comments'] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

export const reportInputSchema = z.object({
  kind: z.enum(CONTENT_KINDS),
  id: z.uuid(),
  reason: z.enum(REPORT_REASONS, 'Choose a reason.'),
  details: z.string().trim().max(500, 'Use at most 500 characters.'),
});
export type ReportInput = z.infer<typeof reportInputSchema>;

export const communityProfileSchema = z.object({
  isPublic: z.boolean(),
  about: z.string().trim().max(ABOUT_MAX, `Use at most ${ABOUT_MAX} characters.`),
});
export type CommunityProfileInput = z.infer<typeof communityProfileSchema>;

export interface PostAuthor {
  /** Only when the author has opened the community page to others, or is the reader. */
  id: string | null;
  name: string;
  role: UserRole;
}

interface Contribution {
  id: string;
  body: string;
  author: PostAuthor;
  createdAt: string;
  likeCount: number;
  /** By the signed-in member. */
  liked: boolean;
  isMine: boolean;
}

export interface Post extends Contribution {
  /** null for notes on books. */
  topic: PostTopic | null;
  book: { slug: string; title: string } | null;
  chapter: number | null;
  title: string;
  tags: string[];
  editedAt: string | null;
  commentCount: number;
}

export interface Comment extends Contribution {
  postId: string;
}

export interface TopicSummary {
  topic: PostTopic;
  postCount: number;
}

export interface Member {
  id: string;
  name: string;
  role: UserRole;
  about: string;
  joinedAt: string;
  /** Whether others can open this page. Its owner always can. */
  isPublic: boolean;
}

export const reportListQuerySchema = paginationSchema.extend({
  status: z.enum(REPORT_STATUSES).default('OPEN'),
});
export type ReportListQuery = z.infer<typeof reportListQuerySchema>;

export const reportDecisionSchema = z.object({
  decision: z.enum(['HIDDEN', 'DISMISSED']),
  note: z.string().trim().max(500, 'Use at most 500 characters.'),
});
export type ReportDecisionInput = z.infer<typeof reportDecisionSchema>;

/** A complaint as moderators see it. */
export interface Report {
  id: string;
  kind: ContentKind;
  /** The post to open, unless the author has deleted the content. */
  postId: string | null;
  isHidden: boolean;
  /** As it was when reported. */
  text: string;
  /** The text now, if it has changed since. */
  currentText: string | null;
  author: { id: string; name: string };
  reporterName: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  note: string;
  decidedBy: string | null;
  decidedAt: string | null;
  createdAt: string;
  /** Open complaints about the same content, this one included. */
  openCount: number;
}
