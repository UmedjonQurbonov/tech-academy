import type { MentorProvider } from '@wta/shared';
import type { Env } from '../../config/env.ts';
import type { Logger } from '../../lib/logger.ts';
import { createGeminiModel } from './gemini.model.ts';
import type { AskModel } from './mentor.model.ts';
import { createClaudeModel } from './mentor.model.ts';

type Keys = Pick<Env, 'ANTHROPIC_API_KEY' | 'GEMINI_API_KEY'>;

/** Whose model answers. With both keys it is Claude. Students are told, and agree to it. */
export const mentorProvider = (env: Keys): MentorProvider =>
  !env.ANTHROPIC_API_KEY && env.GEMINI_API_KEY ? 'GOOGLE' : 'ANTHROPIC';

export function createAskModel(env: Keys, logger: Logger): AskModel | undefined {
  if (env.ANTHROPIC_API_KEY) return createClaudeModel(env.ANTHROPIC_API_KEY, logger);
  if (env.GEMINI_API_KEY) return createGeminiModel(env.GEMINI_API_KEY, logger);
  return undefined;
}
