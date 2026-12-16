import type {
  Paginated,
  Report,
  ReportDecisionInput,
  ReportListQuery,
  SessionUser,
} from '@wta/shared';
import { AppError, conflict, notFound } from '../../lib/errors.ts';
import type { Notify } from '../notifications/notifications.service.ts';
import { joinText } from './community.repository.ts';
import type { ModerationRepository, ReportRow } from './moderation.repository.ts';

const nameOf = (user: ReportRow['reporter']) => user?.profile?.displayName ?? '';

function toReport(report: ReportRow): Report {
  const { post, comment } = report;
  const now = post ? joinText(post) : comment?.body;
  return {
    id: report.id,
    kind: comment ? 'comments' : 'posts',
    postId: report.postId ?? comment?.postId ?? null,
    isHidden: Boolean(post?.hiddenAt ?? comment?.hiddenAt),
    text: report.text,
    currentText: now !== undefined && now !== report.text ? now : null,
    author: { id: report.authorId, name: nameOf(report.author) },
    reporterName: nameOf(report.reporter),
    reason: report.reason,
    details: report.details,
    status: report.status,
    note: report.note,
    decidedBy: report.decidedBy && nameOf(report.decidedBy),
    decidedAt: report.decidedAt?.toISOString() ?? null,
    createdAt: report.createdAt.toISOString(),
    openCount: (post ?? comment)?._count.reports ?? (report.status === 'OPEN' ? 1 : 0),
  };
}

const SUBJECT_MAX = 80;

/** The beginning of the text, so that its author knows which one is meant. */
function beginning(text: string): string {
  const line = text.split('\n', 1)[0] ?? '';
  return line.length > SUBJECT_MAX ? `${line.slice(0, SUBJECT_MAX)}…` : line;
}

export function createModerationService(repository: ModerationRepository, notify: Notify) {
  async function find(reportId: string, moderator: SessionUser) {
    const report = await repository.find(reportId);
    if (!report) throw notFound('Report');
    // An administrator may be the only one there is to decide.
    if (report.authorId === moderator.id && moderator.role !== 'ADMIN') {
      const message = 'This report is about your own text. Another moderator has to decide.';
      throw new AppError(403, 'FORBIDDEN', message);
    }
    return report;
  }

  return {
    async list(query: ReportListQuery): Promise<Paginated<Report>> {
      const [reports, total] = await repository.list(query);
      return { items: reports.map(toReport), page: query.page, pageSize: query.pageSize, total };
    },

    async decide(
      moderator: SessionUser,
      reportId: string,
      input: ReportDecisionInput,
    ): Promise<void> {
      const report = await find(reportId, moderator);
      if (input.decision === 'HIDDEN' && !report.post && !report.comment) {
        throw conflict('The author has already deleted this. Close the report instead.');
      }
      if (!(await repository.decide(report, moderator.id, input))) {
        throw conflict('This report is already closed.');
      }
      if (input.decision === 'HIDDEN') {
        // The community page has the rules.
        await notify([report.authorId], {
          type: 'CONTENT_HIDDEN',
          subject: beginning(report.text),
          link: '/community',
        });
      }
    },

    async restore(moderator: SessionUser, reportId: string): Promise<void> {
      const report = await find(reportId, moderator);
      if (!report.post && !report.comment) throw conflict('The author has deleted this.');
      if (report.status !== 'HIDDEN') throw conflict('This content is not hidden.');
      await repository.restore(report, moderator.id);
      await notify([report.authorId], {
        type: 'CONTENT_RESTORED',
        subject: beginning(report.text),
        link: `/community/posts/${report.postId ?? report.comment?.postId}`,
      });
    },
  };
}

export type ModerationService = ReturnType<typeof createModerationService>;
