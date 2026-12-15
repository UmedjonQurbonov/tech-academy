import type { CourseCard, LessonMaterial, LessonOutline } from './courses.ts';
import type { Submission, SubmissionStatus } from './submissions.ts';

export interface CourseProgress {
  course: CourseCard;
  completedLessons: number;
  /** The first lesson not completed yet, or null when the course is finished. */
  resumeLessonId: string | null;
}

export interface LearningCourse {
  id: string;
  slug: string;
  title: string;
  isDemo: boolean;
  lessonCount: number;
  completedLessons: number;
  resumeLessonId: string | null;
  modules: {
    id: string;
    title: string;
    lessons: (LessonOutline & {
      completed: boolean;
      /** null when the student has not handed in anything. */
      submission: SubmissionStatus | null;
    })[];
  }[];
}

export interface LessonContent {
  id: string;
  title: string;
  content: string;
  videoUrl: string;
  task: string;
  isAssignment: boolean;
  materials: LessonMaterial[];
  durationMinutes: number;
  /** When the task is due in the student's cohort. */
  dueOn: string | null;
  submission: Submission | null;
}
