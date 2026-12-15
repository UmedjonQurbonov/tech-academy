import type {
  AnswerInput,
  AssessmentAnswers,
  AssessmentAttempt,
  AssessmentOverview,
  AssessmentQuestion,
  AssessmentResult,
  SavedAssessmentResult,
} from '@wta/shared';
import { AppError, notFound } from '../../lib/errors.ts';
import { toCourseCard } from '../courses/course.mapper.ts';
import type { AssessmentRepository } from './assessment.repository.ts';
import { toAnswerRows } from './assessment.repository.ts';
import { traitTexts } from './profiles.ts';
import { questions } from './questionnaire.ts';
import type { Outcome } from './scoring.ts';
import { evaluate, isComplete, knownAnswers, outcomeSchema } from './scoring.ts';

const fromRows = (rows: AnswerInput[]): AssessmentAnswers =>
  knownAnswers(Object.fromEntries(rows.map((row) => [row.questionId, row.optionId])));

/** The traits behind each option stay out, so that people answer for themselves, not for a score. */
const publicQuestions: AssessmentQuestion[] = questions.map(({ id, text, options }) => ({
  id,
  text,
  options: options.map((option) => ({ id: option.id, text: option.text })),
}));

function requireComplete(answers: AssessmentAnswers) {
  if (!isComplete(answers)) {
    throw new AppError(409, 'CONFLICT', 'Answer every question to see the result.');
  }
}

export function createAssessmentService(repository: AssessmentRepository) {
  async function present({ strengths, paths }: Outcome): Promise<AssessmentResult> {
    const found = await repository.findPaths(paths.map((path) => path.slug));
    // In the order of the recommendation. A path removed from the site since then is left out.
    const recommended = paths.flatMap(({ slug, reasons }) => {
      const path = found.find((item) => item.slug === slug);
      return path ? [{ ...path, reasons }] : [];
    });
    return {
      strengths: strengths.map((item) => ({ ...item, ...traitTexts[item.trait] })),
      paths: recommended.map(({ slug, title, summary, skills, reasons }) => ({
        slug,
        title,
        summary,
        skills,
        reasons: reasons.map(({ trait, why }) => ({ title: traitTexts[trait].title, text: why })),
      })),
      courses: recommended.flatMap((path) => path.courses.map(toCourseCard)),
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
          throw new AppError(409, 'CONFLICT', 'This assessment is already finished.');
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

    async getResult(userId: string, attemptId: string): Promise<SavedAssessmentResult> {
      const attempt = await repository.findCompleted(userId, attemptId);
      if (!attempt?.completedAt) throw notFound('Result');
      return {
        id: attempt.id,
        completedAt: attempt.completedAt.toISOString(),
        ...(await present(outcomeSchema.parse(attempt.outcome))),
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
        slugs: outcomeSchema.parse(outcome).paths.map((path) => path.slug),
      }));
      const titles = await repository.findPathTitles([...new Set(history.flatMap((h) => h.slugs))]);
      return {
        questionCount: questions.length,
        answeredCount: unfinished ? Object.keys(fromRows(unfinished.answers)).length : 0,
        history: history.map(({ slugs, ...item }) => ({
          ...item,
          paths: slugs.flatMap((slug) => titles.filter((path) => path.slug === slug)),
        })),
      };
    },
  };
}

export type AssessmentService = ReturnType<typeof createAssessmentService>;
