import type { AssessmentAnswers } from '@wta/shared';
import { answersSchema } from '@wta/shared';

const KEY = 'assessment-answers';

/**
 * Answers of a visitor without an account. They stay in this browser tab and disappear with it.
 * Storage can be switched off in the browser, and then the assessment still works until a reload.
 */
let fallback: AssessmentAnswers = {};

export function readGuestAnswers(): AssessmentAnswers {
  try {
    const result = answersSchema.safeParse(JSON.parse(sessionStorage.getItem(KEY) ?? '{}'));
    return result.success ? result.data : {};
  } catch {
    return fallback;
  }
}

export function writeGuestAnswers(answers: AssessmentAnswers) {
  fallback = answers;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(answers));
  } catch {
    // Kept in memory above.
  }
}

export function clearGuestAnswers() {
  fallback = {};
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was stored.
  }
}
