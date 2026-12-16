import type {
  Paginated,
  ReceivedSubmission,
  ReceivedSubmissionListItem,
  ReviewInput,
  SessionUser,
  SubmissionInput,
  SubmissionListQuery,
} from '@wta/shared';
import { endOfWeek } from '@wta/shared';
import { conflict, notFound } from '../../lib/errors.ts';
import type { SendLater } from '../../lib/mail-sender.ts';
import type { CohortsService } from '../cohorts/cohorts.service.ts';
import { canManage, managedTeacherId } from '../courses/course-access.ts';
import type { Notify } from '../notifications/notifications.service.ts';
import { toSubmission } from './submission.mapper.ts';
import type { SubmissionsRepository } from './submissions.repository.ts';

type Row = NonNullable<Awaited<ReturnType<SubmissionsRepository['find']>>>;

const courseOf = ({ lesson }: Row) => lesson.module.course;

const toListItem = (row: Row): ReceivedSubmissionListItem => ({
  id: row.id,
  studentName: row.enrollment.user.profile?.displayName ?? '',
  lessonTitle: row.lesson.title,
  course: { id: courseOf(row).id, title: courseOf(row).title },
  status: row.status,
  submittedAt: row.submittedAt.toISOString(),
});

interface SubmissionsServiceDeps {
  repository: SubmissionsRepository;
  cohorts: CohortsService;
  sendLater: SendLater;
  notify: Notify;
  webOrigin: string;
}

export function createSubmissionsService(deps: SubmissionsServiceDeps) {
  const { repository, cohorts, sendLater, notify, webOrigin } = deps;

  async function requireManageable(user: SessionUser, id: string) {
    const submission = await repository.find(id);
    if (!submission || !canManage(user, courseOf(submission))) throw notFound('Submission');
    return submission;
  }

  async function toReceived(row: Row): Promise<ReceivedSubmission> {
    const { id, lesson, enrollment, ...submission } = row;
    const start =
      lesson.dueWeek === null
        ? null
        : await cohorts.findStart(enrollment.userId, lesson.module.course.id);
    return {
      ...toSubmission(submission),
      ...toListItem(row),
      id,
      task: lesson.task,
      dueOn: start && lesson.dueWeek ? endOfWeek(start, lesson.dueWeek) : null,
    };
  }

  return {
    async submit(userId: string, lessonId: string, input: SubmissionInput): Promise<void> {
      const enrollment = await repository.findEnrollment(userId, lessonId);
      if (!enrollment) throw notFound('Assignment');
      if (!(await repository.save(enrollment.id, lessonId, input))) {
        throw conflict('Your work is already accepted.');
      }
    },

    async list(
      user: SessionUser,
      query: SubmissionListQuery,
    ): Promise<Paginated<ReceivedSubmissionListItem>> {
      const [rows, total] = await repository.list(query, managedTeacherId(user));
      return { items: rows.map(toListItem), page: query.page, pageSize: query.pageSize, total };
    },

    get: async (user: SessionUser, id: string): Promise<ReceivedSubmission> =>
      toReceived(await requireManageable(user, id)),

    async review(user: SessionUser, id: string, input: ReviewInput): Promise<ReceivedSubmission> {
      await requireManageable(user, id);
      if (!(await repository.review(id, input))) {
        throw conflict(
          'The student has changed this work. Reload the page to see the new version.',
        );
      }
      const reviewed = await requireManageable(user, id);
      const accepted = input.status === 'ACCEPTED';
      const link = `/dashboard/courses/${courseOf(reviewed).id}/lessons/${reviewed.lesson.id}`;
      await notify([reviewed.enrollment.userId], {
        type: accepted ? 'WORK_ACCEPTED' : 'WORK_CHANGES_REQUESTED',
        subject: reviewed.lesson.title,
        link,
      });
      sendLater({ submissionId: id }, () => [
        {
          to: reviewed.enrollment.user.email,
          subject: `${accepted ? 'Accepted' : 'An answer to your work'}: ${reviewed.lesson.title}`,
          text: [
            accepted
              ? `Your work for "${reviewed.lesson.title}" in "${courseOf(reviewed).title}" is accepted.`
              : `Your teacher has read your work for "${reviewed.lesson.title}" in "${courseOf(reviewed).title}" and suggests some changes.`,
            'Read the answer next to the task:',
            `${webOrigin}${link}`,
          ].join('\n\n'),
        },
      ]);
      return toReceived(reviewed);
    },
  };
}

export type SubmissionsService = ReturnType<typeof createSubmissionsService>;
