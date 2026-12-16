import { z } from './zod.ts';

export const MENTOR_MESSAGE_MAX = 4000;

/** How long a conversation is kept after its last message. The student chooses one. */
export const MENTOR_KEEP_DAYS = [1, 30, 365] as const;

export const mentorSettingsSchema = z.object({
  keepDays: z.union(MENTOR_KEEP_DAYS.map((days) => z.literal(days))),
  /** Whether Aira is told the assessment result and the courses of the student. */
  shareProfile: z.boolean(),
});
export type MentorSettings = z.infer<typeof mentorSettingsSchema>;

export const mentorMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Write your question first.')
    .max(MENTOR_MESSAGE_MAX, `Use at most ${MENTOR_MESSAGE_MAX} characters.`),
});
export type MentorMessageInput = z.infer<typeof mentorMessageSchema>;

export type MentorMessageRole = 'STUDENT' | 'AIRA';
/** STOPPED by the student, INTERRUPTED by a failure or the length limit. */
export type MentorMessageStatus = 'COMPLETE' | 'STOPPED' | 'INTERRUPTED';

export interface MentorMessage {
  id: string;
  role: MentorMessageRole;
  content: string;
  status: MentorMessageStatus;
  createdAt: string;
}

export interface MentorConversationSummary {
  id: string;
  title: string;
  lastMessageAt: string;
}

export interface MentorConversation extends MentorConversationSummary {
  messages: MentorMessage[];
}

/** The company whose model answers as Aira, and which therefore gets the questions. */
export type MentorProvider = 'ANTHROPIC' | 'GOOGLE';

export interface MentorOverview {
  /** False when the academy has not connected Aira. */
  available: boolean;
  provider: MentorProvider;
  /** null until the student has agreed to how Aira works with this provider. */
  settings: MentorSettings | null;
  dailyLimit: number;
  /** Questions left today. The day ends at midnight UTC. */
  remaining: number;
  /** The latest first. */
  conversations: MentorConversationSummary[];
}

/** What arrives, one after another, in answer to a question. */
export type MentorEvent =
  | { type: 'start'; conversation: MentorConversationSummary; question: MentorMessage }
  | { type: 'text'; text: string }
  | { type: 'done'; answer: MentorMessage }
  /** Nothing was kept: neither the question nor an answer. */
  | { type: 'error'; message: string };
