import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MentorConversation, MentorEvent, MentorOverview, MentorSettings } from '@wta/shared';
import { translate } from '../../i18n/index.ts';
import { api, networkError, request } from '../../lib/api.ts';

const OVERVIEW = ['mentor', 'overview'];
export const conversationKey = (id: string) => ['mentor', 'conversation', id];

export const useMentor = (enabled = true) =>
  useQuery({
    queryKey: OVERVIEW,
    queryFn: () => api<MentorOverview>('/mentor'),
    enabled,
  });

export const useConversation = (id: string | undefined) =>
  useQuery({
    queryKey: conversationKey(id ?? ''),
    queryFn: () => api<MentorConversation>(`/mentor/conversations/${id}`),
    enabled: id !== undefined,
  });

export function useSaveSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: MentorSettings) => api('/mentor/settings', { method: 'PUT', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mentor'] }),
  });
}

export function useForgetMentor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api('/mentor/settings', { method: 'DELETE' }),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ['mentor', 'conversation'] });
      await queryClient.invalidateQueries({ queryKey: OVERVIEW });
    },
  });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api(`/mentor/conversations/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: OVERVIEW }),
  });
}

export const useStopAnswer = () =>
  useMutation({ mutationFn: () => api('/mentor/stop', { method: 'POST' }) });

/** The events of an answer as they arrive. */
async function* readEvents(response: Response): AsyncGenerator<MentorEvent> {
  if (!response.body) throw networkError();
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    let chunk: ReadableStreamReadResult<string>;
    try {
      chunk = await reader.read();
    } catch {
      throw networkError();
    }
    if (chunk.done) return;
    buffer += chunk.value;
    const lines = buffer.split('\n\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) yield JSON.parse(line.replace(/^data: /, '')) as MentorEvent;
  }
}

interface Question {
  conversationId: string | undefined;
  content: string;
}

interface Listeners {
  onStart: (conversationId: string) => void;
  onText: (text: string) => void;
}

/** Asks a question and keeps the cached conversation in step with the events of the answer. */
export function useAsk({ onStart, onText }: Listeners) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ conversationId, content }: Question) => {
      const path = conversationId ? `/${conversationId}/messages` : '';
      const response = await request(`/mentor/conversations${path}`, {
        method: 'POST',
        body: { content },
      });
      let key: string[] | undefined;
      const update = (change: (messages: MentorConversation['messages']) => typeof messages) => {
        if (!key) return;
        queryClient.setQueryData<MentorConversation>(
          key,
          (old) => old && { ...old, messages: change(old.messages) },
        );
      };
      let questionId = '';
      for await (const event of readEvents(response)) {
        switch (event.type) {
          case 'start': {
            const { conversation, question } = event;
            key = conversationKey(conversation.id);
            questionId = question.id;
            queryClient.setQueryData<MentorConversation>(key, (old) => ({
              ...conversation,
              messages: [...(old?.messages ?? []), question],
            }));
            onStart(conversation.id);
            break;
          }
          case 'text':
            onText(event.text);
            break;
          case 'done':
            update((messages) => [...messages, event.answer]);
            return;
          case 'error':
            update((messages) => messages.filter((message) => message.id !== questionId));
            throw new Error(translate(event.message));
        }
      }
      // The connection broke in the middle. What the server kept comes with the next load.
      if (key) void queryClient.invalidateQueries({ queryKey: key });
      throw networkError();
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: OVERVIEW }),
  });
}
