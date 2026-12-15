import { describe, expect, it } from 'vitest';
import { endOfWeek, reviewSchema, submissionInputSchema } from './index.ts';

it('counts the weeks of a cohort from its first day', () => {
  expect(endOfWeek('2027-01-12', 1)).toBe('2027-01-18');
  expect(endOfWeek('2027-01-12', 12)).toBe('2027-04-05');
  // Clocks change in between in many places. Calendar days do not care.
  expect(endOfWeek('2027-03-22', 2)).toBe('2027-04-04');
});

describe('handing in work', () => {
  it('needs a text or a link', () => {
    const valid = (text: string, link: string) =>
      submissionInputSchema.safeParse({ text, link }).success;
    expect(valid('Notes', '')).toBe(true);
    expect(valid('', 'https://example.com/work')).toBe(true);
    expect(valid(' ', '')).toBe(false);
    expect(valid('', 'javascript:alert(1)')).toBe(false);
  });

  it('needs an explanation to ask for changes', () => {
    const review = { feedback: ' ', submittedAt: new Date().toISOString() };
    expect(reviewSchema.safeParse({ ...review, status: 'ACCEPTED' }).success).toBe(true);
    expect(reviewSchema.safeParse({ ...review, status: 'CHANGES_REQUESTED' }).success).toBe(false);
  });
});
