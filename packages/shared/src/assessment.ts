import { z } from './zod.ts';
import type { CourseCard } from './courses.ts';

/** The five dimensions, in the order of the sections. */
export const DIMENSIONS = ['logic', 'analysis', 'creativity', 'detail', 'collaboration'] as const;
export type Dimension = (typeof DIMENSIONS)[number];

export const INTERESTS = ['people', 'data', 'systems', 'visuals', 'words'] as const;
export type Interest = (typeof INTERESTS)[number];

export const ASSESSMENT_SCALES = [...DIMENSIONS, ...INTERESTS] as const;
export type AssessmentScale = (typeof ASSESSMENT_SCALES)[number];

export const ASSESSMENT_SECTIONS = [...DIMENSIONS, 'interests'] as const;
export type AssessmentSection = (typeof ASSESSMENT_SECTIONS)[number];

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

/** In the order of ASSESSMENT_SECTIONS. */
export interface AssessmentQuestion {
  id: string;
  section: AssessmentSection;
  text: string;
  options: { id: string; text: string }[];
}

export interface AssessmentAttempt {
  id: string;
  answers: AssessmentAnswers;
}

export interface AssessmentScore<Id extends string = string> {
  id: Id;
  title: string;
  text: string;
  /** 0 to 100: the share of the points that the answers could have given. */
  score: number;
}

export interface RecommendedPath {
  slug: string;
  title: string;
  summary: string;
  /** 0 to 100: how closely the answers fit the path's profile. Absent in results of the first version. */
  match?: number;
  reasons: { title: string; text: string }[];
  /** Where to begin learning, in order. */
  steps: string[];
  /** The newest published course on the path. */
  course: CourseCard | null;
}

export interface AssessmentResult {
  /** All five in the order of DIMENSIONS. Empty in results of the first version of the questions. */
  dimensions: AssessmentScore<Dimension>[];
  /** All five in the order of INTERESTS, or empty like `dimensions`. */
  interests: AssessmentScore<Interest>[];
  /** Only in results of the first version: the qualities chosen most often. */
  strengths: { title: string; picks: number; chances: number }[];
  /** Best match first. */
  paths: RecommendedPath[];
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
    paths: { slug: string; title: string; match?: number }[];
  }[];
}
