import { useMutation, useQueryClient } from '@tanstack/react-query';

import { AI, NOTES } from '@/constants/api.constant';
import api from '@/lib/axios';
import type { AiConvertPayload, AiConvertResponse } from '@/types/ai.types';
import type { BackendNoteItem, NotePayload } from '@/types/note.types';

export function useAiConvert() {
  const queryClient = useQueryClient();

  return useMutation<AiConvertResponse, Error, AiConvertPayload>({
    mutationFn: async (payload) => {
      const body = {
        text: payload.text?.trim() || '',
        command: payload.command?.trim() || undefined,
        saveToDb: payload.saveToDb ?? true,
        parentId: payload.parentId || undefined,
        labelId: payload.labelId || undefined,
        labels: payload.labels && payload.labels.length > 0 ? payload.labels : undefined,
        background: payload.background || undefined,
      };

      const { data } = await api.post<AiConvertResponse>(AI.convert, body, {
        signal: payload.signal,
      });
      return data;
    },
    onSuccess: (_data, variables) => {
      if (variables.saveToDb !== false) {
        void queryClient.invalidateQueries({ queryKey: ['notes'] });
      }
    },
  });
}

export function useSaveAiNote() {
  const queryClient = useQueryClient();

  return useMutation<BackendNoteItem, Error, NotePayload>({
    mutationFn: async (payload) => {
      const { data } = await api.post<{ success: boolean; note: BackendNoteItem }>(
        NOTES.create,
        payload
      );
      return data.note;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });
}
