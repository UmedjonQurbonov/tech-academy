import type { Db } from '../../lib/prisma.ts';
import { submissionSelect } from '../submissions/submission.mapper.ts';
import { courseCardSelect, outlineSelect } from './course.mapper.ts';

export const createLearningRepository = (db: Db) => ({
  findPublishedCourse: (courseId: string) =>
    db.course.findFirst({ where: { id: courseId, status: 'PUBLISHED' }, select: { id: true } }),

  /** Enrolling twice is harmless: the unique index keeps the first enrollment. */
  enroll: (userId: string, courseId: string) =>
    db.enrollment.createMany({ data: { userId, courseId }, skipDuplicates: true }),

  isEnrolled: async (userId: string, courseId: string) =>
    (await db.enrollment.count({ where: { userId, courseId } })) > 0,

  listEnrollments: (userId: string) =>
    db.enrollment.findMany({
      where: { userId },
      select: {
        course: { select: { ...courseCardSelect, modules: outlineSelect } },
        progress: { select: { lessonId: true } },
      },
      orderBy: [{ lastActivityAt: 'desc' }, { id: 'desc' }],
    }),

  findEnrollment: (userId: string, courseId: string) =>
    db.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: {
        course: {
          select: {
            id: true,
            slug: true,
            title: true,
            isDemo: true,
            lessonCount: true,
            modules: outlineSelect,
          },
        },
        progress: { select: { lessonId: true } },
        submissions: { select: { lessonId: true, status: true } },
      },
    }),

  /** The lesson, only if this user is enrolled in the course it belongs to. */
  findLesson: (userId: string, courseId: string, lessonId: string) =>
    db.lesson.findFirst({
      where: { id: lessonId, module: { courseId, course: { enrollments: { some: { userId } } } } },
      omit: { moduleId: true, position: true },
      include: { submissions: { where: { enrollment: { userId } }, select: submissionSelect } },
    }),

  findEnrollmentByLesson: (userId: string, lessonId: string) =>
    db.enrollment.findFirst({
      where: { userId, course: { modules: { some: { lessons: { some: { id: lessonId } } } } } },
      select: { id: true },
    }),

  setCompleted: (enrollmentId: string, lessonId: string, completed: boolean) =>
    db.$transaction([
      completed
        ? db.lessonProgress.createMany({ data: { enrollmentId, lessonId }, skipDuplicates: true })
        : db.lessonProgress.deleteMany({ where: { enrollmentId, lessonId } }),
      db.enrollment.update({ where: { id: enrollmentId }, data: { lastActivityAt: new Date() } }),
    ]),
});

export type LearningRepository = ReturnType<typeof createLearningRepository>;
