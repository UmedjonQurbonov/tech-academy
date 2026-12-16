import type { ReportDecisionInput, ReportListQuery } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';

const nameSelect = { select: { profile: { select: { displayName: true } } } } as const;
const openReports = { select: { reports: { where: { status: 'OPEN' } } } } as const;

const reportSelect = {
  id: true,
  postId: true,
  commentId: true,
  authorId: true,
  text: true,
  reason: true,
  details: true,
  status: true,
  note: true,
  decidedAt: true,
  createdAt: true,
  author: nameSelect,
  reporter: nameSelect,
  decidedBy: nameSelect,
  post: { select: { title: true, body: true, hiddenAt: true, _count: openReports } },
  comment: { select: { postId: true, body: true, hiddenAt: true, _count: openReports } },
} satisfies Prisma.ReportSelect;
export type ReportRow = Prisma.ReportGetPayload<{ select: typeof reportSelect }>;

/** Everything said about the same content. Reports on deleted content stand alone. */
const sameContent = ({ id, postId, commentId }: ReportRow): Prisma.ReportWhereInput =>
  postId ? { postId } : commentId ? { commentId } : { id };

async function setHidden(
  tx: Prisma.TransactionClient,
  { postId, commentId }: ReportRow,
  hiddenAt: Date | null,
) {
  if (postId) await tx.post.updateMany({ where: { id: postId }, data: { hiddenAt } });
  if (commentId) await tx.comment.updateMany({ where: { id: commentId }, data: { hiddenAt } });
}

export const createModerationRepository = (db: Db) => ({
  list({ status, page, pageSize }: ReportListQuery) {
    return db.$transaction([
      db.report.findMany({
        where: { status },
        select: reportSelect,
        // The longest waiting first, the latest decision first.
        orderBy:
          status === 'OPEN'
            ? [{ createdAt: 'asc' }, { id: 'asc' }]
            : [{ decidedAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      db.report.count({ where: { status } }),
    ]);
  },

  find: (id: string) => db.report.findUnique({ where: { id }, select: reportSelect }),

  /** Closes every open report about the content together. False if another moderator was first. */
  decide: (report: ReportRow, moderatorId: string, { decision, note }: ReportDecisionInput) =>
    db.$transaction(async (tx) => {
      const { count } = await tx.report.updateMany({
        where: { ...sameContent(report), status: 'OPEN' },
        data: { status: decision, note, decidedById: moderatorId, decidedAt: new Date() },
      });
      if (count === 0) return false;
      if (decision === 'HIDDEN') await setHidden(tx, report, new Date());
      return true;
    }),

  /** Shows the content again and turns the decision around. */
  restore: (report: ReportRow, moderatorId: string) =>
    db.$transaction(async (tx) => {
      await tx.report.updateMany({
        where: { ...sameContent(report), status: 'HIDDEN' },
        data: { status: 'DISMISSED', decidedById: moderatorId, decidedAt: new Date() },
      });
      await setHidden(tx, report, null);
    }),
});

export type ModerationRepository = ReturnType<typeof createModerationRepository>;
