import type { AssessmentAnswers, Trait } from '@wta/shared';
import { TRAITS } from '@wta/shared';
import { z } from 'zod';
import type { PathProfile } from './profiles.ts';
import { pathProfiles } from './profiles.ts';
import type { Question } from './questionnaire.ts';
import { questions } from './questionnaire.ts';

const STRENGTHS = 5;
const PATHS = 3;
const REASONS = 3;

/** Stored with a completed attempt. Trait and path titles are looked up when it is shown. */
export const outcomeSchema = z.object({
  strengths: z.array(
    z.object({ trait: z.enum(TRAITS), picks: z.number().int(), chances: z.number().int() }),
  ),
  paths: z.array(
    z.object({
      slug: z.string(),
      reasons: z.array(z.object({ trait: z.enum(TRAITS), why: z.string() })),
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

/**
 * 1. A trait's score is the share of questions offering it in which it was chosen (0 to 1), so
 *    traits that are offered more often have no advantage.
 * 2. A path's score is the average of its traits' scores, weighted by its profile.
 * 3. The reasons are the path's traits that added most to its score.
 *
 * Sorting is stable: equal scores keep the order of TRAITS and pathProfiles.
 */
export function evaluate(answers: AssessmentAnswers): Outcome {
  const scores = TRAITS.map((trait) => {
    const offering = questions.filter((q) => q.options.some((o) => o.traits.includes(trait)));
    const chances = offering.length;
    const picks = offering.filter((q) => chosenOption(q, answers)?.traits.includes(trait)).length;
    return { trait, picks, chances, score: chances === 0 ? 0 : picks / chances };
  });
  const scoreOf = (trait: Trait) => scores.find((s) => s.trait === trait)?.score ?? 0;

  const rankPath = ({ slug, traits }: PathProfile) => {
    const parts = traits.map(({ trait, weight, why }) => ({
      trait,
      why,
      points: weight * scoreOf(trait),
    }));
    const points = parts.reduce((sum, part) => sum + part.points, 0);
    const weights = traits.reduce((sum, { weight }) => sum + weight, 0);
    const reasons = parts
      .filter((part) => part.points > 0)
      .sort((a, b) => b.points - a.points)
      .slice(0, REASONS)
      .map(({ trait, why }) => ({ trait, why }));
    return { slug, score: points / weights, reasons };
  };

  return {
    strengths: scores
      .filter(({ picks }) => picks > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, STRENGTHS)
      .map(({ trait, picks, chances }) => ({ trait, picks, chances })),
    paths: pathProfiles
      .map(rankPath)
      .sort((a, b) => b.score - a.score)
      .slice(0, PATHS)
      .map(({ slug, reasons }) => ({ slug, reasons })),
  };
}
