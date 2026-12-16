import type {
  MentorConversation,
  MentorConversationSummary,
  MentorEvent,
  MentorMessage,
  MentorOverview,
  MentorProvider,
  MentorSettings,
} from '@wta/shared';
import { AppError, conflict, forbidden, notFound } from '../../lib/errors.ts';
import type { AssessmentService } from '../assessment/assessment.service.ts';
import type { CoursesService } from '../courses/courses.service.ts';
import type { AskModel, Question } from './mentor.model.ts';
import { catalogueText, INSTRUCTIONS, profileText } from './mentor.prompt.ts';
import type { MentorRepository } from './mentor.repository.ts';

/** How much of a conversation Aira remembers. It also bounds the price of a question. */
const REMEMBERED_MESSAGES = 20;
const TITLE_MAX = 60;
/** The request to stop may reach another instance, so the one that answers asks the database. */
const STOP_CHECK_MS = 1000;

interface MentorDeps {
  repository: MentorRepository;
  assessment: AssessmentService;
  courses: CoursesService;
  /** Absent when no API key is configured. */
  ask: AskModel | undefined;
  provider: MentorProvider;
  limits: { perStudent: number; total: number };
}

const toSummary = (row: { id: string; title: string; lastMessageAt: Date }) =>
  ({
    id: row.id,
    title: row.title,
    lastMessageAt: row.lastMessageAt.toISOString(),
  }) satisfies MentorConversationSummary;

const toMessage = ({
  createdAt,
  ...row
}: Omit<MentorMessage, 'createdAt'> & { createdAt: Date }): MentorMessage => ({
  ...row,
  createdAt: createdAt.toISOString(),
});

