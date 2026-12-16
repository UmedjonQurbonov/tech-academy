import type {
  CohortApplicationInput,
  CohortApplicationStatus,
  CohortCard,
  CohortDecision,
  CohortInput,
  CohortStatus,
  ManagedCohort,
  ManagedCohortQuery,
  MyCohort,
  NewCohortInput,
  Paginated,
  ReceivedCohortApplication,
  SessionUser,
} from '@wta/shared';
import { toDay, today } from '../../lib/day.ts';
import { conflict, notFound } from '../../lib/errors.ts';
import type { SendLater } from '../../lib/mail-sender.ts';
import type { Notify } from '../notifications/notifications.service.ts';
import { canManage, managedTeacherId } from '../courses/course-access.ts';
import { isAccepting, isOver, toCohortCard, toDays, toMyCohort } from './cohort.mapper.ts';
import type { CohortEditor, CohortsRepository, ManagedCohortRow } from './cohorts.repository.ts';

const count = ({ applications }: ManagedCohortRow, status: CohortApplicationStatus) =>
  applications.filter((application) => application.status === status).length;

function toManaged(row: ManagedCohortRow): ManagedCohort {
  const { course, applications, ...cohort } = row;
  const { id, slug, title, isDemo } = course;
  return {
    ...cohort,
    ...toDays(cohort),
    course: { id, slug, title, isDemo },
    hasApplications: applications.length > 0,
    pendingCount: count(row, 'PENDING'),
    approvedCount: count(row, 'APPROVED'),
  };
}

const longDay = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

const describeCohort = ({ startsOn, weeks, schedule }: ManagedCohortRow) =>
  [
    `First day: ${longDay.format(startsOn)}`,
    `Length: ${weeks} ${weeks === 1 ? 'week' : 'weeks'}`,
    schedule && `Meetings: ${schedule}`,
  ]
    .filter(Boolean)
    .join('\n');

/** What matters more: a seat, then a pending application, then a refusal. */
const rank: Record<CohortApplicationStatus, number> = { APPROVED: 0, PENDING: 1, DECLINED: 2 };

interface CohortsServiceDeps {
  repository: CohortsRepository;
  sendLater: SendLater;
  notify: Notify;
  webOrigin: string;
}

