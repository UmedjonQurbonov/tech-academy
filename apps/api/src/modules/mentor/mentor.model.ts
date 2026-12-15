import Anthropic from '@anthropic-ai/sdk';
import type { Logger } from '../../lib/logger.ts';

const MODEL = 'claude-opus-5-5';
/** Includes what the model thinks before it answers. The instructions ask for far shorter texts. */
const MAX_TOKENS = 8000;
const ANSWER_TIMEOUT_MS = 180_000;

export interface Question {
  /** The same for everybody. */
  instructions: string;
  /** About this student. */
  profile: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  /** Aborted when the student stops the answer. */
  signal: AbortSignal;
  onText: (text: string) => void;
}

export interface Answer {
  /** REFUSED by the safety rules of the model. */
  outcome: 'COMPLETE' | 'STOPPED' | 'INTERRUPTED' | 'REFUSED';
  text: string;
  inputTokens: number;
  outputTokens: number;
}

/** Never throws: what arrived before a failure is part of the answer. */
export type AskModel = (question: Question) => Promise<Answer>;

export function createClaudeModel(apiKey: string, logger: Logger): AskModel {
  const client = new Anthropic({ apiKey, timeout: 60_000 });

  return async ({ instructions, profile, messages, signal, onText }) => {
    const answer: Answer = { outcome: 'INTERRUPTED', text: '', inputTokens: 0, outputTokens: 0 };
    try {
      const stream = client.beta.messages.stream(
        {
          model: MODEL,
          max_tokens: MAX_TOKENS,
          output_config: { effort: 'medium' },
          // If the safety rules of the model decline a harmless question, another model answers it.
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          system: [
            { type: 'text', text: instructions, cache_control: { type: 'ephemeral' } },
            { type: 'text', text: profile },
          ],
          cache_control: { type: 'ephemeral' },
          messages,
        },
        { signal: AbortSignal.any([signal, AbortSignal.timeout(ANSWER_TIMEOUT_MS)]) },
      );
      for await (const event of stream) {
        if (event.type === 'message_start') {
          const { usage } = event.message;
          answer.inputTokens =
            usage.input_tokens +
            (usage.cache_read_input_tokens ?? 0) +
            (usage.cache_creation_input_tokens ?? 0);
        } else if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          answer.text += event.delta.text;
          onText(event.delta.text);
        } else if (event.type === 'message_delta') {
          answer.outputTokens = event.usage.output_tokens;
          if (event.delta.stop_reason === 'refusal') answer.outcome = 'REFUSED';
          else if (event.delta.stop_reason === 'end_turn') answer.outcome = 'COMPLETE';
        }
      }
    } catch (error) {
      if (signal.aborted) {
        answer.outcome = 'STOPPED';
      } else {
        // Only what kind of failure it was: the message of an error may quote the conversation.
        const status: unknown = error instanceof Anthropic.APIError ? error.status : undefined;
        const name = error instanceof Error ? error.name : 'unknown';
        logger.error({ name, status }, 'Aira could not answer');
      }
    }
    return answer;
  };
}
