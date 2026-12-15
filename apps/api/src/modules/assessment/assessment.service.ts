import type {
  AnswerInput,
  AssessmentAnswers,
  AssessmentAttempt,
  AssessmentOverview,
  AssessmentQuestion,
  AssessmentResult,
  AssessmentScale,
  RecommendedPath,
  SavedAssessmentResult,
} from '@wta/shared';
import { DIMENSIONS, INTERESTS } from '@wta/shared';
import { conflict, notFound } from '../../lib/errors.ts';
import { toCourseCard } from '../courses/course.mapper.ts';
import type { AssessmentRepository } from './assessment.repository.ts';
import { toAnswerRows } from './assessment.repository.ts';
import { exampleAnswers } from './example.ts';
import type { FirstVersionOutcome } from './first-version.ts';
import { isCurrent, storedOutcomeSchema, traitTitle } from './first-version.ts';
import { scaleTexts } from './profiles.ts';
import { questions } from './questionnaire.ts';
import type { Outcome } from './scoring.ts';
import { evaluate, isComplete, knownAnswers } from './scoring.ts';

/** From here on a score is described as high. */
const HIGH_SCORE = 60;

const fromRows = (rows: AnswerInput[]): AssessmentAnswers =>
  knownAnswers(Object.fromEntries(rows.map((row) => [row.questionId, row.optionId])));

/** The points behind each option stay out, so that people answer for themselves, not for a score. */
const publicQuestions: AssessmentQuestion[] = questions.map(({ id, section, text, options }) => ({
  id,
  section,
  text,
  options: options.map((option) => ({ id: option.id, text: option.text })),
}));

function requireComplete(answers: AssessmentAnswers) {
  if (!isComplete(answers)) {
    throw conflict('Answer every question to see the result.');
  }
}

const toScores = <Id extends AssessmentScale>(ids: readonly Id[], scores: Outcome['scores']) =>
  ids.map((id) => {
    const score = scores.find((item) => item.scale === id)?.score ?? 0;
    const { title, high, low } = scaleTexts[id];
    return { id, title, text: score >= HIGH_SCORE ? high : low, score };
  });

export function createAssessmentService(repository: AssessmentRepository) {
  /** Looks up the paths in the order given. A path removed from the site since is left out. */
  async function presentPaths(
    items: Pick<RecommendedPath, 'slug' | 'match' | 'reasons'>[],
  ): Promise<RecommendedPath[]> {
    const found = await repository.findPaths(items.map((item) => item.slug));
    return items.flatMap((item) => {
      const path = found.find(({ slug }) => slug === item.slug);
      if (!path) return [];
      const { courses, ...texts } = path;
      const [course] = courses;
      return [{ ...texts, ...item, course: course ? toCourseCard(course) : null }];
    });
  }

  async function present(outcome: Outcome | FirstVersionOutcome): Promise<AssessmentResult> {
    if (!isCurrent(outcome)) {
      return {
        dimensions: [],
        interests: [],
        strengths: outcome.strengths.map(({ trait, ...counts }) => ({
          title: traitTitle(trait),
          ...counts,
        })),
        paths: await presentPaths(
          outcome.paths.map(({ slug, reasons }) => ({
            slug,
            reasons: reasons.map(({ trait, why }) => ({ title: traitTitle(trait), text: why })),
          })),
        ),
      };
    }
    return {
      dimensions: toScores(DIMENSIONS, outcome.scores),
      interests: toScores(INTERESTS, outcome.scores),
      strengths: [],
      paths: await presentPaths(
        outcome.paths.map(({ slug, match, reasons }) => ({
          slug,
          match,
          reasons: reasons.map(({ scale, why }) => ({ title: scaleTexts[scale].title, text: why })),
        })),
      ),
    };
  }

  return {
    questions: publicQuestions,

    async start(userId: string, answers: AssessmentAnswers): Promise<AssessmentAttempt> {
      const attempt = await repository.start(userId, toAnswerRows(knownAnswers(answers)));
      return { id: attempt.id, answers: fromRows(attempt.answers) };
    },

    saveAnswer: (userId: string, attemptId: string, answer: AnswerInput): Promise<void> =>
      repository.edit(userId, attemptId, async (attempt, editor) => {
        if (!attempt) throw notFound('Assessment');
        if (attempt.completedAt) {
          throw conflict('This assessment is already finished.');
        }
        const known = knownAnswers({ [answer.questionId]: answer.optionId });
        if (Object.keys(known).length === 0) throw notFound('Answer');
        await editor.saveAnswers([answer]);
      }),

    /** Repeating the request after a lost response is harmless: the first outcome stays. */
    complete: (userId: string, attemptId: string): Promise<void> =>
      repository.edit(userId, attemptId, async (attempt, editor) => {
        if (!attempt) throw notFound('Assessment');
        if (attempt.completedAt) return;
        const answers = fromRows(attempt.answers);
        requireComplete(answers);
        await editor.complete(evaluate(answers));
      }),

    /** The same result for a visitor without an account. Nothing is stored. */
    preview(answers: AssessmentAnswers): Promise<AssessmentResult> {
      requireComplete(answers);
      return present(evaluate(answers));
    },

    example: (): Promise<AssessmentResult> => present(evaluate(exampleAnswers)),

    async getResult(userId: string, attemptId: string): Promise<SavedAssessmentResult> {
      const attempt = await repository.findCompleted(userId, attemptId);
      if (!attempt?.completedAt) throw notFound('Result');
      return {
        id: attempt.id,
        completedAt: attempt.completedAt.toISOString(),
        ...(await present(storedOutcomeSchema.parse(attempt.outcome))),
      };
    },

    async overview(userId: string): Promise<AssessmentOverview> {
      const [unfinished, completed] = await Promise.all([
        repository.findUnfinished(userId),
        repository.listCompleted(userId),
      ]);
      const history = completed.map(({ id, completedAt, outcome }) => ({
        id,
        completedAt: completedAt?.toISOString() ?? '',
        paths: storedOutcomeSchema.parse(outcome).paths.map((path) => ({
          slug: path.slug,
          match: 'match' in path ? path.match : undefined,
        })),
      }));
      const slugs = history.flatMap((item) => item.paths.map((path) => path.slug));
      const titles = new Map(
        (await repository.findPathTitles([...new Set(slugs)])).map((path) => [
          path.slug,
          path.title,
        ]),
      );
      return {
        questionCount: questions.length,
        answeredCount: unfinished ? Object.keys(fromRows(unfinished.answers)).length : 0,
        history: history.map((item) => ({
          ...item,
          paths: item.paths.flatMap((path) => {
            const title = titles.get(path.slug);
            return title ? [{ ...path, title }] : [];
          }),
        })),
      };
    },
  };
}

export type AssessmentService = ReturnType<typeof createAssessmentService>;
