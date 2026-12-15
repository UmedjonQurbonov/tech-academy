import type { AssessmentAnswers } from '@wta/shared';
import { TRAITS } from '@wta/shared';
import { describe, expect, it } from 'vitest';
import { careerPaths } from '../prisma/seed/career-paths.ts';
import { pathProfiles } from '../src/modules/assessment/profiles.ts';
import type { Question } from '../src/modules/assessment/questionnaire.ts';
import { questions } from '../src/modules/assessment/questionnaire.ts';
import { evaluate, isComplete, knownAnswers } from '../src/modules/assessment/scoring.ts';

const answerWith = (choose: (question: Question, index: number) => number): AssessmentAnswers =>
  Object.fromEntries(
    questions.map((question, i) => [question.id, question.options[choose(question, i)]?.id ?? '']),
  );

describe('questionnaire', () => {
  it('has unique ids that fit the database', () => {
    const questionIds = questions.map((question) => question.id);
    expect(new Set(questionIds).size).toBe(questions.length);
    for (const { id, options } of questions) {
      expect(new Set(options.map((option) => option.id)).size).toBe(options.length);
      for (const value of [id, ...options.map((o) => o.id)])
        expect(value).toMatch(/^[a-z-]{1,40}$/);
    }
  });

  it('offers every trait often enough to mean something', () => {
    for (const trait of TRAITS) {
      const chances = questions.filter((q) => q.options.some((o) => o.traits.includes(trait)));
      expect(chances.length, trait).toBeGreaterThanOrEqual(8);
    }
  });

  it('has a profile for exactly the career paths on the site', () => {
    expect(pathProfiles.map((p) => p.slug).sort()).toEqual(careerPaths.map((p) => p.slug).sort());
  });
});

describe('evaluate', () => {
  it('counts a trait as chosen out of the questions that offered it', () => {
    const answers = answerWith((question) =>
      Math.max(
        question.options.findIndex((option) => option.traits.includes('data')),
        0,
      ),
    );
    const data = evaluate(answers).strengths[0];
    expect(data?.trait).toBe('data');
    expect(data?.picks).toBe(data?.chances);
    expect(data?.chances).toBe(
      questions.filter((q) => q.options.some((o) => o.traits.includes('data'))).length,
    );
  });

  it('gives the same result for the same answers', () => {
    const answers = answerWith((_question, i) => i % 4);
    const reversed = Object.fromEntries(Object.entries(answers).reverse());
    expect(evaluate(answers)).toEqual(evaluate(reversed));
  });

  it.each(pathProfiles)('puts $slug first for answers that match it', ({ slug, traits }) => {
    const weight = (option: Question['options'][number]) =>
      traits.reduce((sum, t) => sum + (option.traits.includes(t.trait) ? t.weight : 0), 0);
    const answers = answerWith(({ options }) => {
      const weights = options.map(weight);
      return weights.indexOf(Math.max(...weights));
    });
    expect(evaluate(answers).paths[0]?.slug).toBe(slug);
  });

  it('always recommends three paths, each with a reason taken from the answers', () => {
    // A fixed sequence that looks random, so a failure can be repeated.
    let seed = 1;
    const next = () => (seed = (seed * 48_271) % 2_147_483_647) % 4;
    for (let run = 0; run < 2000; run++) {
      const answers = answerWith(next);
      const chosen = questions.flatMap(
        (q) => q.options.find((option) => option.id === answers[q.id])?.traits ?? [],
      );
      const { paths } = evaluate(answers);
      expect(new Set(paths.map((path) => path.slug)).size).toBe(3);
      for (const { reasons } of paths) {
        expect(reasons.length).toBeGreaterThan(0);
        for (const { trait } of reasons) expect(chosen).toContain(trait);
      }
    }
  });
});

it('ignores answers to questions and options that do not exist', () => {
  const answers = answerWith(() => 0);
  const [first = ''] = Object.keys(answers);
  expect(isComplete(answers)).toBe(true);
  expect(isComplete({ ...answers, [first]: 'gone' })).toBe(false);
  expect(knownAnswers({ ...answers, gone: 'x', constructor: 'name' })).toEqual(answers);
});