export function createCohortsService(deps: CohortsServiceDeps) {
  const { repository, sendLater, notify, webOrigin } = deps;

  const edit = <T>(
    cohortId: string,
    work: (editor: CohortEditor, cohort: ManagedCohortRow) => Promise<T>,
  ) =>
    repository.edit(cohortId, async (editor) => {
      const cohort = await editor.read();
      if (!cohort) throw notFound('Cohort');
      return work(editor, cohort);
    });

  /** Someone else's cohort is "not found", as someone else's course is. */
  const manage = <T>(
    user: SessionUser,
    cohortId: string,
    work: (editor: CohortEditor, cohort: ManagedCohortRow) => Promise<T>,
  ) =>
    edit(cohortId, (editor, cohort) => {
      if (!canManage(user, cohort.course)) throw notFound('Cohort');
      return work(editor, cohort);
    });

  async function requireManageable(user: SessionUser, cohortId: string) {
    const cohort = await repository.find(cohortId);
    if (!cohort || !canManage(user, cohort.course)) throw notFound('Cohort');
    return cohort;
  }

  const writeToApplicants = (
    cohort: ManagedCohortRow,
    statuses: CohortApplicationStatus[],
    type: 'COHORT_CHANGED' | 'COHORT_CANCELLED',
    subject: string,
    paragraphs: string[],
  ) =>
    sendLater({ cohortId: cohort.id }, async () => {
      const applicants = await repository.listApplicants(cohort.id, statuses);
      await notify(
        applicants.map(({ id }) => id),
        { type, subject: cohort.course.title, link: '/dashboard/courses' },
      );
      return applicants.map(({ email }) => ({
        to: email,
        subject,
        text: [...paragraphs, `${webOrigin}/dashboard/courses`].join('\n\n'),
      }));
    });

  return {
    /** For the page of a published course. */
    listAccepting: async (courseId: string): Promise<CohortCard[]> =>
      (await repository.listAccepting(courseId)).map(toCohortCard),

    /** The visitor's application to a cohort of the course that is neither over nor cancelled. */
    async findApplication(userId: string, courseId: string): Promise<MyCohort | null> {
      const applications = await repository.listMine(userId, courseId);
      const [current] = applications
        .filter(({ cohort }) => cohort.status !== 'CANCELLED' && !isOver(cohort))
        .sort((a, b) => rank[a.status] - rank[b.status]);
      return current ? toMyCohort(current) : null;
    },

    listMine: async (userId: string): Promise<MyCohort[]> =>
      (await repository.listMine(userId)).map(toMyCohort),

    /** The first day of the cohort this person studies the course with, if there is one. */
    async findStart(userId: string, courseId: string): Promise<string | null> {
      const cohort = await repository.findStudying(userId, courseId);
      return cohort && toDay(cohort.startsOn);
    },

    apply: (userId: string, cohortId: string, input: CohortApplicationInput): Promise<void> =>
      edit(cohortId, async (editor, cohort) => {
        if (cohort.course.status !== 'PUBLISHED' || !isAccepting(cohort)) {
          throw conflict('This cohort no longer accepts applications.');
        }
        if (await editor.hasApplied(userId)) {
          throw conflict('You have already applied to this cohort.');
        }
        const own = await editor.listOwn(userId, cohort.course.id);
        if (own.some((application) => !isOver(application.cohort))) {
          throw conflict('You have already applied to another cohort of this course.');
        }
        if (cohort.capacity !== null && count(cohort, 'APPROVED') >= cohort.capacity) {
          throw conflict('All seats in this cohort are taken.');
        }
        await editor.apply(userId, input);
      }),

    /** Also gives up a seat. The course itself stays with the student. */
    async withdraw(userId: string, cohortId: string): Promise<void> {
      const { count: removed } = await repository.withdraw(cohortId, userId);
      if (removed === 0) throw notFound('Application');
    },

    async listManaged(
      user: SessionUser,
      query: ManagedCohortQuery,
    ): Promise<Paginated<ManagedCohort>> {
      const [cohorts, total] = await repository.listManaged(query, managedTeacherId(user));
      return { items: cohorts.map(toManaged), page: query.page, pageSize: query.pageSize, total };
    },

    countPending: (user: SessionUser): Promise<number> =>
      repository.countPending(managedTeacherId(user)),

    getManaged: async (user: SessionUser, cohortId: string): Promise<ManagedCohort> =>
      toManaged(await requireManageable(user, cohortId)),

    async create(user: SessionUser, input: NewCohortInput): Promise<ManagedCohort> {
      const course = await repository.findCourse(input.courseId);
      if (!course || !canManage(user, course)) throw notFound('Course');
      return toManaged(await repository.create(input));
    },

    async update(user: SessionUser, cohortId: string, input: CohortInput): Promise<ManagedCohort> {
      const { before, after } = await manage(user, cohortId, async (editor, cohort) => {
        if (cohort.status === 'CANCELLED') throw conflict('A cancelled cohort cannot be changed.');
        const moved = input.startsOn !== toDay(cohort.startsOn);
        if (cohort.status === 'OPEN' && moved && input.startsOn < toDay(today())) {
          throw conflict('Choose a first day that is not in the past.');
        }
        const approved = count(cohort, 'APPROVED');
        if (input.capacity !== null && input.capacity < approved) {
          throw conflict(`${approved} people already have a seat.`);
        }
        return { before: cohort, after: await editor.update(input) };
      });
      const replanned = describeCohort(before) !== describeCohort(after);
      if ((replanned || before.meetingUrl !== after.meetingUrl) && !isOver(after)) {
        writeToApplicants(
          after,
          replanned ? ['PENDING', 'APPROVED'] : ['APPROVED'],
          'COHORT_CHANGED',
          `Changed: your cohort of ${after.course.title}`,
          [
            replanned
              ? `The plan of your cohort of "${after.course.title}" has changed.`
              : `The meeting link of your cohort of "${after.course.title}" has changed.`,
            describeCohort(after),
            'You can see the details, or give up your place, on the page with your courses:',
          ],
        );
      }
      return toManaged(after);
    },

    async setStatus(user: SessionUser, cohortId: string, status: CohortStatus) {
      const { before, after } = await manage(user, cohortId, async (editor, cohort) => {
        if (cohort.status === 'CANCELLED') throw conflict('This cohort is cancelled.');
        if (status === 'OPEN') {
          if (cohort.course.status !== 'PUBLISHED') throw conflict('Publish the course first.');
          if (cohort.startsOn < today()) {
            throw conflict('Choose a first day that is not in the past.');
          }
        }
        if (status === 'CANCELLED' && isOver(cohort)) throw conflict('This cohort is over.');
        return { before: cohort, after: await editor.setStatus(status) };
      });
      if (after.status === 'CANCELLED' && before.status !== 'CANCELLED') {
        writeToApplicants(
          after,
          ['PENDING', 'APPROVED'],
          'COHORT_CANCELLED',
          `Cancelled: your cohort of ${after.course.title}`,
          [
            `The cohort of "${after.course.title}" that was planned for ${longDay.format(after.startsOn)} will not take place.`,
            'We are sorry. If you are enrolled in the course, its lessons stay open to you:',
          ],
        );
      }
      return toManaged(after);
    },

    remove: (user: SessionUser, cohortId: string): Promise<void> =>
      manage(user, cohortId, async (editor) => {
        if (await editor.hasApplications()) {
          throw conflict('People have applied to this cohort. Cancel it instead.');
        }
        await editor.remove();
      }),

    async listApplications(
      user: SessionUser,
      cohortId: string,
      query: Pick<Paginated<0>, 'page' | 'pageSize'>,
    ): Promise<Paginated<ReceivedCohortApplication>> {
      await requireManageable(user, cohortId);
      const [applications, total] = await repository.listApplications(cohortId, query);
      const items = applications.map(({ user: applicant, createdAt, ...application }) => ({
        ...application,
        createdAt: createdAt.toISOString(),
        name: applicant.profile?.displayName ?? '',
        email: applicant.email,
      }));
      return { items, ...query, total };
    },

    /** An approved student is enrolled in the course, so that its lessons open at once. */
    async decide(
      user: SessionUser,
      cohortId: string,
      applicationId: string,
      status: CohortDecision,
    ): Promise<ManagedCohort> {
      const { cohort, student } = await manage(user, cohortId, async (editor, current) => {
        if (current.status === 'CANCELLED') throw conflict('This cohort is cancelled.');
        const application = await editor.findApplication(applicationId);
        if (!application) throw notFound('Application');
        if (application.status === status) return { cohort: current, student: null };
        if (status === 'APPROVED') {
          if (current.capacity !== null && count(current, 'APPROVED') >= current.capacity) {
            throw conflict('All seats in this cohort are taken.');
          }
          await editor.enroll(application.userId, current.course.id);
        }
        // The student may have withdrawn the application a moment ago.
        if ((await editor.decide(applicationId, status)).count === 0) throw notFound('Application');
        return {
          cohort: (await editor.read()) ?? current,
          student: { id: application.userId, email: application.user.email },
        };
      });
      if (student) {
        const { title, slug } = cohort.course;
        const mail =
          status === 'APPROVED'
            ? {
                subject: `You have a place: ${title}`,
                text: [
                  `Your application to the cohort of "${title}" is approved.`,
                  describeCohort(cohort),
                  'Your lessons are already open, and the meeting link appears on the same page:',
                  `${webOrigin}/dashboard/courses`,
                ],
              }
            : {
                subject: `Your application: ${title}`,
                text: [
                  `The teacher could not offer you a place in the cohort of "${title}" that starts on ${longDay.format(cohort.startsOn)}.`,
                  'This says nothing about your abilities. You can take the course at your own pace or apply to another cohort:',
                  `${webOrigin}/courses/${slug}`,
                ],
              };
        sendLater({ cohortId }, async () => {
          await notify([student.id], {
            type: status === 'APPROVED' ? 'COHORT_APPROVED' : 'COHORT_DECLINED',
            subject: title,
            link: status === 'APPROVED' ? '/dashboard/courses' : `/courses/${slug}`,
          });
          return [{ ...mail, to: student.email, text: mail.text.join('\n\n') }];
        });
      }
      return toManaged(cohort);
    },
  };
}

export type CohortsService = ReturnType<typeof createCohortsService>;
