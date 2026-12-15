import type { CourseCard } from './courses.ts';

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
    lessons: { id: string; title: string; durationMinutes: number; completed: boolean }[];
  }[];
}

export interface LessonContent {
  id: string;
  title: string;
  content: string;
  videoUrl: string;
  task: string;
  durationMinutes: number;
}
