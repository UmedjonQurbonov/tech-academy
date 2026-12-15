import type {
  CourseCard,
  CourseDetail,
  CourseListQuery,
  CourseProgress,
  LearningCourse,
  LessonContent,
  Paginated,
} from '@wta/shared';
import { endOfWeek } from '@wta/shared';
import { notFound } from '../../lib/errors.ts';
import type { CohortsService } from '../cohorts/cohorts.service.ts';
import { toSubmission } from '../submissions/submission.mapper.ts';
import type { CatalogRepository } from './catalog.repository.ts';
import { toCourseCard } from './course.mapper.ts';
import type { LearningRepository } from './learning.repository.ts';
import { readMaterials } from './materials.ts';
import { summariseProgress } from './progress.ts';

const lessonIds = (progress: { lessonId: string }[]) => new Set(progress.map((p) => p.lessonId));

export const createCoursesService = (
  catalog: CatalogRepository,
  learning: LearningRepository,
  cohorts: CohortsService,
) => ({
  async list(query: CourseListQuery): Promise<Paginated<CourseCard>> {
    const [courses, total] = await catalog.listPublished(query);
    return { items: courses.map(toCourseCard), page: query.page, pageSize: query.pageSize, total };
  },

  async getPublished(slug: string, userId: string | undefined): Promise<CourseDetail> {
    const course = await catalog.findPublished(slug);
    if (!course) throw notFound('Course');
    const { description, outcomes, modules, ...card } = course;
    const [open, enrolled, application] = await Promise.all([
      cohorts.listAccepting(course.id),
      userId ? learning.isEnrolled(userId, course.id) : false,
      userId ? cohorts.findApplication(userId, course.id) : null,
    ]);
    return {
      ...toCourseCard(card),
      description,
      outcomes,
      // A module being prepared by the teacher has nothing to show yet.
      modules: modules.filter((module) => module.lessons.length > 0),
      teacher: {
        headline: course.teacher.profile?.headline ?? '',
        bio: course.teacher.profile?.teacherBio ?? '',
      },
      cohorts: open,
      enrolled,
      application,
    };
  },

  async enroll(userId: string, courseId: string): Promise<void> {
    if (!(await learning.findPublishedCourse(courseId))) throw notFound('Course');
    await learning.enroll(userId, courseId);
  },

  async listMine(userId: string): Promise<CourseProgress[]> {
    const enrollments = await learning.listEnrollments(userId);
    return enrollments.map(({ course: { modules, ...card }, progress }) => ({
      course: toCourseCard(card),
      ...summariseProgress({ modules }, lessonIds(progress)),
    }));
  },

  /** Also works for archived courses: closing enrollment must not lock current students out. */
  async getLearning(userId: string, courseId: string): Promise<LearningCourse> {
    const enrollment = await learning.findEnrollment(userId, courseId);
    if (!enrollment) throw notFound('Course');
    const { course, progress, submissions } = enrollment;
    const completedIds = lessonIds(progress);
    const submitted = new Map(submissions.map(({ lessonId, status }) => [lessonId, status]));
    return {
      ...course,
      ...summariseProgress(course, completedIds),
      modules: course.modules
        .filter((module) => module.lessons.length > 0)
        .map((module) => ({
          ...module,
          lessons: module.lessons.map((lesson) => ({
            ...lesson,
            completed: completedIds.has(lesson.id),
            submission: submitted.get(lesson.id) ?? null,
          })),
        })),
    };
  },

  async getLesson(userId: string, courseId: string, lessonId: string): Promise<LessonContent> {
    const lesson = await learning.findLesson(userId, courseId, lessonId);
    if (!lesson) throw notFound('Lesson');
    const { dueWeek, materials, submissions, videoUrl, ...content } = lesson;
    const start = dueWeek === null ? null : await cohorts.findStart(userId, courseId);
    return {
      ...content,
      videoUrl: videoUrl ?? '',
      materials: readMaterials(materials),
      dueOn: start && dueWeek ? endOfWeek(start, dueWeek) : null,
      submission: submissions[0] ? toSubmission(submissions[0]) : null,
    };
  },

  async setLessonCompleted(userId: string, lessonId: string, completed: boolean): Promise<void> {
    const enrollment = await learning.findEnrollmentByLesson(userId, lessonId);
    if (!enrollment) throw notFound('Lesson');
    await learning.setCompleted(enrollment.id, lessonId, completed);
  },
});

export type CoursesService = ReturnType<typeof createCoursesService>;
