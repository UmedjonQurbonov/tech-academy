import type { AcademyStats } from '@wta/shared';
import { toDay } from '../../lib/day.ts';
import { questions } from '../assessment/questionnaire.ts';
import type { StatsRepository } from './stats.repository.ts';

interface StatsDeps {
  repository: StatsRepository;
  mentor: { available: boolean; perStudent: number; dailyTotal: number };
}

export const createStatsService = ({ repository, mentor }: StatsDeps) => ({
  async get(): Promise<AcademyStats> {
    const [users, active, liveCohorts, pending, waiting, assessments, readers, courses] =
      await Promise.all([
        repository.countUsers(),
        repository.countActiveStudents(),
        repository.countLiveCohorts(),
        repository.countPending(),
        repository.listWaiting(),
        repository.countAssessments(),
        repository.countReaders(),
        repository.countCourses(),
      ]);
    const [events, months, cohorts, mentorUse, careerPaths, readingRoom, demo] = await Promise.all([
      repository.findEvents(),
      repository.countByMonth(),
      repository.listCohortSeats(),
      repository.countMentorUse(),
      repository.countCareerPaths(),
      repository.findReadingRoom(),
      repository.countDemo(),
    ]);
    return {
      users,
      students: { active, liveCohorts },
      applications: {
        pending,
        waiting: waiting.map(({ user, cohort, createdAt, ...application }) => ({
          ...application,
          name: user.profile?.displayName ?? '',
          courseTitle: cohort.course.title,
          startsOn: toDay(cohort.startsOn),
          createdAt: createdAt.toISOString(),
        })),
      },
      assessments,
      readers,
      courses,
      events: {
        ...events,
        next: events.next && { ...events.next, startsAt: events.next.startsAt.toISOString() },
      },
      months,
      cohorts: cohorts.map((cohort) => ({ ...cohort, startsOn: toDay(cohort.startsOn) })),
      mentor: { ...mentor, ...mentorUse },
      questionBank: { questions: questions.length, careerPaths },
      readingRoom,
      demo,
    };
  },
});

export type StatsService = ReturnType<typeof createStatsService>;
