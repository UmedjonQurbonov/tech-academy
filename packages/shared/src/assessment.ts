import { z } from 'zod';
import type { CourseCard } from './courses.ts';

/** What the assessment looks at. The order also settles ties. */
export const TRAITS = [
  'logic',
  'analysis',
  'creativity',
  'detail',
  'communication',
  'organisation',
  'people',
  'data',
  'systems',
  'visuals',
  'words',
] as const;
export type Trait = (typeof TRAITS)[number];

const idSchema = z.string().min(1).max(40);

/** Question id -> option id. */
export const answersSchema = z
  .record(idSchema, idSchema)
  .refine((answers) => Object.keys(answers).length <= 100, 'Too many answers.');
export type AssessmentAnswers = z.infer<typeof answersSchema>;

export const startAttemptSchema = z.object({ answers: answersSchema.default({}) });
export const previewSchema = z.object({ answers: answersSchema });
export const answerSchema = z.object({ questionId: idSchema, optionId: idSchema });
export type AnswerInput = z.infer<typeof answerSchema>;

export interface AssessmentQuestion {
  id: string;
  text: string;
  options: { id: string; text: string }[];
}

export interface AssessmentAttempt {
  id: string;
  answers: AssessmentAnswers;
}

export interface AssessmentStrength {
  trait: Trait;
  title: string;
  description: string;
  /** Chosen in `picks` of the `chances` questions that offered it. */
  picks: number;
  chances: number;
}

export interface RecommendedPath {
  slug: string;
  title: string;
  summary: string;
  skills: string[];
  reasons: { title: string; text: string }[];
}

export interface AssessmentResult {
  /** Strongest first. */
  strengths: AssessmentStrength[];
  /** Best match first. */
  paths: RecommendedPath[];
  /** Published courses on the recommended paths. */
  courses: CourseCard[];
}

export interface SavedAssessmentResult extends AssessmentResult {
  id: string;
  completedAt: string;
}

export interface AssessmentOverview {
  questionCount: number;
  /** Answers given in the unfinished attempt, 0 if there is none. */
  answeredCount: number;
  /** Newest first. */
  history: {
    id: string;
    completedAt: string;
    paths: { slug: string; title: string }[];
  }[];
}
