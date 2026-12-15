import type { AssessmentAnswers } from '@wta/shared';
import { ASSESSMENT_SCALES } from '@wta/shared';
import { z } from 'zod';
import type { PathProfile } from './profiles.ts';
import { pathProfiles } from './profiles.ts';
import type { Question } from './questionnaire.ts';
import { questions } from './questionnaire.ts';

const PATHS = 3;
const REASONS = 2;

const percent = z.number().int().min(0).max(100);

/** Stored with a completed attempt. Titles and texts are looked up when it is shown. */
export const outcomeSchema = z.object({
  version: z.literal(2),
  /** One per scale, in the order of ASSESSMENT_SCALES. */
  scores: z.array(z.object({ scale: z.enum(ASSESSMENT_SCALES), score: percent })),
  /** Best match first. */
  paths: z.array(
    z.object({
      slug: z.string(),
      match: percent,
      reasons: z.array(z.object({ scale: z.enum(ASSESSMENT_SCALES), why: z.string() })),
    }),
  ),
});
export type Outcome = z.infer<typeof outcomeSchema>;

const chosenOption = (question: Question, answers: AssessmentAnswers) =>
  question.options.find((option) => option.id === answers[question.id]);

/** Drops answers to questions or options that no longer exist. */
export const knownAnswers = (answers: AssessmentAnswers): AssessmentAnswers =>
  Object.fromEntries(
    questions.flatMap((question) => {
      const option = chosenOption(question, answers);
      return option ? [[question.id, option.id]] : [];
    }),
  );

export const isComplete = (answers: AssessmentAnswers) =>
  questions.every((question) => chosenOption(question, answers));

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/**
 * 1. A scale's score is the points of the chosen answers as a percentage of the most points its
 *    questions can give.
 * 2. A path's match is the average of its scales' scores, weighted by its profile.
 * 3. The reasons are the path's scales that added most to its match.
 *
 * Sorting is stable: equal matches keep the order of pathProfiles.
 */
export function evaluate(answers: AssessmentAnswers): Outcome {
  const scores = ASSESSMENT_SCALES.map((scale) => {
    const own = questions.filter((question) => question.scale === scale);
    const points = sum(own.map((question) => chosenOption(question, answers)?.points ?? 0));
    const most = sum(own.map(({ options }) => Math.max(...options.map((o) => o.points))));
    return { scale, score: Math.round((points / most) * 100) };
  });

  const rankPath = ({ slug, scales }: PathProfile) => {
    const parts = scales.map(({ scale, weight, why }) => ({
      scale,
      why,
      points: weight * (scores.find((item) => item.scale === scale)?.score ?? 0),
    }));
    return {
      slug,
      match: Math.round(
        sum(parts.map((part) => part.points)) / sum(scales.map(({ weight }) => weight)),
      ),
      reasons: parts
        .filter((part) => part.points > 0)
        .sort((a, b) => b.points - a.points)
        .slice(0, REASONS)
        .map(({ scale, why }) => ({ scale, why })),
    };
  };

  return {
    version: 2,
    scores,
    paths: pathProfiles
      .map(rankPath)
      .sort((a, b) => b.match - a.match)
      .slice(0, PATHS),
  };
}