/** The first line of the question, cut between words. */
export function makeTitle(question: string): string {
  const line = question.split('\n', 1)[0]?.trim() ?? '';
  if (line.length <= TITLE_MAX) return line;
  const cut = line.slice(0, TITLE_MAX);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > TITLE_MAX / 2 ? space : TITLE_MAX)}…`;
}

/** The latest messages. The model expects the first of them to be a question. */
export function recall(messages: MentorMessage[]): Question['messages'] {
  const latest = messages.slice(-REMEMBERED_MESSAGES);
  return latest
    .slice(latest.findIndex((message) => message.role === 'STUDENT'))
    .map(({ role, content }) => ({ role: role === 'AIRA' ? 'assistant' : 'user', content }));
}

export function createMentorService({
  repository,
  assessment,
  courses,
  ask,
  provider,
  limits,
}: MentorDeps) {
  async function requireSettings(userId: string): Promise<MentorSettings> {
    const settings = await repository.findSettings(userId, provider);
    if (!settings) throw forbidden();
    return settings;
  }

  async function getConversation(userId: string, id: string): Promise<MentorConversation> {
    const { keepDays } = await requireSettings(userId);
    const row = await repository.findConversation(userId, id, keepDays);
    if (!row) throw notFound('Conversation');
    return { ...toSummary(row), messages: row.messages.map(toMessage) };
  }

  async function describeStudent(userId: string, { shareProfile }: MentorSettings) {
    if (!shareProfile) return profileText(undefined);
    const [overview, progress] = await Promise.all([
      assessment.overview(userId),
      courses.listMine(userId),
    ]);
    return profileText({
      result: overview.history[0],
      courses: progress.map(({ course, completedLessons }) => ({
        title: course.title,
        completed: completedLessons,
        lessons: course.lessonCount,
      })),
    });
  }

  /** Takes one question from the day of the student, or explains why it cannot. */
  async function takeQuestion(userId: string) {
    const { all } = await repository.countQuestions(userId);
    if (all >= limits.total) {
      throw new AppError(
        429,
        'RATE_LIMITED',
        'Aira has answered as many questions as it can today. Come back tomorrow.',
      );
    }
    if (!(await repository.takeQuestion(userId, limits.perStudent))) {
      throw new AppError(
        429,
        'RATE_LIMITED',
        `You have asked ${limits.perStudent} questions today. Come back tomorrow.`,
      );
    }
  }

  return {
    async overview(userId: string): Promise<MentorOverview> {
      const settings = await repository.findSettings(userId, provider);
      const [questions, conversations] = await Promise.all([
        repository.countQuestions(userId),
        settings ? repository.listConversations(userId, settings.keepDays) : [],
      ]);
      return {
        available: ask !== undefined,
        provider,
        settings,
        dailyLimit: limits.perStudent,
        remaining: Math.max(
          0,
          Math.min(limits.perStudent - questions.own, limits.total - questions.all),
        ),
        conversations: conversations.map(toSummary),
      };
    },

    getConversation,

    async saveSettings(userId: string, settings: MentorSettings): Promise<void> {
      await repository.saveSettings(userId, settings, provider);
    },

    async forget(userId: string): Promise<void> {
      await repository.stopAnswer(userId);
      await repository.forget(userId);
    },

    async deleteConversation(userId: string, id: string): Promise<void> {
      if (!(await repository.deleteConversation(userId, id))) throw notFound('Conversation');
    },

    /** What Aira has written so far is kept, and the open request ends with it. */
    async stop(userId: string): Promise<void> {
      await repository.stopAnswer(userId);
    },

    /**
     * Answers a question in an existing conversation, or in a new one without an id. Before the
     * first event it throws like any other request. After it, failures arrive as an event.
     */
    async answer(
      userId: string,
      conversationId: string | undefined,
      content: string,
      emit: (event: MentorEvent) => void,
    ): Promise<void> {
      if (!ask) throw new AppError(503, 'UNAVAILABLE', 'Aira is not available at the moment.');
      const settings = await requireSettings(userId);
      const previous = conversationId
        ? (await getConversation(userId, conversationId)).messages
        : [];
      const answerId = await repository.beginAnswer(userId);
      if (!answerId) throw conflict('Aira is still answering your previous question.');
      const controller = new AbortController();
      const stopCheck = setInterval(() => {
        repository.isAnswerStopped(userId, answerId).then(
          (isStopped) => isStopped && controller.abort(),
          // The database is briefly away. The next check will tell.
          () => undefined,
        );
      }, STOP_CHECK_MS);
      try {
        const [profile, catalogue] = await Promise.all([
          describeStudent(userId, settings),
          repository.findCatalogue(),
        ]);
        await takeQuestion(userId);

        const id =
          conversationId ?? (await repository.createConversation(userId, makeTitle(content))).id;
        const question = toMessage(await repository.addMessage(id, { role: 'STUDENT', content }));
        const { messages, ...conversation } = await getConversation(userId, id);
        emit({ type: 'start', conversation, question });

        const { outcome, text, inputTokens, outputTokens } = await ask({
          instructions: `${INSTRUCTIONS}\n\n${catalogueText(catalogue)}`,
          profile,
          messages: recall(messages),
          signal: controller.signal,
          onText: (part) => emit({ type: 'text', text: part }),
        });
        await repository.addTokens(userId, inputTokens, outputTokens);

        if (outcome === 'REFUSED' || text.trim() === '') {
          // A question without an answer would only confuse the next ones.
          if (previous.length > 0) await repository.deleteMessage(question.id);
          else await repository.deleteConversation(userId, id);
          if (outcome === 'INTERRUPTED') await repository.giveQuestionBack(userId);
          const messagesFor = {
            REFUSED: 'Aira cannot help with this question. Try asking it in another way.',
            STOPPED: 'You stopped Aira before the answer began.',
            INTERRUPTED: 'Aira could not answer. Try again in a few minutes.',
            COMPLETE: 'Aira had no answer. Try asking in another way.',
          };
          emit({ type: 'error', message: messagesFor[outcome] });
          return;
        }
        const answer = await repository.addMessage(id, {
          role: 'AIRA',
          content: text,
          status: outcome,
        });
        emit({ type: 'done', answer: toMessage(answer) });
      } finally {
        clearInterval(stopCheck);
        await repository.endAnswer(userId, answerId);
      }
    },
  };
}

export type MentorService = ReturnType<typeof createMentorService>;
