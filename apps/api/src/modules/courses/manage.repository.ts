import type { CourseInput, LessonInput, ManagedCourseQuery } from '@wta/shared';
import type { Prisma } from '../../generated/prisma/client.ts';
import type { Db } from '../../lib/prisma.ts';
import { outlineSelect } from './course.mapper.ts';

const teacherSelect = { select: { profile: { select: { displayName: true } } } } as const;

const managedSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  description: true,
  outcomes: true,
  level: true,
  format: true,
  status: true,
  isDemo: true,
  lessonCount: true,
  durationMinutes: true,
  publishedAt: true,
  careerPathId: true,
  teacherId: true,
  teacher: teacherSelect,
  modules: outlineSelect,
  _count: { select: { enrollments: true } },
} satisfies Prisma.CourseSelect;

const lessonData = ({ videoUrl, ...lesson }: LessonInput) => ({
  ...lesson,
  videoUrl: videoUrl || null,
});

/** Changes to one course. Every query is limited to that course, whatever ids the client sends. */
function createCourseEditor(tx: Prisma.TransactionClient, courseId: string) {
  const nextPosition = (last: { _max: { position: number | null } }) =>
    (last._max.position ?? 0) + 1;

  return {
    read: () => tx.course.findUnique({ where: { id: courseId }, select: managedSelect }),

    update: (data: Prisma.CourseUncheckedUpdateInput) =>
      tx.course.update({ where: { id: courseId }, data }),

    remove: () => tx.course.delete({ where: { id: courseId } }),

    async refreshTotals() {
      const { _count, _sum } = await tx.lesson.aggregate({
        where: { module: { courseId } },
        _count: true,
        _sum: { durationMinutes: true },
      });
      await tx.course.update({
        where: { id: courseId },
        data: { lessonCount: _count, durationMinutes: _sum.durationMinutes ?? 0 },
      });
    },

    async addModule(title: string) {
      const last = await tx.courseModule.aggregate({
        where: { courseId },
        _max: { position: true },
      });
      await tx.courseModule.create({ data: { courseId, title, position: nextPosition(last) } });
    },

    renameModule: (id: string, title: string) =>
      tx.courseModule.updateMany({ where: { id, courseId }, data: { title } }),

    removeModule: (id: string) => tx.courseModule.deleteMany({ where: { id, courseId } }),

    hasModule: async (id: string) => (await tx.courseModule.count({ where: { id, courseId } })) > 0,

    setModulePosition: (id: string, position: number) =>
      tx.courseModule.updateMany({ where: { id, courseId }, data: { position } }),

    async addLesson(moduleId: string, input: LessonInput) {
      const last = await tx.lesson.aggregate({ where: { moduleId }, _max: { position: true } });
      await tx.lesson.create({
        data: { ...lessonData(input), moduleId, position: nextPosition(last) },
      });
    },

    updateLesson: (id: string, input: LessonInput) =>
      tx.lesson.updateMany({ where: { id, module: { courseId } }, data: lessonData(input) }),

    removeLesson: (id: string) => tx.lesson.deleteMany({ where: { id, module: { courseId } } }),

    setLessonPosition: (moduleId: string, id: string, position: number) =>
      tx.lesson.updateMany({ where: { id, moduleId, module: { courseId } }, data: { position } }),
  };
}

export type CourseEditor = ReturnType<typeof createCourseEditor>;
export type ManagedCourseRow = Prisma.CourseGetPayload<{ select: typeof managedSelect }>;

export const createManageRepository = (db: Db) => ({
  list(query: ManagedCourseQuery, teacherId: string | undefined) {
    const where: Prisma.CourseWhereInput = {
      teacherId,
      status: query.status,
      title: query.search ? { contains: query.search, mode: 'insensitive' } : undefined,
    };
    return db.$transaction([
      db.course.findMany({
        where,
        select: {
          id: true,
          title: true,
          status: true,
          isDemo: true,
          lessonCount: true,
          updatedAt: true,
          teacher: teacherSelect,
          _count: { select: { enrollments: true } },
        },
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      db.course.count({ where }),
    ]);
  },

  find: (id: string) => db.course.findUnique({ where: { id }, select: managedSelect }),

  findLesson: (courseId: string, id: string) =>
    db.lesson.findFirst({ where: { id, module: { courseId } }, omit: { position: true } }),

  findTeacher: (email: string) =>
    db.user.findFirst({
      where: { email, status: 'ACTIVE', role: { in: ['TEACHER', 'ADMIN'] } },
      select: { id: true },
    }),

  careerPathExists: async (id: string) => (await db.careerPath.count({ where: { id } })) > 0,

  slugExists: async (slug: string) => (await db.course.count({ where: { slug } })) > 0,

  create: (input: CourseInput, slug: string, teacherId: string) =>
    db.course.create({ data: { ...input, slug, teacherId }, select: managedSelect }),

  /**
   * Runs changes in a transaction that holds the course row, so two editors cannot interleave.
   * An error thrown by `work` undoes everything it did.
   */
  edit: <T>(courseId: string, work: (editor: CourseEditor) => Promise<T>) =>
    db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM "Course" WHERE "id" = ${courseId}::uuid FOR UPDATE`;
      return work(createCourseEditor(tx, courseId));
    }),
});

export type ManageRepository = ReturnType<typeof createManageRepository>;
