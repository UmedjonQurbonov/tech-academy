import type { Logger } from '../../lib/logger.ts';
import type { Answer, AskModel } from './mentor.model.ts';

/** A stable model that Google also offers without payment. */
const MODEL = 'gemini-3.8-flash';
/** Includes what the model thinks before it answers. The instructions ask for far shorter texts. */
const MAX_TOKENS = 8000;
const ANSWER_TIMEOUT_MS = 180_000;
const GOOGLE = 'https://generativelanguage.googleapis.com';

/** The safety rules of the model ended the answer. Other unusual reasons count as a failure. */
const REFUSALS = new Set(['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII', 'RECITATION']);

interface Chunk {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
    finishReason?: string;
  }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    thoughtsTokenCount?: number;
  };
}

class GeminiError extends Error {
  override name = 'GeminiError';
  readonly status: number;
  constructor(status: number) {
    super(`Gemini answered ${status}`);
    this.status = status;
  }
}

/** The JSON of each server-sent event. */
async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<Chunk> {
  const decoder = new TextDecoder();
  let rest = '';
  for await (const bytes of body) {
    rest += decoder.decode(bytes, { stream: true });
    const lines = rest.split('\n');
    rest = lines.pop() ?? '';
    for (const line of lines) {
      if (line.startsWith('data:')) yield JSON.parse(line.slice(5)) as Chunk;
    }
  }
  if (rest.startsWith('data:')) yield JSON.parse(rest.slice(5)) as Chunk;
}

export function createGeminiModel(apiKey: string, logger: Logger, baseUrl = GOOGLE): AskModel {
  return async ({ instructions, profile, messages, signal, onText }) => {
    const answer: Answer = { outcome: 'INTERRUPTED', text: '', inputTokens: 0, outputTokens: 0 };
    try {
      const response = await fetch(
        `${baseUrl}/v1beta/models/${MODEL}:streamGenerateContent?alt=sse`,
        {
          method: 'POST',
          // In a header and not in the address, which ends up in logs more easily.
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: instructions }, { text: profile }] },
            contents: messages.map(({ role, content }) => ({
              role: role === 'assistant' ? 'model' : 'user',
              parts: [{ text: content }],
            })),
            generationConfig: { maxOutputTokens: MAX_TOKENS },
          }),
          signal: AbortSignal.any([signal, AbortSignal.timeout(ANSWER_TIMEOUT_MS)]),
        },
      );
      if (!response.ok || !response.body) throw new GeminiError(response.status);

      for await (const { candidates, promptFeedback, usageMetadata } of readEvents(response.body)) {
        const candidate = candidates?.[0];
        for (const { text, thought } of candidate?.content?.parts ?? []) {
          if (!text || thought) continue;
          answer.text += text;
          onText(text);
        }
        if (usageMetadata) {
          answer.inputTokens = usageMetadata.promptTokenCount ?? 0;
          answer.outputTokens =
            (usageMetadata.candidatesTokenCount ?? 0) + (usageMetadata.thoughtsTokenCount ?? 0);
        }
        const reason = candidate?.finishReason;
        if (promptFeedback?.blockReason || (reason && REFUSALS.has(reason))) {
          answer.outcome = 'REFUSED';
        } else if (reason === 'STOP') {
          answer.outcome = 'COMPLETE';
        }
      }
    } catch (error) {
      if (signal.aborted) {
        answer.outcome = 'STOPPED';
      } else {
        // Only what kind of failure it was: the message of an error may quote the conversation.
        const status = error instanceof GeminiError ? error.status : undefined;
        const name = error instanceof Error ? error.name : 'unknown';
        logger.error({ name, status }, 'Aira could not answer');
      }
    }
    return answer;
  };
}
