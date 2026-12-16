import { careers } from './careers.ts';
import { messages } from './messages.ts';

/** English text -> translation, see `translate`. "#" stands for a number. */
export const content: Record<string, string> = { ...messages, ...careers };
