import type { AssessmentAnswers } from '@wta/shared';
import { ASSESSMENT_SCALES, ASSESSMENT_SECTIONS } from '@wta/shared';
import { describe, expect, it } from 'vitest';
import { careerPaths } from '../prisma/seed/career-paths.ts';
import { exampleAnswers } from '../src/modules/assessment/example.ts';
import { pathProfiles } from '../src/modules/assessment/profiles.ts';
import type { Question } from '../src/modules/assessment/questionnaire.ts';
import { questions } from '../src/modules/assessment/questionnaire.ts';
import { evaluate, isComplete, knownAnswers } from '../src/modules/assessment/scoring.ts';

/** For each question, the option with the points that `choose` returns. */
const answerWith = (choose: (question: Question) => number): AssessmentAnswers =>
  Object.fromEntries(
    questions.map((question) => [
      question.id,
      question.options.find((option) => option.points === choose(question))?.id ?? '',
    ]),
  );

describe('questionnaire', () => {
  it('has unique ids that fit the database', () => {
    expect(new Set(questions.map((question) => question.id)).size).toBe(questions.length);
    for (const { id, options } of questions) {
      expect(new Set(options.map((option) => option.id)).size).toBe(options.length);
      for (const value of [id, ...options.map((o) => o.id)])
        expect(value).toMatch(/^[a-z-]{1,40}$/);
    }
  });

  it('offers 0 to 3 points in every question and covers every scale', () => {
    for (const { id, options } of questions) {
      expect(options.map((option) => option.points).sort(), id).toEqual([0, 1, 2, 3]);
    }
    expect(new Set(questions.map((q) => q.scale))).toEqual(new Set(ASSESSMENT_SCALES));
  });

  it('goes through the sections in order', () => {
    const order = questions.map((q) => ASSESSMENT_SECTIONS.indexOf(q.section));
    expect(order).toEqual([...order].sort());
    expect(new Set(order).size).toBe(ASSESSMENT_SECTIONS.length);
  });
});

describe('path profiles', () => {
  it('exist for exactly the career paths on the site', () => {
    expect(pathProfiles.map((p) => p.slug).sort()).toEqual(careerPaths.map((p) => p.slug).sort());
  });

  it('never contain all scales of another profile', () => {
    for (const larger of pathProfiles) {
      const own = new Set(larger.scales.map(({ scale }) => scale));
      const contained = pathProfiles.filter(
        (other) => other !== larger && other.scales.every(({ scale }) => own.has(scale)),
      );
      expect(
        contained.map((p) => p.slug),
        larger.slug,
      ).toEqual([]);
    }
  });
});

describe('evaluate', () => {
  it('turns points into a share of the most possible', () => {
    const scoresFor = (points: number) =>
      new Set(evaluate(answerWith(() => points)).scores.map((item) => item.score));
    expect(scoresFor(0)).toEqual(new Set([0]));
    expect(scoresFor(1)).toEqual(new Set([33]));
    expect(scoresFor(3)).toEqual(new Set([100]));
  });

  it('changes only the scale that a question belongs to', () => {
    const { scores } = evaluate(answerWith(({ scale }) => (scale === 'detail' ? 3 : 0)));
    expect(scores.filter((item) => item.score > 0)).toEqual([{ scale: 'detail', score: 100 }]);
  });

  it('weighs scales by the profile', () => {
    // Quality Assurance: detail 3, analysis 2, words 1.
    const { paths } = evaluate(answerWith(({ scale }) => (scale === 'detail' ? 3 : 0)));
    expect(paths[0]).toMatchObject({ slug: 'quality-assurance', match: 50 });
    expect(paths[0]?.reasons.map((reason) => reason.scale)).toEqual(['detail']);
  });

  it('gives the same result for the same answers', () => {
    const reversed = Object.fromEntries(Object.entries(exampleAnswers).reverse());
    expect(evaluate(exampleAnswers)).toEqual(evaluate(reversed));
  });

  it.each(pathProfiles)('puts $slug first for answers that match it', ({ slug, scales }) => {
    const own = new Set(scales.map(({ scale }) => scale));
    const [first, second] = evaluate(answerWith(({ scale }) => (own.has(scale) ? 3 : 0))).paths;
    expect(first).toMatchObject({ slug, match: 100 });
    expect(second?.match).toBeLessThan(100);
  });

  it('always recommends three paths, best first, with reasons taken from the answers', () => {
    // A fixed sequence that looks random, so a failure can be repeated.
    let seed = 1;
    const next = () => (seed = (seed * 48_271) % 2_147_483_647) % 4;
    for (let run = 0; run < 2000; run++) {
      const { paths, scores } = evaluate(answerWith(next));
      expect(new Set(paths.map((path) => path.slug)).size).toBe(3);
      expect(paths.map((p) => p.match)).toEqual(paths.map((p) => p.match).sort((a, b) => b - a));
      for (const { reasons } of paths) {
        expect(reasons.length).toBeGreaterThan(0);
        for (const reason of reasons) {
          expect(scores.find((item) => item.scale === reason.scale)?.score).toBeGreaterThan(0);
        }
      }
    }
  });
});

it('has a complete example', () => {
  expect(isComplete(exampleAnswers)).toBe(true);
  expect(knownAnswers(exampleAnswers)).toEqual(exampleAnswers);
});

it('ignores answers to questions and options that do not exist', () => {
  const answers = answerWith(() => 0);
  const [first = ''] = Object.keys(answers);
  expect(isComplete(answers)).toBe(true);
  expect(isComplete({ ...answers, [first]: 'gone' })).toBe(false);
  expect(knownAnswers({ ...answers, gone: 'x', constructor: 'name' })).toEqual(answers);
});
