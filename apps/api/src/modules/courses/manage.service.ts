import type {
  CourseInput,
  LessonInput,
  ManagedCourse,
  ManagedCoursePage,
  ManagedCourseQuery,
  ManagedLesson,
  SessionUser,
} from '@wta/shared';
import { conflict, invalid, notFound } from '../../lib/errors.ts';
import { uniqueSlug } from '../../lib/slug.ts';
import { canManage, managedTeacherId } from './course-access.ts';
import { readMaterials } from './materials.ts';
import type { CourseEditor, ManagedCourseRow, ManageRepository } from './manage.repository.ts';

/** What students rely on. Checked when publishing and after every later change. */
function missingForPublication(course: ManagedCourseRow): string[] {
  const missing: string[] = [];
  if (!course.description) missing.push('a description');
  if (course.outcomes.length === 0) missing.push('at least one learning outcome');
  if (course.lessonCount === 0) missing.push('at least one lesson');
  return missing;
}

function toManagedCourse(row: ManagedCourseRow): ManagedCourse {
  const { teacher, teacherId, publishedAt, _count, ...course } = row;
  return {
    ...course,
    teacherName: teacher.profile?.displayName ?? '',
    studentCount: _count.enrollments,
  };
}

function requireFound({ count }: { count: number }, what: string) {
  if (count === 0) throw notFound(what);
}

export function createManageService(repository: ManageRepository) {
  async function requireCareerPath(id: string) {
    if (!(await repository.careerPathExists(id))) {
      const message = 'Choose a career path from the list.';
      throw invalid('careerPathId', message);
    }
  }

  /**
   * The one way to change a course: checks the owner, applies the change, refreshes the totals and
   * refuses a result that would leave students with an incomplete published course.
   */
  const edit = (
    user: SessionUser,
    courseId: string,
    change: (editor: CourseEditor, course: ManagedCourseRow) => Promise<unknown>,
  ): Promise<ManagedCourse> =>
    repository.edit(courseId, async (editor) => {
      const course = await editor.read();
      if (!course || !canManage(user, course)) throw notFound('Course');
      await change(editor, course);
      await editor.refreshTotals();
      const updated = await editor.read();
      if (!updated) throw notFound('Course');
      const missing = missingForPublication(updated);
      if (updated.status !== 'DRAFT' && missing.length > 0) {
        throw conflict(`A published course needs ${missing.join(', ')}.`);
      }
      return toManagedCourse(updated);
    });

  /** Someone else's course is "not found", so ids reveal nothing about other teachers' drafts. */
  async function requireManageable(user: SessionUser, courseId: string) {
    const course = await repository.find(courseId);
    if (!course || !canManage(user, course)) throw notFound('Course');
    return course;
  }

  return {
    async list(user: SessionUser, query: ManagedCourseQuery): Promise<ManagedCoursePage> {
      const [courses, total] = await repository.list(query, managedTeacherId(user));
      const items = courses.map(({ teacher, _count, updatedAt, ...course }) => ({
        ...course,
        teacherName: teacher.profile?.displayName ?? '',
        studentCount: _count.enrollments,
        updatedAt: updatedAt.toISOString(),
      }));
      return { items, page: query.page, pageSize: query.pageSize, total };
    },

    async get(user: SessionUser, courseId: string): Promise<ManagedCourse> {
      return toManagedCourse(await requireManageable(user, courseId));
    },

    async create(user: SessionUser, input: CourseInput): Promise<ManagedCourse> {
      await requireCareerPath(input.careerPathId);
      const slug = await uniqueSlug(input.title, 'course', repository.slugExists);
      return toManagedCourse(await repository.create(input, slug, user.id));
    },

    async update(user: SessionUser, courseId: string, input: CourseInput) {
      await requireCareerPath(input.careerPathId);
      return edit(user, courseId, (editor) => editor.update(input));
    },

    setStatus: (user: SessionUser, courseId: string, status: 'PUBLISHED' | 'ARCHIVED') =>
      edit(user, courseId, (editor, course) => {
        if (status === 'ARCHIVED' && course.status === 'DRAFT') {
          throw conflict('Only a published course can be archived. Delete the draft instead.');
        }
        // Publishing again after an archive must not move an old course to the top as "new".
        return editor.update({ status, publishedAt: course.publishedAt ?? new Date() });
      }),

    /** The cohorts and the work of its students follow the course. */
    async handOver(admin: SessionUser, courseId: string, email: string) {
      const teacher = await repository.findTeacher(email);
      if (!teacher) {
        const message = 'No teacher has this email. Give the person the role of a teacher first.';
        throw invalid('email', message);
      }
      return edit(admin, courseId, (editor) => editor.update({ teacherId: teacher.id }));
    },

    /** Only drafts: once published, a course may have students whose progress would vanish. */
    remove: (user: SessionUser, courseId: string): Promise<void> =>
      repository.edit(courseId, async (editor) => {
        const course = await editor.read();
        if (!course || !canManage(user, course)) throw notFound('Course');
        if (course.status !== 'DRAFT')
          throw conflict('Only drafts can be deleted. Archive it instead.');
        await editor.remove();
      }),

    addModule: (user: SessionUser, courseId: string, title: string) =>
      edit(user, courseId, (editor) => editor.addModule(title)),

    renameModule: (user: SessionUser, courseId: string, moduleId: string, title: string) =>
      edit(user, courseId, async (editor) =>
        requireFound(await editor.renameModule(moduleId, title), 'Module'),
      ),

    removeModule: (user: SessionUser, courseId: string, moduleId: string) =>
      edit(user, courseId, async (editor) =>
        requireFound(await editor.removeModule(moduleId), 'Module'),
      ),

    orderModules: (user: SessionUser, courseId: string, ids: string[]) =>
      edit(user, courseId, async (editor) => {
        for (const [index, id] of ids.entries()) {
          requireFound(await editor.setModulePosition(id, index + 1), 'Module');
        }
      }),

    async getLesson(user: SessionUser, courseId: string, id: string): Promise<ManagedLesson> {
      await requireManageable(user, courseId);
      const lesson = await repository.findLesson(courseId, id);
      if (!lesson) throw notFound('Lesson');
      return {
        ...lesson,
        videoUrl: lesson.videoUrl ?? '',
        materials: readMaterials(lesson.materials),
      };
    },

    addLesson: (user: SessionUser, courseId: string, moduleId: string, input: LessonInput) =>
      edit(user, courseId, async (editor) => {
        if (!(await editor.hasModule(moduleId))) throw notFound('Module');
        await editor.addLesson(moduleId, input);
      }),

    updateLesson: (user: SessionUser, courseId: string, id: string, input: LessonInput) =>
      edit(user, courseId, async (editor) =>
        requireFound(await editor.updateLesson(id, input), 'Lesson'),
      ),

    removeLesson: (user: SessionUser, courseId: string, id: string) =>
      edit(user, courseId, async (editor) => requireFound(await editor.removeLesson(id), 'Lesson')),

    orderLessons: (user: SessionUser, courseId: string, moduleId: string, ids: string[]) =>
      edit(user, courseId, async (editor) => {
        for (const [index, id] of ids.entries()) {
          requireFound(await editor.setLessonPosition(moduleId, id, index + 1), 'Lesson');
        }
      }),
  };
}

export type ManageService = ReturnType<typeof createManageService>;
